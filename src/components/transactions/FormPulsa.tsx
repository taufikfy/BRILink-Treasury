import { useState, type FormEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { PulsaTransactionType } from '../../types/database';
import { QUICK_PULSA_PRESETS, type PulsaQuickPreset } from '../../utils/feePresets';
import { formatInputRp, formatRp, parseRp } from '../../utils/format';

export function FormPulsa() {
  const { state, currentUser, isOwner, addPulsaTx, showToast } = useAuth();

  const [selectedBranchId, setSelectedBranchId] = useState(state.branches[0]?.id ?? '');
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
    <div className="treasury-card rounded-2xl p-5 h-fit">
      <div className="mb-4 pb-3 border-b border-slate-100">
        <h3 className="font-extrabold text-sm text-slate-900">Input Pulsa / Data / Token</h3>
        <p className="text-[11px] text-slate-500">Modal potong rekening pusat, jual masuk laci</p>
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
          <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Produk</label>
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value as PulsaTransactionType)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
          >
            <option value="Pulsa">Pulsa</option>
            <option value="Data">Paket Data</option>
            <option value="Token / Tagihan">Token / Tagihan</option>
            <option value="Transaksi Lainnya">Transaksi Lainnya</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Nomor HP / ID Pelanggan
          </label>
          <input
            type="text"
            required
            value={nomor}
            onChange={(e) => setNomor(e.target.value)}
            placeholder="0812xxx / ID PLN"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Harga Modal (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              required
              value={modalText}
              onChange={(e) => handleCurrencyChange(setModalText)(e.target.value)}
              placeholder="50.500"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Harga Jual (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              required
              value={jualText}
              onChange={(e) => handleCurrencyChange(setJualText)(e.target.value)}
              placeholder="53.000"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
            />
          </div>
        </div>

        {jualNum > 0 && (
          <div className="p-3 rounded-xl bg-orange-50/70 border border-orange-200/80 border-l-4 border-l-bri-orange flex items-center justify-between text-[11px] font-num">
            <span className="text-slate-600 font-medium">Estimasi Laba:</span>
            <strong className={estLaba >= 0 ? 'text-emerald-600 text-xs' : 'text-red-600 text-xs'}>
              {estLaba >= 0 ? '+' : ''}
              {formatRp(estLaba)}
            </strong>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Keterangan</label>
          <input
            type="text"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Token PLN 50rb"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-gradient-to-r from-bri-orange to-[#FF8A3D] hover:opacity-95 text-white font-bold text-xs shadow-md shadow-orange-500/20 transition-all cursor-pointer"
        >
          Simpan Transaksi Pulsa/PPOB
        </button>
      </form>
    </div>
  );
}
