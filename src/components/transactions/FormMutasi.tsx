import { useMemo, useState, type FormEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { MutasiPrefill, MutationType } from '../../types/database';
import { formatInputRp, formatRp, parseRp } from '../../utils/format';

interface FormMutasiProps {
  prefill: MutasiPrefill | null;
  onConsumePrefill: () => void;
}

export function FormMutasi({ prefill, onConsumePrefill }: FormMutasiProps) {
  const { state, accounting, currentUser, isOwner, addMutation, showToast } = useAuth();

  const [jenis, setJenis] = useState<MutationType>(prefill?.jenis ?? 'transfer_dompet');
  const [selectedBranchId, setSelectedBranchId] = useState(
    prefill?.branchId ?? state.branches[0]?.id ?? ''
  );
  const [fromWalletId, setFromWalletId] = useState<string>(prefill?.fromWalletId ?? '');
  const [toWalletId, setToWalletId] = useState<string>(prefill?.toWalletId ?? '');
  const [nominalText, setNominalText] = useState(prefill ? formatInputRp(prefill.nominal) : '');
  const [keterangan, setKeterangan] = useState(prefill?.keterangan ?? '');

  const isPerBranch = state.treasuryMode === 'per_branch';

  const effectiveBranchId = !isOwner
    ? (currentUser?.branchId ?? '')
    : state.branches.some((b) => b.id === selectedBranchId)
      ? selectedBranchId
      : (state.branches[0]?.id ?? '');

  const branchWallets = useMemo(
    () =>
      state.wallets.filter(
        (w) => w.isActive && (w.branchId === effectiveBranchId || w.branchId === null)
      ),
    [state.wallets, effectiveBranchId]
  );

  const effectiveFromWallet =
    fromWalletId && branchWallets.some((w) => w.id === fromWalletId)
      ? fromWalletId
      : (branchWallets[0]?.id ?? '');

  const effectiveToWallet =
    toWalletId && branchWallets.some((w) => w.id === toWalletId)
      ? toWalletId
      : (branchWallets.find((w) => w.id !== effectiveFromWallet)?.id ?? branchWallets[0]?.id ?? '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nominal = parseRp(nominalText);
    if (nominal <= 0) {
      showToast('Nominal mutasi harus lebih dari 0.', 'error');
      return;
    }

    if (jenis === 'transfer_dompet') {
      if (!effectiveFromWallet || !effectiveToWallet || effectiveFromWallet === effectiveToWallet) {
        showToast('Pilih dua dompet berbeda untuk transfer antar dompet.', 'error');
        return;
      }
    }

    await addMutation({
      jenis,
      branchId: jenis === 'suntik_pusat' && !isPerBranch ? null : effectiveBranchId,
      nominal,
      keterangan: keterangan.trim(),
      fromWalletId:
        jenis === 'transfer_dompet'
          ? effectiveFromWallet
          : jenis === 'drop_ke_cabang' && isPerBranch
            ? effectiveFromWallet || null
            : null,
      toWalletId:
        jenis === 'transfer_dompet'
          ? effectiveToWallet
          : (jenis === 'setor_ke_pusat' || jenis === 'suntik_pusat') && isPerBranch
            ? effectiveToWallet || null
            : null,
    });

    setNominalText('');
    setKeterangan('');
    if (prefill) onConsumePrefill();
  };

  return (
    <div className="treasury-card rounded-2xl p-4 sm:p-5 h-fit">
      <div className="mb-4 pb-3 border-b border-slate-100">
        <h3 className="font-extrabold text-sm text-slate-900">Catat Mutasi Kas &amp; Dompet</h3>
        <p className="text-[11px] text-slate-500">
          Transfer antar dompet, setor/drop cash, cash di luar, atau suntik modal
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Mutasi</label>
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value as MutationType)}
            className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
          >
            <option value="transfer_dompet">Transfer Antar Dompet (Isi DANA / SeaBank / PPOB)</option>
            <option value="setor_ke_pusat">
              {isPerBranch ? 'Setor Cash Laci ke Dompet Digital' : 'Setor Tunai ke Rekening Pusat'}
            </option>
            <option value="drop_ke_cabang">
              {isPerBranch ? 'Tarik / Drop dari Dompet ke Cash Laci' : 'Drop Cash Pusat ke Cabang'}
            </option>
            <option value="cash_di_luar_keluar">Cash di Luar — Keluar (Titipan / Piutang)</option>
            <option value="cash_di_luar_masuk">Cash di Luar — Masuk / Kembali ke Laci</option>
            {isOwner && (
              <option value="suntik_pusat">
                {isPerBranch ? 'Suntik Modal ke Dompet (Owner)' : 'Suntik Modal Rekening Pusat (Owner)'}
              </option>
            )}
          </select>
        </div>

        {(jenis !== 'suntik_pusat' || isPerBranch) && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Loket / Cabang</label>
            <select
              value={effectiveBranchId}
              onChange={(e) => {
                setSelectedBranchId(e.target.value);
                setFromWalletId('');
                setToWalletId('');
              }}
              disabled={!isOwner}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white disabled:bg-slate-100 disabled:text-slate-600"
            >
              {state.branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* From Wallet Selector */}
        {(jenis === 'transfer_dompet' || (jenis === 'drop_ke_cabang' && isPerBranch)) &&
          branchWallets.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Dari Dompet</label>
              <select
                value={effectiveFromWallet}
                onChange={(e) => setFromWalletId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                {branchWallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({formatRp(accounting.wallets[w.id]?.saldoAkhir ?? w.saldoAwal)})
                  </option>
                ))}
              </select>
            </div>
          )}

        {/* To Wallet Selector */}
        {(jenis === 'transfer_dompet' ||
          ((jenis === 'setor_ke_pusat' || jenis === 'suntik_pusat') && isPerBranch)) &&
          branchWallets.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Ke Dompet</label>
              <select
                value={effectiveToWallet}
                onChange={(e) => setToWalletId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                {branchWallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({formatRp(accounting.wallets[w.id]?.saldoAkhir ?? w.saldoAwal)})
                  </option>
                ))}
              </select>
            </div>
          )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Nominal (Rp)</label>
          <input
            type="text"
            inputMode="numeric"
            required
            value={nominalText}
            onChange={(e) => {
              const val = parseRp(e.target.value);
              setNominalText(val ? formatInputRp(val) : '');
            }}
            placeholder="1.000.000"
            className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-extrabold font-num"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Keterangan</label>
          <input
            type="text"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Isi DANA dari BRImo / Setor ATM CRM"
            className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        <button
          type="submit"
          className="w-full h-10 rounded-xl bg-gradient-to-r from-bri-navy to-bri-dark hover:opacity-95 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
        >
          Simpan Mutasi Kas
        </button>
      </form>
    </div>
  );
}
