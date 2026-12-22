import { useMemo, useState, type FormEvent } from 'react';
import { Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { BrilinkTransactionType } from '../../types/database';
import {
  BRILINK_TX_TYPES,
  QUICK_BRILINK_NOMINALS,
  calculateSuggestedBrilinkFees,
  isTarikType,
  suggestWalletForBrilinkType,
} from '../../utils/feePresets';
import { formatInputRp, formatRp, parseRp } from '../../utils/format';

export function FormBrilink() {
  const { state, accounting, currentUser, isOwner, addBrilinkTx, showToast } = useAuth();

  const [selectedBranchId, setSelectedBranchId] = useState(state.branches[0]?.id ?? '');
  const [nomor, setNomor] = useState('');
  const [jenis, setJenis] = useState<BrilinkTransactionType>('Tarik Kartu');
  const [selectedWalletId, setSelectedWalletId] = useState<string>('');
  const [nominalText, setNominalText] = useState('');
  const [feeAgenText, setFeeAgenText] = useState('');
  const [feeBrilinkText, setFeeBrilinkText] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [autoFee, setAutoFee] = useState(true);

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
    return suggestWalletForBrilinkType(jenis, availableWallets);
  }, [isPerBranch, selectedWalletId, availableWallets, jenis]);

  const applyAutoFees = (nom: number, txJenis: BrilinkTransactionType) => {
    if (!autoFee) return;
    const est = calculateSuggestedBrilinkFees(nom, txJenis);
    setFeeAgenText(est.feeAgen ? formatInputRp(est.feeAgen) : '');
    setFeeBrilinkText(est.feeBrilink ? formatInputRp(est.feeBrilink) : '');
  };

  const handleNominalChange = (val: string) => {
    const num = parseRp(val);
    setNominalText(num ? formatInputRp(num) : '');
    applyAutoFees(num, jenis);
  };

  const handleMultiplyThousand = () => {
    const num = parseRp(nominalText);
    if (num > 0 && num < 100000) {
      const next = num * 1000;
      setNominalText(formatInputRp(next));
      applyAutoFees(next, jenis);
    }
  };

  const handleQuickNominal = (amount: number) => {
    setNominalText(formatInputRp(amount));
    applyAutoFees(amount, jenis);
  };

  const handleJenisChange = (nextJenis: BrilinkTransactionType) => {
    setJenis(nextJenis);
    if (isPerBranch) {
      const suggested = suggestWalletForBrilinkType(nextJenis, availableWallets);
      if (suggested) setSelectedWalletId(suggested);
    }
    const num = parseRp(nominalText);
    if (num > 0) {
      applyAutoFees(num, nextJenis);
    }
  };

  const handleCurrencyChange = (setter: (v: string) => void) => (val: string) => {
    const num = parseRp(val);
    setter(num ? formatInputRp(num) : '');
  };

  const nominalNum = parseRp(nominalText);
  const feeAgenNum = parseRp(feeAgenText);
  const feeBrilinkNum = parseRp(feeBrilinkText);
  const estProfit = (jenis === 'Fee BRILink' ? (feeAgenNum || nominalNum) : feeAgenNum) - feeBrilinkNum;
  const isTarik = isTarikType(jenis);
  const cashSettlement =
    jenis === 'Fee BRILink'
      ? 0
      : isTarik
        ? Math.max(0, nominalNum - feeAgenNum)
        : nominalNum + feeAgenNum;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (nominalNum <= 0 && jenis !== 'Fee BRILink') {
      showToast('Nominal harus lebih dari 0.', 'error');
      return;
    }
    if (jenis === 'Fee BRILink' && feeAgenNum <= 0 && nominalNum <= 0) {
      showToast('Isi nominal Fee BRILink terlebih dahulu.', 'error');
      return;
    }

    await addBrilinkTx({
      branchId: effectiveBranchId,
      walletId: effectiveWalletId,
      jenis,
      nomor: nomor.trim(),
      nominal: nominalNum,
      feeAgen: feeAgenNum,
      feeBrilink: feeBrilinkNum,
      keterangan: keterangan.trim(),
    });

    setNomor('');
    setNominalText('');
    setFeeAgenText('');
    setFeeBrilinkText('');
    setKeterangan('');
  };

  return (
    <div className="treasury-card rounded-2xl p-4 sm:p-5 h-fit">
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
        <div>
          <h3 className="font-extrabold text-sm text-slate-900">Input Transaksi BRILink</h3>
          <p className="text-[11px] text-slate-500">
            {isPerBranch
              ? 'Saldo dompet loket & laci cash otomatis sinkron'
              : 'Saldo rekening pusat & laci otomatis sinkron'}
          </p>
        </div>
        <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-bri-blue bg-bri-light px-2.5 py-1 rounded-full cursor-pointer select-none border border-blue-200/70 shrink-0">
          <input
            type="checkbox"
            checked={autoFee}
            onChange={(e) => {
              const checked = e.target.checked;
              setAutoFee(checked);
              if (checked && nominalNum > 0) {
                const est = calculateSuggestedBrilinkFees(nominalNum, jenis);
                setFeeAgenText(est.feeAgen ? formatInputRp(est.feeAgen) : '');
                setFeeBrilinkText(est.feeBrilink ? formatInputRp(est.feeBrilink) : '');
              }
            }}
            className="accent-bri-blue rounded"
          />
          <Zap className="w-3 h-3" />
          <span>Auto-Fee</span>
        </label>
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
            <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Transaksi</label>
            <select
              value={jenis}
              onChange={(e) => handleJenisChange(e.target.value as BrilinkTransactionType)}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
            >
              {BRILINK_TX_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Wallet Selector (Active in Per-Branch Mode) */}
        {isPerBranch && availableWallets.length > 0 && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Sumber / Tujuan Dompet
            </label>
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
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-bold text-slate-700">Nominal (Rp)</label>
            <button
              type="button"
              onClick={handleMultiplyThousand}
              title="Kalikan input dengan 1.000 (contoh: 295 → 295.000)"
              className="px-2 py-0.5 rounded-md bg-bri-light hover:bg-blue-100 text-bri-blue text-[10px] font-extrabold cursor-pointer"
            >
              ×1.000
            </button>
          </div>
          <input
            type="text"
            inputMode="numeric"
            required={jenis !== 'Fee BRILink'}
            value={nominalText}
            onChange={(e) => handleNominalChange(e.target.value)}
            placeholder="Ketik misal 295 lalu tap ×1.000"
            className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-extrabold font-num focus:ring-2 focus:ring-bri-blue outline-none"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {QUICK_BRILINK_NOMINALS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => handleQuickNominal(preset.value)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-bri-light hover:text-bri-blue text-slate-700 text-[11px] font-bold transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-emerald-700 mb-1">Fee Agen (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              value={feeAgenText}
              onChange={(e) => handleCurrencyChange(setFeeAgenText)(e.target.value)}
              placeholder="5.000"
              className="w-full h-10 px-3 rounded-xl border border-emerald-300 text-xs font-bold font-num focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-red-600 mb-1">Minus Bank (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              value={feeBrilinkText}
              onChange={(e) => handleCurrencyChange(setFeeBrilinkText)(e.target.value)}
              placeholder="0"
              className="w-full h-10 px-3 rounded-xl border border-red-200 text-xs font-bold font-num focus:ring-2 focus:ring-red-400 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              No. Rekening / HP <span className="font-normal text-slate-400">(opsional)</span>
            </label>
            <input
              type="text"
              value={nomor}
              onChange={(e) => setNomor(e.target.value)}
              placeholder="Boleh dikosongkan"
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-bri-blue outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Keterangan</label>
            <input
              type="text"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Opsional..."
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-bri-blue outline-none"
            />
          </div>
        </div>

        {/* Live Settlement & Profit Preview */}
        {nominalNum > 0 && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-num space-y-1">
            {jenis !== 'Fee BRILink' && (
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {isTarik ? 'Uang diserahkan ke nasabah:' : 'Total bayar dari nasabah:'}
                </span>
                <strong className="text-slate-900">{formatRp(cashSettlement)}</strong>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">Estimasi Laba Bersih:</span>
              <strong className={estProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                {formatRp(estProfit)}
              </strong>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="w-full h-10 rounded-xl bg-gradient-to-r from-bri-navy to-bri-dark hover:opacity-95 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
        >
          Simpan Transaksi BRILink
        </button>
      </form>
    </div>
  );
}
