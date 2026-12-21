-- ============================================================
-- Kas Operasional BRILink Multi-Cabang (1 Rekening Pusat)
-- Skema PostgreSQL + RLS + Realtime + Atomic Row Locking
-- Hardened mengikuti Supabase Security & Postgres Best Practices
-- ============================================================

-- 1. Master Cabang
CREATE TABLE IF NOT EXISTS public.branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    cash_awal NUMERIC(15,2) NOT NULL DEFAULT 0,
    cash_current NUMERIC(15,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Rekening Pusat (Hanya 1 baris utama)
CREATE TABLE IF NOT EXISTS public.central_account (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    saldo_awal NUMERIC(15,2) NOT NULL DEFAULT 0,
    saldo_current NUMERIC(15,2) NOT NULL DEFAULT 0,
    operational_date DATE NOT NULL DEFAULT CURRENT_DATE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.central_account (id, saldo_awal, saldo_current)
VALUES (1, 42000000, 42000000)
ON CONFLICT (id) DO NOTHING;

-- 3. Profil User (Terhubung dengan Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('owner', 'admin')),
    branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Transaksi BRILink & Pulsa/PPOB
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    operational_date DATE NOT NULL DEFAULT CURRENT_DATE,
    branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    user_name TEXT NOT NULL DEFAULT '',
    kategori TEXT NOT NULL CHECK (kategori IN ('brilink', 'pulsa')),
    jenis TEXT NOT NULL,
    nomor TEXT NOT NULL,
    nominal NUMERIC(15,2) NOT NULL DEFAULT 0,
    fee_agen NUMERIC(15,2) NOT NULL DEFAULT 0,
    fee_brilink NUMERIC(15,2) NOT NULL DEFAULT 0,
    modal NUMERIC(15,2) NOT NULL DEFAULT 0,
    jual NUMERIC(15,2) NOT NULL DEFAULT 0,
    center_delta NUMERIC(15,2) NOT NULL DEFAULT 0,
    cash_delta NUMERIC(15,2) NOT NULL DEFAULT 0,
    keterangan TEXT NOT NULL DEFAULT '',
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Mutasi Kas (Setor Tunai / Drop Cash / Suntik Modal)
CREATE TABLE IF NOT EXISTS public.cash_mutations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    operational_date DATE NOT NULL DEFAULT CURRENT_DATE,
    branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    user_name TEXT NOT NULL DEFAULT '',
    jenis TEXT NOT NULL CHECK (jenis IN ('setor_ke_pusat', 'drop_ke_cabang', 'suntik_pusat')),
    nominal NUMERIC(15,2) NOT NULL,
    keterangan TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes untuk performa query & RLS foreign keys
CREATE INDEX IF NOT EXISTS idx_profiles_branch_id ON public.profiles(branch_id);
CREATE INDEX IF NOT EXISTS idx_transactions_branch_created ON public.transactions(branch_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_op_date ON public.transactions(operational_date);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_cash_mutations_branch_created ON public.cash_mutations(branch_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cash_mutations_op_date ON public.cash_mutations(operational_date);
CREATE INDEX IF NOT EXISTS idx_cash_mutations_user_id ON public.cash_mutations(user_id);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) - ISOLASI DATA PER CABANG
-- ============================================================
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.central_account ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_mutations ENABLE ROW LEVEL SECURITY;

-- Helper: cek apakah user adalah owner (search_path terkunci)
CREATE OR REPLACE FUNCTION public.is_owner() RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = (SELECT auth.uid()) AND role = 'owner'
    );
$$;

-- Helper: ambil branch_id user aktif (search_path terkunci)
CREATE OR REPLACE FUNCTION public.current_user_branch() RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT branch_id
    FROM public.profiles
    WHERE id = (SELECT auth.uid());
$$;

-- Policies: profiles
DROP POLICY IF EXISTS "Users can view own profile or owner views all" ON public.profiles;
CREATE POLICY "Users can view own profile or owner views all"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (id = (SELECT auth.uid()) OR public.is_owner());

DROP POLICY IF EXISTS "Owner can manage profiles" ON public.profiles;
CREATE POLICY "Owner can insert profiles" ON public.profiles FOR INSERT TO authenticated WITH CHECK (public.is_owner());
CREATE POLICY "Owner can update profiles" ON public.profiles FOR UPDATE TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());
CREATE POLICY "Owner can delete profiles" ON public.profiles FOR DELETE TO authenticated USING (public.is_owner());

-- Policies: branches
DROP POLICY IF EXISTS "Owner views all branches, admin views own branch" ON public.branches;
CREATE POLICY "Owner views all branches, admin views own branch"
    ON public.branches FOR SELECT
    TO authenticated
    USING (public.is_owner() OR id = public.current_user_branch());

DROP POLICY IF EXISTS "Owner manages branches" ON public.branches;
CREATE POLICY "Owner can insert branches" ON public.branches FOR INSERT TO authenticated WITH CHECK (public.is_owner());
CREATE POLICY "Owner can update branches" ON public.branches FOR UPDATE TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());
CREATE POLICY "Owner can delete branches" ON public.branches FOR DELETE TO authenticated USING (public.is_owner());

-- Policies: central_account
DROP POLICY IF EXISTS "Owner can view and update central account" ON public.central_account;
CREATE POLICY "Owner can insert central account" ON public.central_account FOR INSERT TO authenticated WITH CHECK (public.is_owner());
CREATE POLICY "Owner can update central account" ON public.central_account FOR UPDATE TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());
CREATE POLICY "Owner can delete central account" ON public.central_account FOR DELETE TO authenticated USING (public.is_owner());

DROP POLICY IF EXISTS "Admin can check central account status" ON public.central_account;
CREATE POLICY "Admin can check central account status"
    ON public.central_account FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) IS NOT NULL);

-- Policies: transactions
DROP POLICY IF EXISTS "Owner views all transactions, admin views own branch" ON public.transactions;
CREATE POLICY "Owner views all transactions, admin views own branch"
    ON public.transactions FOR SELECT
    TO authenticated
    USING (public.is_owner() OR branch_id = public.current_user_branch());

DROP POLICY IF EXISTS "Authenticated users insert transactions for allowed branch" ON public.transactions;
CREATE POLICY "Authenticated users insert transactions for allowed branch"
    ON public.transactions FOR INSERT
    TO authenticated
    WITH CHECK (public.is_owner() OR branch_id = public.current_user_branch());

DROP POLICY IF EXISTS "Owner can update or delete transactions" ON public.transactions;
CREATE POLICY "Owner can update or delete transactions"
    ON public.transactions FOR UPDATE
    TO authenticated
    USING (public.is_owner())
    WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "Owner can delete transactions" ON public.transactions;
CREATE POLICY "Owner can delete transactions"
    ON public.transactions FOR DELETE
    TO authenticated
    USING (public.is_owner());

-- Policies: cash_mutations
DROP POLICY IF EXISTS "Owner views all mutations, admin views own branch" ON public.cash_mutations;
CREATE POLICY "Owner views all mutations, admin views own branch"
    ON public.cash_mutations FOR SELECT
    TO authenticated
    USING (public.is_owner() OR branch_id = public.current_user_branch());

DROP POLICY IF EXISTS "Authenticated users insert allowed mutations" ON public.cash_mutations;
CREATE POLICY "Authenticated users insert allowed mutations"
    ON public.cash_mutations FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_owner() OR (jenis <> 'suntik_pusat' AND branch_id = public.current_user_branch())
    );

-- ============================================================
-- ATOMIC RPC FUNCTIONS (FOR UPDATE ROW LOCKING ANTI-BENTROK)
-- ============================================================

-- 6. Input Transaksi BRILink (Atomic)
CREATE OR REPLACE FUNCTION public.record_brilink_tx(
    p_branch_id UUID,
    p_user_id UUID,
    p_jenis TEXT,
    p_nomor TEXT,
    p_nominal NUMERIC,
    p_fee_agen NUMERIC,
    p_fee_brilink NUMERIC,
    p_keterangan TEXT
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_center_delta NUMERIC;
    v_cash_delta NUMERIC;
    v_tx_id UUID;
    v_op_date DATE;
    v_user_name TEXT;
    v_actor_id UUID := auth.uid();
BEGIN
    IF v_actor_id IS NULL THEN
        RAISE EXCEPTION 'Unauthorized';
    END IF;

    IF NOT public.is_owner() AND p_branch_id <> public.current_user_branch() THEN
        RAISE EXCEPTION 'Akses ditolak: cabang tidak sesuai akun admin.';
    END IF;

    SELECT operational_date INTO v_op_date FROM public.central_account WHERE id = 1 FOR UPDATE;
    PERFORM 1 FROM public.branches WHERE id = p_branch_id FOR UPDATE;
    SELECT COALESCE(full_name, '') INTO v_user_name FROM public.profiles WHERE id = v_actor_id;

    IF p_jenis = 'Tarik Tunai' THEN
        v_center_delta := p_nominal - p_fee_brilink;
        v_cash_delta := -(GREATEST(0, p_nominal - p_fee_agen));
    ELSE
        v_center_delta := -(p_nominal + p_fee_brilink);
        v_cash_delta := p_nominal + p_fee_agen;
    END IF;

    UPDATE public.central_account
    SET saldo_current = saldo_current + v_center_delta, updated_at = NOW()
    WHERE id = 1;

    UPDATE public.branches
    SET cash_current = cash_current + v_cash_delta
    WHERE id = p_branch_id;

    INSERT INTO public.transactions (
        operational_date, branch_id, user_id, user_name, kategori, jenis, nomor, nominal,
        fee_agen, fee_brilink, center_delta, cash_delta, keterangan
    ) VALUES (
        v_op_date, p_branch_id, v_actor_id, v_user_name, 'brilink', p_jenis, p_nomor, p_nominal,
        p_fee_agen, p_fee_brilink, v_center_delta, v_cash_delta, COALESCE(p_keterangan, '')
    ) RETURNING id INTO v_tx_id;

    RETURN v_tx_id;
END;
$$;

-- 7. Input Transaksi Pulsa / Data / Token (Atomic)
CREATE OR REPLACE FUNCTION public.record_pulsa_tx(
    p_branch_id UUID,
    p_user_id UUID,
    p_jenis TEXT,
    p_nomor TEXT,
    p_modal NUMERIC,
    p_jual NUMERIC,
    p_keterangan TEXT
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_center_delta NUMERIC;
    v_cash_delta NUMERIC;
    v_tx_id UUID;
    v_op_date DATE;
    v_user_name TEXT;
    v_actor_id UUID := auth.uid();
BEGIN
    IF v_actor_id IS NULL THEN
        RAISE EXCEPTION 'Unauthorized';
    END IF;

    IF NOT public.is_owner() AND p_branch_id <> public.current_user_branch() THEN
        RAISE EXCEPTION 'Akses ditolak: cabang tidak sesuai akun admin.';
    END IF;

    SELECT operational_date INTO v_op_date FROM public.central_account WHERE id = 1 FOR UPDATE;
    PERFORM 1 FROM public.branches WHERE id = p_branch_id FOR UPDATE;
    SELECT COALESCE(full_name, '') INTO v_user_name FROM public.profiles WHERE id = v_actor_id;

    v_center_delta := -p_modal;
    v_cash_delta := p_jual;

    UPDATE public.central_account
    SET saldo_current = saldo_current + v_center_delta, updated_at = NOW()
    WHERE id = 1;

    UPDATE public.branches
    SET cash_current = cash_current + v_cash_delta
    WHERE id = p_branch_id;

    INSERT INTO public.transactions (
        operational_date, branch_id, user_id, user_name, kategori, jenis, nomor,
        modal, jual, center_delta, cash_delta, keterangan
    ) VALUES (
        v_op_date, p_branch_id, v_actor_id, v_user_name, 'pulsa', p_jenis, p_nomor,
        p_modal, p_jual, v_center_delta, v_cash_delta, COALESCE(p_keterangan, '')
    ) RETURNING id INTO v_tx_id;

    RETURN v_tx_id;
END;
$$;

-- 8. Input Mutasi Kas (Atomic)
CREATE OR REPLACE FUNCTION public.record_cash_mutation(
    p_branch_id UUID,
    p_user_id UUID,
    p_jenis TEXT,
    p_nominal NUMERIC,
    p_keterangan TEXT
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_mut_id UUID;
    v_op_date DATE;
    v_user_name TEXT;
    v_actor_id UUID := auth.uid();
BEGIN
    IF v_actor_id IS NULL THEN
        RAISE EXCEPTION 'Unauthorized';
    END IF;

    IF p_jenis = 'suntik_pusat' AND NOT public.is_owner() THEN
        RAISE EXCEPTION 'Hanya Owner yang dapat melakukan suntik modal pusat.';
    END IF;

    IF NOT public.is_owner() AND p_branch_id <> public.current_user_branch() THEN
        RAISE EXCEPTION 'Akses ditolak: cabang tidak sesuai akun admin.';
    END IF;

    SELECT operational_date INTO v_op_date FROM public.central_account WHERE id = 1 FOR UPDATE;
    SELECT COALESCE(full_name, '') INTO v_user_name FROM public.profiles WHERE id = v_actor_id;

    IF p_branch_id IS NOT NULL THEN
        PERFORM 1 FROM public.branches WHERE id = p_branch_id FOR UPDATE;
    END IF;

    IF p_jenis = 'setor_ke_pusat' THEN
        UPDATE public.central_account SET saldo_current = saldo_current + p_nominal, updated_at = NOW() WHERE id = 1;
        UPDATE public.branches SET cash_current = cash_current - p_nominal WHERE id = p_branch_id;
    ELSIF p_jenis = 'drop_ke_cabang' THEN
        UPDATE public.central_account SET saldo_current = saldo_current - p_nominal, updated_at = NOW() WHERE id = 1;
        UPDATE public.branches SET cash_current = cash_current + p_nominal WHERE id = p_branch_id;
    ELSIF p_jenis = 'suntik_pusat' THEN
        UPDATE public.central_account SET saldo_current = saldo_current + p_nominal, updated_at = NOW() WHERE id = 1;
    END IF;

    INSERT INTO public.cash_mutations (
        operational_date, branch_id, user_id, user_name, jenis, nominal, keterangan
    ) VALUES (
        v_op_date, p_branch_id, v_actor_id, v_user_name, p_jenis, p_nominal, COALESCE(p_keterangan, '')
    ) RETURNING id INTO v_mut_id;

    RETURN v_mut_id;
END;
$$;

-- 9. Hapus Transaksi (Atomic Rollback Saldo, Khusus Owner)
CREATE OR REPLACE FUNCTION public.delete_transaction_atomic(p_tx_id UUID) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_tx RECORD;
BEGIN
    IF auth.uid() IS NULL OR NOT public.is_owner() THEN
        RAISE EXCEPTION 'Hanya Owner yang dapat menghapus transaksi.';
    END IF;

    SELECT * INTO v_tx FROM public.transactions WHERE id = p_tx_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN;
    END IF;

    PERFORM 1 FROM public.central_account WHERE id = 1 FOR UPDATE;
    PERFORM 1 FROM public.branches WHERE id = v_tx.branch_id FOR UPDATE;

    UPDATE public.central_account
    SET saldo_current = saldo_current - v_tx.center_delta, updated_at = NOW()
    WHERE id = 1;

    UPDATE public.branches
    SET cash_current = cash_current - v_tx.cash_delta
    WHERE id = v_tx.branch_id;

    DELETE FROM public.transactions WHERE id = p_tx_id;
END;
$$;

-- 10. Update Saldo Awal Harian (Atomic, Khusus Owner)
CREATE OR REPLACE FUNCTION public.update_opening_balances(
    p_saldo_awal NUMERIC,
    p_branch_cash JSONB
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_old_saldo NUMERIC;
    v_branch RECORD;
    v_new_cash NUMERIC;
BEGIN
    IF auth.uid() IS NULL OR NOT public.is_owner() THEN
        RAISE EXCEPTION 'Hanya Owner yang dapat mengubah saldo awal.';
    END IF;

    SELECT saldo_awal INTO v_old_saldo FROM public.central_account WHERE id = 1 FOR UPDATE;
    UPDATE public.central_account
    SET saldo_awal = p_saldo_awal,
        saldo_current = saldo_current + (p_saldo_awal - v_old_saldo),
        updated_at = NOW()
    WHERE id = 1;

    FOR v_branch IN SELECT id, cash_awal FROM public.branches FOR UPDATE LOOP
        IF p_branch_cash ? v_branch.id::TEXT THEN
            v_new_cash := (p_branch_cash ->> v_branch.id::TEXT)::NUMERIC;
            UPDATE public.branches
            SET cash_awal = v_new_cash,
                cash_current = cash_current + (v_new_cash - v_branch.cash_awal)
            WHERE id = v_branch.id;
        END IF;
    END LOOP;
END;
$$;

-- 11. Tutup Buku Harian / Closing (Atomic, Khusus Owner)
CREATE OR REPLACE FUNCTION public.close_operational_day() RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF auth.uid() IS NULL OR NOT public.is_owner() THEN
        RAISE EXCEPTION 'Hanya Owner yang dapat menjalankan Tutup Buku Harian.';
    END IF;

    PERFORM 1 FROM public.central_account WHERE id = 1 FOR UPDATE;
    PERFORM 1 FROM public.branches WHERE id IS NOT NULL FOR UPDATE;

    -- Lihat migrasi add_daily_closings_archive untuk arsip otomatis daily_closings & daily_branch_closings
    UPDATE public.central_account
    SET saldo_awal = saldo_current,
        operational_date = CURRENT_DATE,
        updated_at = NOW()
    WHERE id = 1;

    UPDATE public.branches
    SET cash_awal = cash_current
    WHERE id IS NOT NULL;

    DELETE FROM public.transactions
    WHERE id IS NOT NULL;

    DELETE FROM public.cash_mutations
    WHERE id IS NOT NULL;
END;
$$;

-- Batasi eksekusi fungsi SECURITY DEFINER hanya untuk role authenticated (bukan anon/PUBLIC)
REVOKE ALL ON FUNCTION public.is_owner() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.current_user_branch() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.record_brilink_tx(UUID, UUID, TEXT, TEXT, NUMERIC, NUMERIC, NUMERIC, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.record_pulsa_tx(UUID, UUID, TEXT, TEXT, NUMERIC, NUMERIC, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.record_cash_mutation(UUID, UUID, TEXT, NUMERIC, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.delete_transaction_atomic(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.update_opening_balances(NUMERIC, JSONB) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.close_operational_day() FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.is_owner() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_branch() TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_brilink_tx(UUID, UUID, TEXT, TEXT, NUMERIC, NUMERIC, NUMERIC, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_pulsa_tx(UUID, UUID, TEXT, TEXT, NUMERIC, NUMERIC, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_cash_mutation(UUID, UUID, TEXT, NUMERIC, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_transaction_atomic(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_opening_balances(NUMERIC, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.close_operational_day() TO authenticated;

-- ============================================================
-- REALTIME SYNC ANTAR CABANG (PUBLICATION)
-- ============================================================
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND tablename = 'branches'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.branches;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND tablename = 'central_account'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.central_account;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND tablename = 'transactions'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND tablename = 'cash_mutations'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.cash_mutations;
    END IF;
END $$;

-- ============================================================
-- SEED AWAL CABANG (OPSIONAL)
-- ============================================================
INSERT INTO public.branches (name, cash_awal, cash_current)
SELECT 'Cabang Utama', 9000000, 9000000
WHERE NOT EXISTS (SELECT 1 FROM public.branches);

INSERT INTO public.branches (name, cash_awal, cash_current)
SELECT 'Cabang Pasar', 4500000, 4500000
WHERE (SELECT COUNT(*) FROM public.branches) < 2;

INSERT INTO public.branches (name, cash_awal, cash_current)
SELECT 'Cabang Terminal', 13500000, 13500000
WHERE (SELECT COUNT(*) FROM public.branches) < 3;
