import { useState, type FormEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { MutasiPrefill, MutationType } from '../../types/database';
import { formatInputRp, parseRp } from '../../utils/format';

interface FormMutasiProps {
  prefill: MutasiPrefill | null;
  onConsumePrefill: () => void;
}

export function FormMutasi({ prefill, onConsumePrefill }: FormMutasiProps) {
  const { state, currentUser, isOwner, addMutation, showToast } = useAuth();

  const [jenis, setJenis] = useState<MutationType>(prefill?.jenis ?? 'setor_ke_pusat');
  const [selectedBranchId, setSelectedBranchId] = useState(
    prefill?.branchId ?? state.branches[0]?.id ?? ''
  );
  const [nominalText, setNominalText] = useState(prefill ? formatInputRp(prefill.nominal) : '');
  const [keterangan, setKeterangan] = useState(prefill?.keterangan ?? '');

  const effectiveBranchId = !isOwner
    ? (currentUser?.branchId ?? '')
    : state.branches.some((b) => b.id === selectedBranchId)
      ? selectedBranchId
      : (state.branches[0]?.id ?? '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nominal = parseRp(nominalText);
    if (nominal <= 0) {
      showToast('Nominal mutasi harus lebih dari 0.', 'error');
      return;
    }

    await addMutation({
      jenis,
      branchId: jenis === 'suntik_pusat' ? null : effectiveBranchId,
      nominal,
      keterangan: keterangan.trim(),
    });

    setNominalText('');
    setKeterangan('');
    if (prefill) onConsumePrefill();
  };

  return (
    <div className="treasury-card rounded-2xl p-5 h-fit">
      <div className="mb-4 pb-3 border-b border-slate-100">
        <h3 className="font-extrabold text-sm text-slate-900">Catat Mutasi Kas</h3>
        <p className="text-[11px] text-slate-500">Setor tunai cabang, drop cash, atau suntik modal</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Mutasi</label>
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value as MutationType)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
          >
            <option value="setor_ke_pusat">Setor Tunai Cabang ke Rekening Pusat</option>
            <option value="drop_ke_cabang">Drop Cash dari Pusat ke Cabang</option>
            {isOwner && (
              <option value="suntik_pusat">Suntik Modal ke Rekening Pusat (Owner)</option>
            )}
          </select>
        </div>

        {jenis !== 'suntik_pusat' && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Cabang Terkait</label>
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
            placeholder="5.000.000"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Keterangan</label>
          <input
            type="text"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Setor lewat ATM CRM / Drop pagi"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-gradient-to-r from-bri-navy to-bri-blue hover:opacity-95 text-white font-bold text-xs shadow-md shadow-bri-blue/20 transition-all cursor-pointer"
        >
          Simpan Mutasi Kas
        </button>
      </form>
    </div>
  );
}
