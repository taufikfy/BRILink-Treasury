import { Building } from 'lucide-react';
import type { BranchSummary } from '../../types/database';
import { formatRp } from '../../utils/format';

interface BranchTableProps {
  branches: BranchSummary[];
  selectedBranch: string;
  onSelectBranch: (val: string) => void;
}

export function BranchTable({ branches, selectedBranch, onSelectBranch }: BranchTableProps) {
  const filtered = branches.filter((b) => selectedBranch === 'all' || b.id === selectedBranch);

  const totals = filtered.reduce(
    (acc, b) => ({
      cashAwal: acc.cashAwal + b.cashAwal,
      cashMasuk: acc.cashMasuk + b.cashMasuk,
      cashKeluar: acc.cashKeluar + b.cashKeluar,
      cashAkhir: acc.cashAkhir + b.cashAkhir,
      profit: acc.profit + b.profit,
      txCount: acc.txCount + b.txCount,
    }),
    { cashAwal: 0, cashMasuk: 0, cashKeluar: 0, cashAkhir: 0, profit: 0, txCount: 0 }
  );

  return (
    <div className="treasury-card rounded-2xl overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0 mt-0.5">
            <Building className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-snug">
              Rekap Laci CASH &amp; Performa Cabang
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed mt-0.5">
              Monitoring real-time arus kas masuk, keluar, dan profit per unit cabang
            </p>
          </div>
        </div>
        <select
          value={selectedBranch}
          onChange={(e) => onSelectBranch(e.target.value)}
          className="treasury-input !w-auto px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="all">Semua Cabang ({branches.length})</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="treasury-table font-num">
          <thead className="bg-slate-50/90 text-slate-500 uppercase text-[9.5px] sm:text-[10px] font-bold tracking-wider border-b border-slate-200/70">
            <tr>
              <th className="px-3.5 sm:px-5 py-2.5 sm:py-3">Cabang &amp; Status</th>
              <th className="px-2.5 sm:px-4 py-2.5 sm:py-3 text-right">Cash Awal</th>
              <th className="px-2.5 sm:px-4 py-2.5 sm:py-3 text-right">Cash Masuk</th>
              <th className="px-2.5 sm:px-4 py-2.5 sm:py-3 text-right">Cash Keluar</th>
              <th className="px-2.5 sm:px-4 py-2.5 sm:py-3 text-right">CASH Akhir</th>
              <th className="px-2.5 sm:px-4 py-2.5 sm:py-3 text-right">Profit</th>
              <th className="px-2.5 sm:px-4 py-2.5 sm:py-3 text-center">Trx</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((b) => {
              const status =
                b.cashAkhir < 3000000
                  ? { label: 'Butuh Drop', dot: 'bg-red-500', text: 'text-red-600' }
                  : b.cashAkhir > 15000000
                    ? { label: 'Over Cash', dot: 'bg-bri-orange', text: 'text-bri-orange' }
                    : { label: 'Ideal', dot: 'bg-emerald-500', text: 'text-emerald-600' };

              return (
                <tr key={b.id} className="hover:bg-bri-light/30 transition-colors">
                  <td className="px-3.5 sm:px-5 py-2.5 sm:py-3">
                    <p className="font-bold text-slate-900">{b.name}</p>
                    <span
                      className={`inline-flex items-center gap-1.5 text-[10px] font-semibold ${status.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                      {status.label}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-4 py-2.5 sm:py-3 text-right text-slate-600">
                    {formatRp(b.cashAwal)}
                  </td>
                  <td className="px-2.5 sm:px-4 py-2.5 sm:py-3 text-right text-emerald-600 font-semibold">
                    +{formatRp(b.cashMasuk)}
                  </td>
                  <td className="px-2.5 sm:px-4 py-2.5 sm:py-3 text-right text-red-600 font-semibold">
                    -{formatRp(b.cashKeluar)}
                  </td>
                  <td className="px-2.5 sm:px-4 py-2.5 sm:py-3 text-right font-extrabold text-slate-900">
                    {formatRp(b.cashAkhir)}
                  </td>
                  <td
                    className={`px-2.5 sm:px-4 py-2.5 sm:py-3 text-right font-bold ${
                      b.profit >= 0 ? 'text-bri-blue' : 'text-red-600'
                    }`}
                  >
                    {formatRp(b.profit)}
                  </td>
                  <td className="px-2.5 sm:px-4 py-2.5 sm:py-3 text-center">
                    <span className="inline-flex items-center justify-center min-w-6 px-1.5 py-0.5 rounded-md bg-slate-100 font-bold text-slate-700">
                      {b.txCount}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {filtered.length > 1 && (
            <tfoot className="bg-slate-50 border-t-2 border-slate-200 font-bold text-slate-900">
              <tr>
                <td className="px-3.5 sm:px-5 py-2.5 text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-600">
                  Total Gabungan
                </td>
                <td className="px-2.5 sm:px-4 py-2.5 text-right">{formatRp(totals.cashAwal)}</td>
                <td className="px-2.5 sm:px-4 py-2.5 text-right text-emerald-700">
                  +{formatRp(totals.cashMasuk)}
                </td>
                <td className="px-2.5 sm:px-4 py-2.5 text-right text-red-700">
                  -{formatRp(totals.cashKeluar)}
                </td>
                <td className="px-2.5 sm:px-4 py-2.5 text-right font-extrabold">
                  {formatRp(totals.cashAkhir)}
                </td>
                <td className="px-2.5 sm:px-4 py-2.5 text-right text-bri-blue font-extrabold">
                  {formatRp(totals.profit)}
                </td>
                <td className="px-2.5 sm:px-4 py-2.5 text-center">{totals.txCount}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
