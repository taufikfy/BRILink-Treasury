import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Download, Printer, ReceiptText, Search } from 'lucide-react';
import { ProfitLossAnalytics } from '../components/reports/ProfitLossAnalytics';
import { useAuth } from '../context/AuthContext';
import { exportTransactionsCSV, formatRp, getBranchName } from '../utils/format';

type LaporanTab = 'harian' | 'labarugi';

export function LaporanPage() {
  const { state, currentUser, showToast, ensureClosingsLoaded } = useAuth();
  const [activeTab, setActiveTab] = useState<LaporanTab>('labarugi');
  const [branchFilter, setBranchFilter] = useState('all');
  const [katFilter, setKatFilter] = useState('all');
  const [search, setSearch] = useState('');

  const printedAt = useMemo(
    () =>
      new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    []
  );

  useEffect(() => {
    void ensureClosingsLoaded();
  }, [ensureClosingsLoaded]);

  const { filtered, totalOmzet, totalProfit } = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.transactions.filter((tx) => {
      if (branchFilter !== 'all' && tx.branchId !== branchFilter) return false;
      if (katFilter !== 'all' && tx.kategori !== katFilter) return false;
      if (q) {
        const hay =
          `${tx.nomor} ${tx.jenis} ${tx.keterangan} ${getBranchName(state.branches, tx.branchId)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    let omzet = 0;
    let profit = 0;
    list.forEach((tx) => {
      const nom =
        tx.kategori === 'brilink'
          ? (tx.nominal ?? 0)
          : tx.kategori === 'pulsa'
            ? (tx.jual ?? 0)
            : (tx.feeAgen ?? tx.nominal ?? 0);
      const prof =
        tx.kategori === 'brilink'
          ? (tx.feeAgen ?? 0) - (tx.feeBrilink ?? 0)
          : tx.kategori === 'pulsa'
            ? (tx.jual ?? 0) - (tx.modal ?? 0)
            : (tx.feeAgen ?? tx.nominal ?? 0);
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
    <section className="space-y-4 sm:space-y-5">
      {/* Uniform 2-Column Single-Row Segmented Control */}
      <div className="treasury-card p-1 rounded-2xl grid grid-cols-2 gap-1 no-print">
        <button
          type="button"
          onClick={() => setActiveTab('labarugi')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'labarugi'
              ? 'bg-gradient-to-r from-bri-navy to-bri-dark text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <BarChart3
            className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'labarugi' ? 'text-bri-orange' : 'text-slate-400'}`}
          />
          <span className="sm:hidden truncate">Laba / Rugi</span>
          <span className="hidden sm:inline truncate">Analisis Laba / Rugi</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('harian')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'harian'
              ? 'bg-gradient-to-r from-bri-navy to-bri-dark text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <ReceiptText
            className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'harian' ? 'text-bri-orange' : 'text-slate-400'}`}
          />
          <span className="sm:hidden truncate">Transaksi ({state.transactions.length})</span>
          <span className="hidden sm:inline truncate">
            Rincian Transaksi Hari Ini ({state.transactions.length})
          </span>
        </button>
      </div>

      {activeTab === 'labarugi' ? (
        <ProfitLossAnalytics />
      ) : (
        <div className="font-num">
          {/* SCREEN VIEW */}
          <div className="no-print space-y-4 sm:space-y-5">
            {/* Uniform Filter & Actions Card */}
            <div className="treasury-card rounded-2xl p-4 space-y-2.5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center">
              <div className="lg:col-span-5 grid grid-cols-2 gap-2">
                <select
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white text-slate-700"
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
                  className="w-full h-9 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white text-slate-700"
                >
                  <option value="all">Semua Kategori</option>
                  <option value="brilink">BRILink</option>
                  <option value="pulsa">Pulsa / Data / PPOB</option>
                  <option value="sampingan">Sampingan (Warung/Parfum/Lampu)</option>
                </select>
              </div>

              <div className="lg:col-span-4 relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nomor / keterangan..."
                  className="w-full h-9 pl-8.5 pr-3 rounded-xl border border-slate-300 text-xs bg-white text-slate-800 focus:outline-none focus:border-bri-blue focus:ring-2 focus:ring-bri-blue/15"
                />
              </div>

              <div className="lg:col-span-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-gradient-to-r from-bri-navy to-bri-dark hover:opacity-95 text-white text-xs font-bold transition-all cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 shrink-0" />
                  <span>Cetak</span>
                </button>
              </div>
            </div>
          </div>

          {/* Uniform 3-Column Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="treasury-card rounded-2xl p-4 flex flex-col justify-between">
              <p className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">
                Total Transaksi
              </p>
              <p className="text-xl font-extrabold text-slate-900 mt-1.5">
                {filtered.length} <span className="text-xs font-semibold text-slate-400">trx</span>
              </p>
            </div>
            <div className="treasury-card rounded-2xl p-4 flex flex-col justify-between">
              <p className="text-[10.5px] font-bold text-bri-blue uppercase tracking-wider">
                Total Perputaran Nominal
              </p>
              <p className="text-xl font-extrabold text-bri-blue mt-1.5">{formatRp(totalOmzet)}</p>
            </div>
            <div className="treasury-card rounded-2xl p-4 flex flex-col justify-between">
              <p className="text-[10.5px] font-bold text-emerald-700 uppercase tracking-wider">
                Total Profit Bersih
              </p>
              <p className="text-xl font-extrabold text-emerald-700 mt-1.5">
                {formatRp(totalProfit)}
              </p>
            </div>
          </div>

          {/* Table Card */}
          <div className="treasury-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="treasury-table font-num">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[9.5px] sm:text-[10px] font-bold">
                  <tr>
                    <th className="px-2.5 sm:px-3 py-2.5">Waktu</th>
                    <th className="px-2.5 sm:px-3 py-2.5">Cabang</th>
                    <th className="px-2.5 sm:px-3 py-2.5">Jenis</th>
                    <th className="px-2.5 sm:px-3 py-2.5">Nomor / Ket</th>
                    <th className="px-2.5 sm:px-3 py-2.5 text-right">Nominal</th>
                    <th className="px-2.5 sm:px-3 py-2.5 text-right">Profit Bersih</th>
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
                      const nom =
                        tx.kategori === 'brilink'
                          ? (tx.nominal ?? 0)
                          : tx.kategori === 'pulsa'
                            ? (tx.jual ?? 0)
                            : (tx.feeAgen ?? tx.nominal ?? 0);
                      const profit =
                        tx.kategori === 'brilink'
                          ? (tx.feeAgen ?? 0) - (tx.feeBrilink ?? 0)
                          : tx.kategori === 'pulsa'
                            ? (tx.jual ?? 0) - (tx.modal ?? 0)
                            : (tx.feeAgen ?? tx.nominal ?? 0);
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50">
                          <td className="px-2.5 sm:px-3 py-2.5 font-semibold">{tx.waktu}</td>
                          <td className="px-2.5 sm:px-3 py-2.5">
                            {getBranchName(state.branches, tx.branchId)}
                          </td>
                          <td className="px-2.5 sm:px-3 py-2.5 font-bold text-bri-blue">
                            {tx.jenis}
                          </td>
                          <td
                            title={`${tx.nomor} (${tx.keterangan || '-'})`}
                            className="px-2.5 sm:px-3 py-2.5 max-w-[180px] sm:max-w-[260px] truncate"
                          >
                            {tx.nomor}{' '}
                            <span className="text-slate-400">({tx.keterangan || '-'})</span>
                          </td>
                          <td className="px-2.5 sm:px-3 py-2.5 text-right font-bold">
                            {formatRp(nom)}
                          </td>
                          <td
                            className={`px-2.5 sm:px-3 py-2.5 text-right font-bold ${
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
          </div>

          {/* PRINT-ONLY VIEW (CLEAN A4 DAILY TRANSACTION TABLE REPORT) */}
          <div className="print-only space-y-5 text-slate-900">
            <div className="border-b-2 border-slate-900 pb-3 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-600">
                  BRILink-Treasury — Sistem Manajemen Kas Multi-Cabang
                </p>
                <h1 className="text-lg font-extrabold uppercase tracking-tight mt-0.5">
                  Laporan Rincian Transaksi Harian
                </h1>
                <p className="text-xs text-slate-700 mt-0.5">
                  Tanggal Operasional: <strong>{state.tanggalOperasional}</strong> • Cabang:{' '}
                  <strong>
                    {branchFilter === 'all'
                      ? 'Semua Cabang'
                      : getBranchName(state.branches, branchFilter)}
                  </strong>{' '}
                  • Kategori:{' '}
                  <strong>
                    {katFilter === 'all'
                      ? 'Semua'
                      : katFilter === 'brilink'
                        ? 'BRILink'
                        : 'Pulsa/PPOB'}
                  </strong>
                </p>
              </div>
              <div className="text-right text-[11px] text-slate-600 shrink-0">
                <p>Tanggal Cetak: {printedAt}</p>
                <p>Dicetak oleh: {currentUser?.name ?? 'Owner'}</p>
              </div>
            </div>

            <div className="print-avoid-break space-y-1.5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                I. Ringkasan Transaksi
              </h2>
              <table className="print-table">
                <thead>
                  <tr>
                    <th className="text-center">Total Transaksi</th>
                    <th className="text-right">Total Perputaran Nominal</th>
                    <th className="text-right">Total Profit Bersih</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="text-center font-bold">{filtered.length}</td>
                    <td className="text-right font-bold">{formatRp(totalOmzet)}</td>
                    <td className="text-right font-extrabold">{formatRp(totalProfit)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                II. Daftar Rincian Transaksi
              </h2>
              <table className="print-table">
                <thead>
                  <tr>
                    <th className="text-center w-8">No</th>
                    <th className="text-center w-14">Waktu</th>
                    <th className="text-left">Cabang</th>
                    <th className="text-left">Jenis</th>
                    <th className="text-left">Nomor Tujuan &amp; Keterangan</th>
                    <th className="text-right">Nominal</th>
                    <th className="text-right">Profit Bersih</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center text-slate-500 py-4">
                        Tidak ada transaksi sesuai filter.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((tx, idx) => {
                      const nom = tx.kategori === 'brilink' ? (tx.nominal ?? 0) : (tx.jual ?? 0);
                      const profit =
                        tx.kategori === 'brilink'
                          ? (tx.feeAgen ?? 0) - (tx.feeBrilink ?? 0)
                          : (tx.jual ?? 0) - (tx.modal ?? 0);
                      return (
                        <tr key={tx.id}>
                          <td className="text-center">{idx + 1}</td>
                          <td className="text-center">{tx.waktu}</td>
                          <td>{getBranchName(state.branches, tx.branchId)}</td>
                          <td className="font-semibold">{tx.jenis}</td>
                          <td>
                            <span className="font-semibold">{tx.nomor}</span>
                            {tx.keterangan ? ` — ${tx.keterangan}` : ''}
                          </td>
                          <td className="text-right">{formatRp(nom)}</td>
                          <td className="text-right font-bold">{formatRp(profit)}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {filtered.length > 0 && (
                  <tfoot>
                    <tr>
                      <td colSpan={5} className="text-left uppercase">
                        Total ({filtered.length} Transaksi)
                      </td>
                      <td className="text-right">{formatRp(totalOmzet)}</td>
                      <td className="text-right">{formatRp(totalProfit)}</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            <div className="print-avoid-break pt-6 flex justify-end">
              <div className="w-56 text-center text-xs">
                <p className="text-slate-600">Mengetahui,</p>
                <p className="font-bold text-slate-900">Owner BRILink-Treasury</p>
                <div className="h-16" />
                <div className="border-t border-slate-800 pt-1 font-bold text-slate-900">
                  {currentUser?.name ?? 'Owner'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
