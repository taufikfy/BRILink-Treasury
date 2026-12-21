import { useEffect, useMemo, useState } from 'react';
import { ProfitLossAnalytics } from '../components/reports/ProfitLossAnalytics';
import { useAuth } from '../context/AuthContext';
import { exportTransactionsCSV, formatRp, getBranchName } from '../utils/format';

type LaporanTab = 'harian' | 'labarugi';

export function LaporanPage() {
  const { state, showToast, ensureClosingsLoaded } = useAuth();
  const [activeTab, setActiveTab] = useState<LaporanTab>('labarugi');
  const [branchFilter, setBranchFilter] = useState('all');
  const [katFilter, setKatFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    void ensureClosingsLoaded();
  }, [ensureClosingsLoaded]);

  const { filtered, totalOmzet, totalProfit } = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.transactions.filter((tx) => {
      if (branchFilter !== 'all' && tx.branchId !== branchFilter) return false;
      if (katFilter !== 'all' && tx.kategori !== katFilter) return false;
      if (q) {
        const hay = `${tx.nomor} ${tx.jenis} ${tx.keterangan} ${getBranchName(state.branches, tx.branchId)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    let omzet = 0;
    let profit = 0;
    list.forEach((tx) => {
      const nom = tx.kategori === 'brilink' ? (tx.nominal ?? 0) : (tx.jual ?? 0);
      const prof =
        tx.kategori === 'brilink'
          ? (tx.feeAgen ?? 0) - (tx.feeBrilink ?? 0)
          : (tx.jual ?? 0) - (tx.modal ?? 0);
      omzet += nom;
      profit += prof;
    });

    return { filtered: list, totalOmzet: omzet, totalProfit: profit };
  }, [state.transactions, state.branches, branchFilter, katFilter, search]);

  const handleExportCSV = () => {
    exportTransactionsCSV(filtered, state.branches, state.tanggalOperasional);
    showToast('File CSV berhasil diunduh!', 'success');
  };

  return (
    <section className="space-y-5">
      {/* Sub-Tab Switcher */}
      <div className="treasury-card p-1.5 rounded-2xl flex flex-wrap gap-1.5 no-print">
        <button
          type="button"
          onClick={() => setActiveTab('labarugi')}
          className={`flex-1 min-w-[160px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'labarugi'
              ? 'bg-gradient-to-r from-bri-navy to-bri-blue text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Analisis Laba / Rugi (Bulanan &amp; Tahunan)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('harian')}
          className={`flex-1 min-w-[160px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'harian'
              ? 'bg-gradient-to-r from-bri-navy to-bri-blue text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Rincian Transaksi Hari Ini ({state.transactions.length})
        </button>
      </div>

      {activeTab === 'labarugi' ? (
        <ProfitLossAnalytics />
      ) : (
        <div className="treasury-card rounded-2xl p-5 space-y-4 font-num">
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex flex-wrap gap-2">
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option value="all">Semua Cabang</option>
                {state.branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <select
                value={katFilter}
                onChange={(e) => setKatFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option value="all">Semua Kategori</option>
                <option value="brilink">BRILink</option>
                <option value="pulsa">Pulsa / Data / Token</option>
              </select>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nomor / ket..."
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleExportCSV}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-xl bg-bri-blue hover:bg-bri-dark text-white text-xs font-bold cursor-pointer"
              >
                Cetak Laporan
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] font-bold text-slate-500 uppercase">Total Transaksi</p>
              <p className="text-xl font-extrabold text-slate-900 mt-1">{filtered.length}</p>
            </div>
            <div className="p-4 rounded-2xl bg-bri-light/70 border border-blue-200">
              <p className="text-[11px] font-bold text-bri-blue uppercase">
                Total Perputaran Nominal
              </p>
              <p className="text-xl font-extrabold text-bri-blue mt-1">{formatRp(totalOmzet)}</p>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <p className="text-[11px] font-bold text-emerald-700 uppercase">
                Total Profit Bersih
              </p>
              <p className="text-xl font-extrabold text-emerald-700 mt-1">
                {formatRp(totalProfit)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-3 py-3">Waktu</th>
                  <th className="px-3 py-3">Cabang</th>
                  <th className="px-3 py-3">Jenis</th>
                  <th className="px-3 py-3">Nomor / Ket</th>
                  <th className="px-3 py-3 text-right">Nominal</th>
                  <th className="px-3 py-3 text-right">Profit Bersih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                      Tidak ada transaksi sesuai filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((tx) => {
                    const nom = tx.kategori === 'brilink' ? (tx.nominal ?? 0) : (tx.jual ?? 0);
                    const profit =
                      tx.kategori === 'brilink'
                        ? (tx.feeAgen ?? 0) - (tx.feeBrilink ?? 0)
                        : (tx.jual ?? 0) - (tx.modal ?? 0);
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5 font-semibold">{tx.waktu}</td>
                        <td className="px-3 py-2.5">
                          {getBranchName(state.branches, tx.branchId)}
                        </td>
                        <td className="px-3 py-2.5 font-bold text-bri-blue">{tx.jenis}</td>
                        <td className="px-3 py-2.5">
                          {tx.nomor}{' '}
                          <span className="text-slate-400">({tx.keterangan || '-'})</span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold">{formatRp(nom)}</td>
                        <td
                          className={`px-3 py-2.5 text-right font-bold ${
                            profit >= 0 ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {formatRp(profit)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
