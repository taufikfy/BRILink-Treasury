import { useState, type FormEvent } from 'react';
import { Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { BrilinkTransactionType } from '../../types/database';
import {
  calculateSuggestedBrilinkFees,
  QUICK_BRILINK_NOMINALS,
} from '../../utils/feePresets';
import { formatInputRp, formatRp, parseRp } from '../../utils/format';

export function FormBrilink() {
  const { state, currentUser, isOwner, addBrilinkTx, showToast } = useAuth();

  const [selectedBranchId, setSelectedBranchId] = useState(state.branches[0]?.id ?? '');
  const [nomor, setNomor] = useState('');
  const [jenis, setJenis] = useState<BrilinkTransactionType>('Tarik Tunai');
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

  const handleQuickNominal = (amount: number) => {
    setNominalText(formatInputRp(amount));
    applyAutoFees(amount, jenis);
  };

  const handleJenisChange = (nextJenis: BrilinkTransactionType) => {
    setJenis(nextJenis);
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
  const estProfit = feeAgenNum - feeBrilinkNum;
  const cashSettlement =
    jenis === 'Tarik Tunai' ? Math.max(0, nominalNum - feeAgenNum) : nominalNum + feeAgenNum;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (nominalNum <= 0) {
      showToast('Nominal harus lebih dari 0.', 'error');
      return;
    }

    await addBrilinkTx({
      branchId: effectiveBranchId,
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
    <div className="treasury-card rounded-2xl p-5 h-fit">
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
        <div>
          <h3 className="font-extrabold text-sm text-slate-900">Input Transaksi BRILink</h3>
          <p className="text-[11px] text-slate-500">Saldo pusat &amp; laci otomatis sinkron</p>
        </div>
        <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-bri-blue bg-bri-light px-2.5 py-1 rounded-full cursor-pointer select-none border border-blue-200/70">
          <input
            type="checkbox"
            checked={autoFee}
            onChange={(e) => {
              const checked = e.target.checked;
              setAutoFee(checked);
              if (checked && nominalNum > 0) {
                const est = calculateSuggestedBrilinkFees(nominalNum, jenis);
                setFeeAgenText(formatInputRp(est.feeAgen));
                setFeeBrilinkText(formatInputRp(est.feeBrilink));
              }
            }}
            className="accent-bri-blue rounded"
          />
          <Zap className="w-3 h-3" />
          <span>Auto-Fee</span>
        </label>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Cabang</label>
          <select
            value={effectiveBranchId}
            onChange={(e) => setSelectedBranchId(e.target.value)}
            disabled={!isOwner}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-white disabled:bg-slate-100 disabled:text-slate-600"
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
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
          >
            <option value="Tarik Tunai">Tarik Tunai</option>
            <option value="TF. Bank">TF. Bank</option>
            <option value="TP. E-Wallet">TP. E-Wallet</option>
            <option value="Transaksi Lainnya">Transaksi Lainnya</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Nomor Rekening / Tujuan
          </label>
          <input
            type="text"
            required
            value={nomor}
            onChange={(e) => setNomor(e.target.value)}
            placeholder="Contoh: 0123-01-009911-50-2"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700">Jumlah Transaksi (Rp)</label>
          <input
            type="text"
            inputMode="numeric"
            required
            value={nominalText}
            onChange={(e) => handleNominalChange(e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
          />
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {QUICK_BRILINK_NOMINALS.map((q) => (
              <button
                key={q.value}
                type="button"
                onClick={() => handleQuickNominal(q.value)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  nominalNum === q.value
                    ? 'bg-bri-blue text-white border-bri-blue'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-bri-blue hover:text-bri-blue'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Fee Agen (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              required
              value={feeAgenText}
              onChange={(e) => handleCurrencyChange(setFeeAgenText)(e.target.value)}
              placeholder="5.000"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Fee BRILink (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              required
              value={feeBrilinkText}
              onChange={(e) => handleCurrencyChange(setFeeBrilinkText)(e.target.value)}
              placeholder="3.000"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
          </div>
        </div>

        {nominalNum > 0 && (
          <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-blue-200/80 border-l-4 border-l-bri-blue text-[11px] font-num space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-600 font-medium">
                {jenis === 'Tarik Tunai'
                  ? 'Serahkan tunai ke nasabah:'
                  : 'Terima tunai dari nasabah:'}
              </span>
              <strong className="text-slate-900 text-xs">{formatRp(cashSettlement)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 font-medium">Estimasi Laba Bersih:</span>
              <strong className={estProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                {estProfit >= 0 ? '+' : ''}
                {formatRp(estProfit)}
              </strong>
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Keterangan</label>
          <input
            type="text"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Catatan opsional / nama nasabah"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-gradient-to-r from-bri-navy to-bri-blue hover:opacity-95 text-white font-bold text-xs shadow-md shadow-bri-blue/20 transition-all cursor-pointer"
        >
          Simpan Transaksi BRILink
        </button>
      </form>
    </div>
  );
}
