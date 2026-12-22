import type { RealtimeChannel } from '@supabase/supabase-js';
import type {
  AppState,
  AppUser,
  Branch,
  BrilinkTransactionType,
  CashMutation,
  DailyBranchClosing,
  DailyClosing,
  MutationType,
  PulsaTransactionType,
  Transaction,
  TreasuryMode,
  UserRole,
  Wallet,
  WalletType,
} from '../types/database';
import { getTodayISO } from '../utils/format';
import { supabase } from './supabase';

export type RealtimeStatus = 'live' | 'connecting' | 'offline' | 'demo';

interface DbBranchRow {
  id: string;
  name: string;
  cash_awal: number | string;
  cash_current: number | string;
  cash_di_luar: number | string | null;
  cash_di_luar_awal: number | string | null;
  modal_awal: number | string | null;
  has_edc: boolean | null;
  side_fee_types: string[] | null;
}

interface DbWalletRow {
  id: string;
  branch_id: string | null;
  name: string;
  wallet_type: WalletType;
  saldo_awal: number | string;
  saldo_current: number | string;
  sort_order: number | null;
  is_active: boolean | null;
}

interface DbCentralRow {
  id: number;
  saldo_awal: number | string;
  saldo_current: number | string;
  operational_date: string;
  treasury_mode: TreasuryMode | null;
}

interface DbProfileRow {
  id: string;
  email: string | null;
  full_name: string;
  role: UserRole;
  branch_id: string | null;
}

interface DbTransactionRow {
  id: string;
  operational_date: string;
  branch_id: string;
  wallet_id: string | null;
  user_id: string | null;
  user_name: string | null;
  kategori: 'brilink' | 'pulsa' | 'sampingan';
  jenis: string;
  nomor: string | null;
  nominal: number | string;
  fee_agen: number | string;
  fee_brilink: number | string;
  modal: number | string;
  jual: number | string;
  keterangan: string | null;
  is_verified: boolean | null;
  created_at: string;
}

interface DbMutationRow {
  id: string;
  operational_date: string;
  branch_id: string | null;
  from_wallet_id: string | null;
  to_wallet_id: string | null;
  user_id: string | null;
  user_name: string | null;
  jenis: MutationType;
  nominal: number | string;
  keterangan: string | null;
  created_at: string;
}

interface DbDailyClosingRow {
  id: string;
  closing_date: string;
  saldo_akhir_pusat: number | string;
  total_digital_akhir: number | string | null;
  total_cash_cabang: number | string;
  total_saldo_akhir: number | string;
  total_omzet: number | string;
  profit_brilink: number | string;
  profit_pulsa: number | string;
  profit_sampingan: number | string | null;
  total_profit: number | string;
  tx_count: number;
}

interface DbDailyBranchClosingRow {
  id: string;
  closing_id: string;
  closing_date: string;
  branch_id: string | null;
  branch_name: string;
  cash_akhir: number | string;
  total_digital_akhir: number | string | null;
  omzet: number | string;
  profit_brilink: number | string;
  profit_pulsa: number | string;
  profit_sampingan: number | string | null;
  total_profit: number | string;
  tx_count: number;
}

function formatTimeHHMMFromISO(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '00:00';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi di .env.local');
  }
  return supabase;
}

export async function fetchUserProfile(userId: string, fallbackEmail?: string): Promise<AppUser> {
  const client = requireClient();
  const { data, error } = await client
    .from('profiles')
    .select('id, email, full_name, role, branch_id')
    .eq('id', userId)
    .single<DbProfileRow>();

  if (error || !data) {
    throw new Error(
      'Profil user belum terdaftar di tabel profiles. Minta Owner mendaftarkan profil Anda di Supabase.'
    );
  }

  return {
    id: data.id,
    username: data.email || fallbackEmail || data.id.slice(0, 8),
    password: '',
    name: data.full_name,
    role: data.role,
    branchId: data.branch_id,
  };
}

const PAGE_SIZE = 1000;
const MAX_DAILY_ROWS = 10000;
const MAX_CLOSING_DAYS = 1825;
const MAX_BRANCH_CLOSING_ROWS = 20000;

async function fetchAllPages<T>(
  fetchPage: (
    from: number,
    to: number
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
  maxRows = MAX_DAILY_ROWS
): Promise<T[]> {
  const results: T[] = [];
  for (let from = 0; from < maxRows; from += PAGE_SIZE) {
    const to = Math.min(from + PAGE_SIZE - 1, maxRows - 1);
    const { data, error } = await fetchPage(from, to);
    if (error) throw new Error(error.message);
    const batch = data ?? [];
    results.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return results;
}

export interface OperationalAppState {
  treasuryMode: TreasuryMode;
  tanggalOperasional: string;
  saldoAwalPusat: number;
  verifiedTxIds: string[];
  branches: Branch[];
  wallets: Wallet[];
  transactions: Transaction[];
  mutations: CashMutation[];
}

export async function fetchOperationalState(): Promise<OperationalAppState> {
  const client = requireClient();

  const [centralRes, branchesRes, walletsRes, txRows, mutRows] = await Promise.all([
    client
      .from('central_account')
      .select('id, saldo_awal, saldo_current, operational_date, treasury_mode')
      .eq('id', 1)
      .maybeSingle<DbCentralRow>(),
    client
      .from('branches')
      .select(
        'id, name, cash_awal, cash_current, cash_di_luar, cash_di_luar_awal, modal_awal, has_edc, side_fee_types'
      )
      .order('created_at', { ascending: true })
      .returns<DbBranchRow[]>(),
    client
      .from('wallets')
      .select('id, branch_id, name, wallet_type, saldo_awal, saldo_current, sort_order, is_active')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })
      .returns<DbWalletRow[]>(),
    fetchAllPages<DbTransactionRow>(
      (from, to) =>
        client
          .from('transactions')
          .select(
            'id, operational_date, branch_id, wallet_id, user_id, user_name, kategori, jenis, nomor, nominal, fee_agen, fee_brilink, modal, jual, keterangan, is_verified, created_at'
          )
          .order('created_at', { ascending: false })
          .order('id', { ascending: false })
          .range(from, to)
          .returns<DbTransactionRow[]>(),
      MAX_DAILY_ROWS
    ),
    fetchAllPages<DbMutationRow>(
      (from, to) =>
        client
          .from('cash_mutations')
          .select(
            'id, operational_date, branch_id, from_wallet_id, to_wallet_id, user_id, user_name, jenis, nominal, keterangan, created_at'
          )
          .order('created_at', { ascending: false })
          .order('id', { ascending: false })
          .range(from, to)
          .returns<DbMutationRow[]>(),
      MAX_DAILY_ROWS
    ),
  ]);

  if (centralRes.error) throw new Error(centralRes.error.message);
  if (branchesRes.error) throw new Error(branchesRes.error.message);
  if (walletsRes.error) throw new Error(walletsRes.error.message);

  const branches: Branch[] = (branchesRes.data ?? []).map((b) => ({
    id: b.id,
    name: b.name,
    cashAwal: Number(b.cash_awal) || 0,
    cashDiLuarAwal: Number(b.cash_di_luar_awal) || 0,
    modalAwal: Number(b.modal_awal) || 0,
    hasEdc: b.has_edc ?? true,
    sideFeeTypes: b.side_fee_types ?? ['Warung', 'Parfum'],
  }));

  const wallets: Wallet[] = (walletsRes.data ?? []).map((w) => ({
    id: w.id,
    branchId: w.branch_id,
    name: w.name,
    walletType: w.wallet_type,
    saldoAwal: Number(w.saldo_awal) || 0,
    sortOrder: Number(w.sort_order) || 0,
    isActive: w.is_active ?? true,
  }));

  const verifiedTxIds: string[] = [];
  const transactions: Transaction[] = txRows.map((tx) => {
    if (tx.is_verified) verifiedTxIds.push(tx.id);
    return {
      id: tx.id,
      tanggal: tx.operational_date,
      waktu: formatTimeHHMMFromISO(tx.created_at),
      branchId: tx.branch_id,
      walletId: tx.wallet_id,
      user: tx.user_name || '',
      kategori: tx.kategori,
      jenis: tx.jenis,
      nomor: tx.nomor || '',
      nominal: Number(tx.nominal) || 0,
      feeAgen: Number(tx.fee_agen) || 0,
      feeBrilink: Number(tx.fee_brilink) || 0,
      modal: Number(tx.modal) || 0,
      jual: Number(tx.jual) || 0,
      keterangan: tx.keterangan || '',
    };
  });

  const mutations: CashMutation[] = mutRows.map((m) => ({
    id: m.id,
    tanggal: m.operational_date,
    waktu: formatTimeHHMMFromISO(m.created_at),
    jenis: m.jenis,
    branchId: m.branch_id,
    fromWalletId: m.from_wallet_id,
    toWalletId: m.to_wallet_id,
    nominal: Number(m.nominal) || 0,
    keterangan: m.keterangan || '',
    user: m.user_name || '',
  }));

  return {
    treasuryMode: centralRes.data?.treasury_mode ?? 'per_branch',
    tanggalOperasional: centralRes.data?.operational_date ?? getTodayISO(),
    saldoAwalPusat: Number(centralRes.data?.saldo_awal) || 0,
    verifiedTxIds,
    branches,
    wallets,
    transactions,
    mutations,
  };
}

export async function fetchUsersList(): Promise<AppUser[]> {
  const client = requireClient();
  const profileRows = await fetchAllPages<DbProfileRow>(
    (from, to) =>
      client
        .from('profiles')
        .select('id, email, full_name, role, branch_id')
        .order('created_at', { ascending: true })
        .order('id', { ascending: true })
        .range(from, to)
        .returns<DbProfileRow[]>(),
    2000
  );

  return profileRows.map((p) => ({
    id: p.id,
    username: p.email || p.id.slice(0, 8),
    password: '',
    name: p.full_name,
    role: p.role,
    branchId: p.branch_id,
  }));
}

export async function fetchClosingArchives(): Promise<DailyClosing[]> {
  const client = requireClient();

  const [closingsRows, branchClosingsRows] = await Promise.all([
    fetchAllPages<DbDailyClosingRow>(
      (from, to) =>
        client
          .from('daily_closings')
          .select(
            'id, closing_date, saldo_akhir_pusat, total_digital_akhir, total_cash_cabang, total_saldo_akhir, total_omzet, profit_brilink, profit_pulsa, profit_sampingan, total_profit, tx_count'
          )
          .order('closing_date', { ascending: false })
          .order('id', { ascending: false })
          .range(from, to)
          .returns<DbDailyClosingRow[]>(),
      MAX_CLOSING_DAYS
    ),
    fetchAllPages<DbDailyBranchClosingRow>(
      (from, to) =>
        client
          .from('daily_branch_closings')
          .select(
            'id, closing_id, closing_date, branch_id, branch_name, cash_akhir, total_digital_akhir, omzet, profit_brilink, profit_pulsa, profit_sampingan, total_profit, tx_count'
          )
          .order('closing_date', { ascending: false })
          .order('id', { ascending: false })
          .range(from, to)
          .returns<DbDailyBranchClosingRow[]>(),
      MAX_BRANCH_CLOSING_ROWS
    ),
  ]);

  const branchClosingsByClosingId = new Map<string, DailyBranchClosing[]>();
  branchClosingsRows.forEach((bc) => {
    const item: DailyBranchClosing = {
      id: bc.id,
      closingId: bc.closing_id,
      closingDate: bc.closing_date,
      branchId: bc.branch_id,
      branchName: bc.branch_name,
      cashAkhir: Number(bc.cash_akhir) || 0,
      totalDigitalAkhir: Number(bc.total_digital_akhir) || 0,
      omzet: Number(bc.omzet) || 0,
      profitBrilink: Number(bc.profit_brilink) || 0,
      profitPulsa: Number(bc.profit_pulsa) || 0,
      profitSampingan: Number(bc.profit_sampingan) || 0,
      totalProfit: Number(bc.total_profit) || 0,
      txCount: Number(bc.tx_count) || 0,
    };
    const existing = branchClosingsByClosingId.get(bc.closing_id);
    if (existing) existing.push(item);
    else branchClosingsByClosingId.set(bc.closing_id, [item]);
  });

  return closingsRows.map((c) => ({
    id: c.id,
    closingDate: c.closing_date,
    saldoAkhirPusat: Number(c.saldo_akhir_pusat) || 0,
    totalDigitalAkhir: Number(c.total_digital_akhir ?? c.saldo_akhir_pusat) || 0,
    totalCashCabang: Number(c.total_cash_cabang) || 0,
    totalSaldoAkhir: Number(c.total_saldo_akhir) || 0,
    totalOmzet: Number(c.total_omzet) || 0,
    profitBrilink: Number(c.profit_brilink) || 0,
    profitPulsa: Number(c.profit_pulsa) || 0,
    profitSampingan: Number(c.profit_sampingan) || 0,
    totalProfit: Number(c.total_profit) || 0,
    txCount: Number(c.tx_count) || 0,
    branches: branchClosingsByClosingId.get(c.id) ?? [],
  }));
}

export async function fetchLiveAppState(
  isOwner: boolean,
  options?: { includeUsers?: boolean; includeClosings?: boolean }
): Promise<AppState> {
  const includeUsers = isOwner && (options?.includeUsers ?? true);
  const includeClosings = isOwner && (options?.includeClosings ?? false);

  const [operational, users, closings] = await Promise.all([
    fetchOperationalState(),
    includeUsers ? fetchUsersList() : Promise.resolve<AppUser[]>([]),
    includeClosings ? fetchClosingArchives() : Promise.resolve<DailyClosing[]>([]),
  ]);

  return {
    ...operational,
    users,
    closings,
  };
}

export interface RealtimeSubscriptionOptions {
  isOwner: boolean;
  branchId: string | null;
  onOperationalChange: () => void;
  onClosingsChange?: () => void;
  onStatusChange: (status: RealtimeStatus) => void;
}

export function subscribeToRealtimeChanges({
  isOwner,
  branchId,
  onOperationalChange,
  onClosingsChange,
  onStatusChange,
}: RealtimeSubscriptionOptions): () => void {
  const client = requireClient();
  let disposed = false;
  let activeChannel: RealtimeChannel | null = null;
  let operationalTimer: ReturnType<typeof setTimeout> | null = null;
  let closingsTimer: ReturnType<typeof setTimeout> | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let retryCount = 0;
  const MAX_RETRIES = 6;

  const scheduleOperationalRefresh = () => {
    if (disposed) return;
    if (operationalTimer) clearTimeout(operationalTimer);
    operationalTimer = setTimeout(() => {
      if (!disposed) onOperationalChange();
    }, 350);
  };

  const scheduleClosingsRefresh = () => {
    if (disposed || !onClosingsChange) return;
    if (closingsTimer) clearTimeout(closingsTimer);
    closingsTimer = setTimeout(() => {
      if (!disposed) onClosingsChange();
    }, 500);
  };

  const scheduleReconnect = () => {
    if (disposed || retryCount >= MAX_RETRIES || reconnectTimer) return;
    const delayMs = Math.min(3000 * 2 ** retryCount, 30000);
    retryCount += 1;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      if (!disposed) connect();
    }, delayMs);
  };

  const connect = () => {
    if (disposed) return;
    if (activeChannel) {
      const stale = activeChannel;
      activeChannel = null;
      void client.removeChannel(stale);
    }

    onStatusChange('connecting');

    const channelBase = isOwner
      ? 'brilink-treasury-realtime-owner'
      : `brilink-treasury-realtime-branch-${branchId ?? 'unknown'}`;
    const channelName = `${channelBase}-${Date.now()}`;

    let channel: RealtimeChannel = client.channel(channelName);

    if (isOwner) {
      channel = channel
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'transactions' },
          scheduleOperationalRefresh
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'cash_mutations' },
          scheduleOperationalRefresh
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'branches' },
          scheduleOperationalRefresh
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'wallets' },
          scheduleOperationalRefresh
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'central_account' },
          scheduleOperationalRefresh
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'daily_closings' },
          scheduleClosingsRefresh
        );
    } else if (branchId) {
      channel = channel
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'transactions',
            filter: `branch_id=eq.${branchId}`,
          },
          scheduleOperationalRefresh
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'cash_mutations',
            filter: `branch_id=eq.${branchId}`,
          },
          scheduleOperationalRefresh
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'branches',
            filter: `id=eq.${branchId}`,
          },
          scheduleOperationalRefresh
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'wallets',
            filter: `branch_id=eq.${branchId}`,
          },
          scheduleOperationalRefresh
        );
    }

    activeChannel = channel;

    channel.subscribe((status) => {
      if (disposed || activeChannel !== channel) return;
      if (status === 'SUBSCRIBED') {
        retryCount = 0;
        if (reconnectTimer) {
          clearTimeout(reconnectTimer);
          reconnectTimer = null;
        }
        onStatusChange('live');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        onStatusChange('offline');
        scheduleReconnect();
      }
    });
  };

  connect();

  return () => {
    disposed = true;
    if (operationalTimer) clearTimeout(operationalTimer);
    if (closingsTimer) clearTimeout(closingsTimer);
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (activeChannel) {
      const toRemove = activeChannel;
      activeChannel = null;
      void client.removeChannel(toRemove);
    }
  };
}

export async function recordBrilinkTxRpc(payload: {
  branchId: string;
  userId: string;
  walletId?: string | null;
  jenis: BrilinkTransactionType;
  nomor: string;
  nominal: number;
  feeAgen: number;
  feeBrilink: number;
  keterangan: string;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc('record_brilink_tx', {
    p_branch_id: payload.branchId,
    p_user_id: payload.userId,
    p_jenis: payload.jenis,
    p_nomor: payload.nomor,
    p_nominal: payload.nominal,
    p_fee_agen: payload.feeAgen,
    p_fee_brilink: payload.feeBrilink,
    p_keterangan: payload.keterangan,
    p_wallet_id: payload.walletId ?? null,
  });
  if (error) throw new Error(error.message);
}

export async function recordPulsaTxRpc(payload: {
  branchId: string;
  userId: string;
  walletId?: string | null;
  jenis: PulsaTransactionType;
  nomor: string;
  modal: number;
  jual: number;
  keterangan: string;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc('record_pulsa_tx', {
    p_branch_id: payload.branchId,
    p_user_id: payload.userId,
    p_jenis: payload.jenis,
    p_nomor: payload.nomor,
    p_modal: payload.modal,
    p_jual: payload.jual,
    p_keterangan: payload.keterangan,
    p_wallet_id: payload.walletId ?? null,
  });
  if (error) throw new Error(error.message);
}

export async function recordSideIncomeTxRpc(payload: {
  branchId: string;
  jenis: string;
  feeAmount: number;
  keterangan: string;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc('record_side_income_tx', {
    p_branch_id: payload.branchId,
    p_jenis: payload.jenis,
    p_fee_amount: payload.feeAmount,
    p_keterangan: payload.keterangan,
  });
  if (error) throw new Error(error.message);
}

export async function recordCashMutationRpc(payload: {
  branchId: string | null;
  userId: string;
  jenis: MutationType;
  nominal: number;
  keterangan: string;
  fromWalletId?: string | null;
  toWalletId?: string | null;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc('record_cash_mutation', {
    p_branch_id: payload.branchId,
    p_user_id: payload.userId,
    p_jenis: payload.jenis,
    p_nominal: payload.nominal,
    p_keterangan: payload.keterangan,
    p_from_wallet_id: payload.fromWalletId ?? null,
    p_to_wallet_id: payload.toWalletId ?? null,
  });
  if (error) throw new Error(error.message);
}

export async function deleteTransactionRpc(txId: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc('delete_transaction_atomic', {
    p_tx_id: txId,
  });
  if (error) throw new Error(error.message);
}

export async function verifyTransactionDb(txId: string): Promise<void> {
  const client = requireClient();
  const { error } = await client
    .from('transactions')
    .update({ is_verified: true })
    .eq('id', txId);
  if (error) throw new Error(error.message);
}

export async function updateOpeningBalancesRpc(
  saldoAwalPusat: number,
  branchCashMap: Record<string, number>,
  walletBalancesMap: Record<string, number> = {},
  branchCashDiLuarMap: Record<string, number> = {},
  branchModalAwalMap: Record<string, number> = {}
): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc('update_opening_balances', {
    p_saldo_awal: saldoAwalPusat,
    p_branch_cash: branchCashMap,
    p_wallet_balances: walletBalancesMap,
    p_branch_cash_di_luar: branchCashDiLuarMap,
    p_branch_modal_awal: branchModalAwalMap,
  });
  if (error) throw new Error(error.message);
}

export async function closeOperationalDayRpc(): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc('close_operational_day');
  if (error) throw new Error(error.message);
}

export async function setTreasuryModeRpc(mode: TreasuryMode): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc('set_treasury_mode', { p_mode: mode });
  if (error) throw new Error(error.message);
}

export async function createBranchWithWalletsRpc(payload: {
  name: string;
  cashAwal: number;
  hasEdc: boolean;
  sideFeeTypes: string[];
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.rpc('create_branch_with_wallets', {
    p_name: payload.name,
    p_cash_awal: payload.cashAwal,
    p_has_edc: payload.hasEdc,
    p_side_fee_types: payload.sideFeeTypes,
  });
  if (error) throw new Error(error.message);
}

export async function updateBranchConfigDb(
  branchId: string,
  payload: { hasEdc?: boolean; sideFeeTypes?: string[] }
): Promise<void> {
  const client = requireClient();
  const patch: Record<string, unknown> = {};
  if (payload.hasEdc !== undefined) patch.has_edc = payload.hasEdc;
  if (payload.sideFeeTypes !== undefined) patch.side_fee_types = payload.sideFeeTypes;
  const { error } = await client.from('branches').update(patch).eq('id', branchId);
  if (error) throw new Error(error.message);
}

export async function deleteBranchDb(branchId: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('branches').delete().eq('id', branchId);
  if (error) throw new Error(error.message);
}

export async function createWalletDb(payload: {
  branchId: string | null;
  name: string;
  walletType: WalletType;
  saldoAwal: number;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('wallets').insert({
    branch_id: payload.branchId,
    name: payload.name.trim(),
    wallet_type: payload.walletType,
    saldo_awal: payload.saldoAwal,
    saldo_current: payload.saldoAwal,
    sort_order: 10,
  });
  if (error) throw new Error(error.message);
}

export async function deleteWalletDb(walletId: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('wallets').update({ is_active: false }).eq('id', walletId);
  if (error) throw new Error(error.message);
}

export async function createAdminUserEdge(payload: {
  fullName: string;
  email: string;
  password: string;
  branchId: string;
}): Promise<void> {
  const client = requireClient();
  const { data, error } = await client.functions.invoke('manage-admin-user', {
    body: {
      action: 'create',
      full_name: payload.fullName,
      email: payload.email,
      password: payload.password,
      branch_id: payload.branchId,
    },
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(String(data.error));
}

export async function deleteAdminUserEdge(userId: string): Promise<void> {
  const client = requireClient();
  const { data, error } = await client.functions.invoke('manage-admin-user', {
    body: {
      action: 'delete',
      user_id: userId,
    },
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(String(data.error));
}
