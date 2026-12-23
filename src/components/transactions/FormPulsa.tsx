import { useMemo, useState, type FormEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { PulsaTransactionType } from '../../types/database';
import {
  PULSA_TX_TYPES,
  QUICK_PULSA_PRESETS,
  suggestWalletForPulsa,
  type PulsaQuickPreset,
} from '../../utils/feePresets';
import { formatInputRp, formatRp, parseRp } from '../../utils/format';

export function FormPulsa() {
  const { state, accounting, currentUser, isOwner, addPulsaTx, showToast } = useAuth();

  const [selectedBranchId, setSelectedBranchId] = useState(state.branches[0]?.id ?? '');
  const [selectedWalletId, setSelectedWalletId] = useState<string>('');
  const [jenis, setJenis] = useState<PulsaTransactionType>('Pulsa');
  const [nomor, setNomor] = useState('');
  const [modalText, setModalText] = useState('');
  const [jualText, setJualText] = useState('');
  const [keterangan, setKeterangan] = useState('');

  const effectiveBranchId = !isOwner
    ? (currentUser?.branchId ?? '')
    : state.branches.some((b) => b.id === selectedBranchId)
      ? selectedBranchId
      : (state.branches[0]?.id ?? '');

  const availableWallets = useMemo(
    () =>
      state.wallets.filter(
        (w) => w.isActive && (w.branchId === effectiveBranchId || w.branchId === null)
      ),
    [state.wallets, effectiveBranchId]
  );

  const isPerBranch = state.treasuryMode === 'per_branch';
  const effectiveWalletId = useMemo(() => {
    if (!isPerBranch) return null;
    if (selectedWalletId && availableWallets.some((w) => w.id === selectedWalletId)) {
      return selectedWalletId;
    }
    return suggestWalletForPulsa(availableWallets);
  }, [isPerBranch, selectedWalletId, availableWallets]);

  const handleCurrencyChange = (setter: (v: string) => void) => (val: string) => {
    const num = parseRp(val);
    setter(num ? formatInputRp(num) : '');
  };

  const applyPreset = (preset: PulsaQuickPreset) => {
    setJenis(preset.jenis);
    setModalText(formatInputRp(preset.modal));
    setJualText(formatInputRp(preset.jual));
    setKeterangan(preset.keterangan);
  };

  const modalNum = parseRp(modalText);
  const jualNum = parseRp(jualText);
  const estLaba = jualNum - modalNum;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (jualNum <= 0) {
      showToast('Harga jual harus lebih dari 0.', 'error');
      return;
    }

    await addPulsaTx({
      branchId: effectiveBranchId,
      walletId: effectiveWalletId,
      jenis,
      nomor: nomor.trim(),
      modal: modalNum,
      jual: jualNum,
      keterangan: keterangan.trim(),
    });

    setNomor('');
    setModalText('');
    setJualText('');
    setKeterangan('');
  };

  return (
    <div className="treasury-card rounded-2xl p-4 sm:p-5 h-fit">
      <div className="mb-4 pb-3 border-b border-slate-100">
        <h3 className="font-bold text-sm text-slate-900 leading-tight">Input Pulsa / Data / PPOB</h3>
        <p className="text-[11px] text-slate-500 truncate mt-0.5">
          Potong dompet PPOB, bayar ke laci cash
        </p>
      </div>

      {/* Quick Presets */}
      <div className="mb-4 space-y-1.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Preset Cepat Produk Populer
        </p>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PULSA_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-2.5 py-1 rounded-lg bg-orange-50 border border-orange-200 hover:bg-bri-orange hover:text-white text-bri-orange text-[11px] font-bold transition-colors cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Loket / Cabang</label>
            <select
              value={effectiveBranchId}
              onChange={(e) => {
                setSelectedBranchId(e.target.value);
                setSelectedWalletId('');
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

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Produk</label>
            <select
              value={jenis}
              onChange={(e) => setJenis(e.target.value as PulsaTransactionType)}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
            >
              {PULSA_TX_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isPerBranch && availableWallets.length > 0 && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Dompet Sumber Modal</label>
            <select
              value={effectiveWalletId ?? ''}
              onChange={(e) => setSelectedWalletId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
            >
              {availableWallets.map((w) => {
                const liveBal = accounting.wallets[w.id]?.saldoAkhir ?? w.saldoAwal;
                return (
                  <option key={w.id} value={w.id}>
                    {w.name} ({formatRp(liveBal)})
                  </option>
                );
              })}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Nomor HP / ID Pelanggan <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <input
            type="text"
            value={nomor}
            onChange={(e) => setNomor(e.target.value)}
            placeholder="08xx / ID PLN (boleh kosong)"
            className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-bri-blue outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Harga Modal (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              required
              value={modalText}
              onChange={(e) => handleCurrencyChange(setModalText)(e.target.value)}
              placeholder="20.500"
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-[13px] font-bold font-money focus:ring-2 focus:ring-bri-blue outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-700 mb-1">Harga Jual (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              required
              value={jualText}
              onChange={(e) => handleCurrencyChange(setJualText)(e.target.value)}
              placeholder="23.000"
              className="w-full h-10 px-3 rounded-xl border border-emerald-300 text-[13px] font-bold font-money focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Keterangan</label>
          <input
            type="text"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Token PLN 20rb / Paket Data"
            className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-bri-blue outline-none"
          />
        </div>

        {jualNum > 0 && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-num flex justify-between">
            <span className="text-slate-500">Estimasi Laba Bersih:</span>
            <strong className={estLaba >= 0 ? 'text-emerald-600' : 'text-red-600'}>
              {formatRp(estLaba)}
            </strong>
          </div>
        )}

        <button
          type="submit"
          className="w-full h-10 rounded-xl bg-gradient-to-r from-[#B5891C] to-[#D4AF37] hover:opacity-95 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
        >
          Simpan Transaksi Pulsa / PPOB
        </button>
      </form>
    </div>
  );
}
