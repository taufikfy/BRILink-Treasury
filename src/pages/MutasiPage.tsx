import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FormMutasi } from '../components/transactions/FormMutasi';
import { useAuth } from '../context/AuthContext';
import type { MutasiPrefill, MutationType } from '../types/database';
import { formatRp, getBranchName } from '../utils/format';

const MUTATION_LABELS: Record<MutationType, string> = {
  setor_ke_pusat: 'Setor Tunai ke Pusat',
  drop_ke_cabang: 'Drop Cash ke Cabang',
  suntik_pusat: 'Suntik Modal Pusat',
};

export function MutasiPage() {
  const { state, currentUser, isOwner } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const prefill = ((location.state as { prefill?: MutasiPrefill } | null)?.prefill) ?? null;

  const consumePrefill = useCallback(() => {
    navigate('/mutasi', { replace: true, state: null });
  }, [navigate]);

  const list = state.mutations.filter((m) => isOwner || m.branchId === currentUser?.branchId);

  const prefillKey = prefill
    ? `${prefill.jenis}-${prefill.branchId}-${prefill.nominal}-${prefill.keterangan}`
    : 'default';

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <FormMutasi key={prefillKey} prefill={prefill} onConsumePrefill={consumePrefill} />

      <div className="lg:col-span-2 treasury-card rounded-2xl overflow-hidden">
        <div className="p-4 sm:px-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900">Riwayat Mutasi Kas</h3>
            <p className="text-[11px] text-slate-500">Arus Setor Tunai, Drop Cash &amp; Suntik Modal</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-bri-light text-bri-blue border border-blue-200/70 text-[11px] font-extrabold font-num">
            {list.length} Mutasi
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="treasury-table font-num">
            <thead className="bg-slate-50/90 text-slate-500 uppercase text-[9.5px] sm:text-[10px] font-bold tracking-wider border-b border-slate-200/70">
              <tr>
                <th className="px-2.5 sm:px-3 py-2.5">Waktu</th>
                <th className="px-2.5 sm:px-3 py-2.5">Jenis Mutasi</th>
                <th className="px-2.5 sm:px-3 py-2.5">Cabang</th>
                <th className="px-2.5 sm:px-3 py-2.5 text-right">Nominal</th>
                <th className="px-2.5 sm:px-3 py-2.5">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    Belum ada mutasi kas hari ini.
                  </td>
                </tr>
              ) : (
                list.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="px-2.5 sm:px-3 py-2.5 font-bold text-slate-700">{m.waktu}</td>
                    <td className="px-2.5 sm:px-3 py-2.5 font-semibold text-bri-blue">
                      {MUTATION_LABELS[m.jenis]}
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5">
                      {getBranchName(state.branches, m.branchId)}
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-right font-extrabold text-slate-900">
                      {formatRp(m.nominal)}
                    </td>
                    <td
                      title={m.keterangan || '-'}
                      className="px-2.5 sm:px-3 py-2.5 text-slate-500 max-w-[160px] sm:max-w-[220px] truncate"
                    >
                      {m.keterangan || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
