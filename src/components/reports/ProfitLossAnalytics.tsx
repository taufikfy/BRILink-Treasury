import { useMemo, useState } from 'react';
import { CalendarDays, Download, Printer, TrendingDown, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { DailyBranchClosing, DailyClosing } from '../../types/database';
import { formatRp } from '../../utils/format';

type PeriodMode = 'monthly' | 'yearly';

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

interface BucketRow {
  key: string;
  label: string;
  shortLabel: string;
  omzet: number;
  profitBrilink: number;
  profitPulsa: number;
  totalProfit: number;
  txCount: number;
}

interface BranchRankRow {
  branchName: string;
  omzet: number;
  profitBrilink: number;
  profitPulsa: number;
  totalProfit: number;
  txCount: number;
}

export function ProfitLossAnalytics() {
  const { state, currentUser, accounting, showToast, closingsLoading } = useAuth();

  const currentYear = Number(state.tanggalOperasional.slice(0, 4)) || new Date().getFullYear();
  const currentMonth = Number(state.tanggalOperasional.slice(5, 7)) || new Date().getMonth() + 1;

  const [mode, setMode] = useState<PeriodMode>('monthly');
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [includeLiveToday, setIncludeLiveToday] = useState<boolean>(true);

  // Build synthetic closing snapshot for today's unclosed live transactions
  const liveTodayClosing = useMemo<DailyClosing | null>(() => {
    if (!includeLiveToday || state.transactions.length === 0) return null;

    let totalOmzet = 0;
    let profitBrilink = 0;
    let profitPulsa = 0;
    let profitSampingan = 0;

    const perBranch: Record<
      string,
      {
        omzet: number;
        profitBrilink: number;
        profitPulsa: number;
        profitSampingan: number;
        txCount: number;
      }
    > = {};

    state.transactions.forEach((tx) => {
      const nom =
        tx.kategori === 'brilink'
          ? (tx.nominal ?? 0)
          : tx.kategori === 'pulsa'
            ? (tx.jual ?? 0)
            : (tx.feeAgen ?? tx.nominal ?? 0);
      const pBri = tx.kategori === 'brilink' ? (tx.feeAgen ?? 0) - (tx.feeBrilink ?? 0) : 0;
      const pPulsa = tx.kategori === 'pulsa' ? (tx.jual ?? 0) - (tx.modal ?? 0) : 0;
      const pSamp = tx.kategori === 'sampingan' ? (tx.feeAgen ?? tx.nominal ?? 0) : 0;

      totalOmzet += nom;
      profitBrilink += pBri;
      profitPulsa += pPulsa;
      profitSampingan += pSamp;

      if (!perBranch[tx.branchId]) {
        perBranch[tx.branchId] = {
          omzet: 0,
          profitBrilink: 0,
          profitPulsa: 0,
          profitSampingan: 0,
          txCount: 0,
        };
      }
      perBranch[tx.branchId].omzet += nom;
      perBranch[tx.branchId].profitBrilink += pBri;
      perBranch[tx.branchId].profitPulsa += pPulsa;
      perBranch[tx.branchId].profitSampingan += pSamp;
      perBranch[tx.branchId].txCount += 1;
    });

    const branches: DailyBranchClosing[] = state.branches.map((b) => {
      const bt = perBranch[b.id] ?? {
        omzet: 0,
        profitBrilink: 0,
        profitPulsa: 0,
        profitSampingan: 0,
        txCount: 0,
      };
      return {
        id: `live-${b.id}`,
        closingId: 'live-today',
        closingDate: state.tanggalOperasional,
        branchId: b.id,
        branchName: b.name,
        cashAkhir: accounting.branches[b.id]?.cashAkhir ?? b.cashAwal,
        totalDigitalAkhir: accounting.branches[b.id]?.totalDigitalAkhir ?? 0,
        omzet: bt.omzet,
        profitBrilink: bt.profitBrilink,
        profitPulsa: bt.profitPulsa,
        profitSampingan: bt.profitSampingan,
        totalProfit: bt.profitBrilink + bt.profitPulsa + bt.profitSampingan,
        txCount: bt.txCount,
      };
    });

    return {
      id: 'live-today',
      closingDate: state.tanggalOperasional,
      saldoAkhirPusat: accounting.saldoPusat,
      totalDigitalAkhir: accounting.totalDigitalAll,
      totalCashCabang: accounting.totalCashAll + accounting.totalCashDiLuarAll,
      totalSaldoAkhir: accounting.totalSaldoAkhir,
      totalOmzet,
      profitBrilink,
      profitPulsa,
      profitSampingan,
      totalProfit: profitBrilink + profitPulsa + profitSampingan,
      txCount: state.transactions.length,
      branches,
    };
  }, [includeLiveToday, state, accounting]);

  const allClosings = useMemo(() => {
    const archived = state.closings ?? [];
    return liveTodayClosing ? [liveTodayClosing, ...archived] : archived;
  }, [state.closings, liveTodayClosing]);

  const availableYears = useMemo(() => {
    const years = new Set<number>([currentYear, currentYear - 1]);
    allClosings.forEach((c) => {
      const y = Number(c.closingDate.slice(0, 4));
      if (y >= 2020) years.add(y);
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [allClosings, currentYear]);

  const analysis = useMemo(() => {
    const targetPrefix =
      mode === 'monthly'
        ? `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`
        : `${selectedYear}-`;

    const prevMonthDate =
      selectedMonth === 1
        ? { y: selectedYear - 1, m: 12 }
        : { y: selectedYear, m: selectedMonth - 1 };

    const prevPrefix =
      mode === 'monthly'
        ? `${prevMonthDate.y}-${String(prevMonthDate.m).padStart(2, '0')}`
        : `${selectedYear - 1}-`;

    const periodClosings = allClosings.filter((c) => c.closingDate.startsWith(targetPrefix));
    const prevClosings = allClosings.filter((c) => c.closingDate.startsWith(prevPrefix));

    let totalOmzet = 0;
    let profitBrilink = 0;
    let profitPulsa = 0;
    let totalProfit = 0;
    let txCount = 0;

    periodClosings.forEach((c) => {
      totalOmzet += c.totalOmzet;
      profitBrilink += c.profitBrilink;
      profitPulsa += c.profitPulsa;
      totalProfit += c.totalProfit;
      txCount += c.txCount;
    });

    const prevProfit = prevClosings.reduce((acc, c) => acc + c.totalProfit, 0);
    const hasPrevData = prevClosings.length > 0;
    const growthPct =
      hasPrevData && prevProfit !== 0
        ? Math.round(((totalProfit - prevProfit) / Math.abs(prevProfit)) * 100)
        : null;

    // Build buckets (days of month OR 12 months of year)
    const buckets: BucketRow[] = [];
    if (mode === 'monthly') {
      const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
      const dayMap: Record<string, BucketRow> = {};
      for (let d = 1; d <= daysInMonth; d++) {
        const key = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        dayMap[key] = {
          key,
          label: `${d} ${MONTH_SHORT[selectedMonth - 1]} ${selectedYear}`,
          shortLabel: String(d),
          omzet: 0,
          profitBrilink: 0,
          profitPulsa: 0,
          totalProfit: 0,
          txCount: 0,
        };
      }
      periodClosings.forEach((c) => {
        const b = dayMap[c.closingDate];
        if (b) {
          b.omzet += c.totalOmzet;
          b.profitBrilink += c.profitBrilink;
          b.profitPulsa += c.profitPulsa;
          b.totalProfit += c.totalProfit;
          b.txCount += c.txCount;
        }
      });
      buckets.push(...Object.values(dayMap));
    } else {
      for (let m = 1; m <= 12; m++) {
        const key = `${selectedYear}-${String(m).padStart(2, '0')}`;
        const row: BucketRow = {
          key,
          label: `${MONTH_NAMES[m - 1]} ${selectedYear}`,
          shortLabel: MONTH_SHORT[m - 1],
          omzet: 0,
          profitBrilink: 0,
          profitPulsa: 0,
          totalProfit: 0,
          txCount: 0,
        };
        periodClosings.forEach((c) => {
          if (c.closingDate.startsWith(key)) {
            row.omzet += c.totalOmzet;
            row.profitBrilink += c.profitBrilink;
            row.profitPulsa += c.profitPulsa;
            row.totalProfit += c.totalProfit;
            row.txCount += c.txCount;
          }
        });
        buckets.push(row);
      }
    }

    const activeBuckets = buckets.filter((b) => b.txCount > 0 || b.totalProfit !== 0);
    const avgProfit = activeBuckets.length > 0 ? totalProfit / activeBuckets.length : 0;
    const peakBucket = activeBuckets.reduce<BucketRow | null>(
      (best, cur) => (!best || cur.totalProfit > best.totalProfit ? cur : best),
      null
    );

    // Branch ranking
    const branchMap = new Map<string, BranchRankRow>();
    periodClosings.forEach((c) => {
      c.branches.forEach((bc) => {
        const key = bc.branchName;
        const existing = branchMap.get(key) ?? {
          branchName: bc.branchName,
          omzet: 0,
          profitBrilink: 0,
          profitPulsa: 0,
          totalProfit: 0,
          txCount: 0,
        };
        existing.omzet += bc.omzet;
        existing.profitBrilink += bc.profitBrilink;
        existing.profitPulsa += bc.profitPulsa;
        existing.totalProfit += bc.totalProfit;
        existing.txCount += bc.txCount;
        branchMap.set(key, existing);
      });
    });

    const branchRanking = Array.from(branchMap.values()).sort(
      (a, b) => b.totalProfit - a.totalProfit
    );

    const maxAbsProfit = Math.max(
      1,
      ...buckets.map((b) => Math.abs(b.totalProfit))
    );

    return {
      totalOmzet,
      profitBrilink,
      profitPulsa,
      totalProfit,
      txCount,
      prevProfit,
      hasPrevData,
      growthPct,
      buckets,
      activeBuckets,
      avgProfit,
      peakBucket,
      branchRanking,
      maxAbsProfit,
      archivedCount: periodClosings.filter((c) => c.id !== 'live-today').length,
    };
  }, [allClosings, mode, selectedYear, selectedMonth]);

  const periodTitle =
    mode === 'monthly'
      ? `${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}`
      : `Tahun ${selectedYear}`;

  const positiveTotal = Math.max(0, analysis.profitBrilink) + Math.max(0, analysis.profitPulsa);
  const brilinkSharePct =
    positiveTotal > 0 ? Math.round((Math.max(0, analysis.profitBrilink) / positiveTotal) * 100) : 50;

  const handleExportCSV = () => {
    const headers = [
      'Periode',
      'Total Omzet',
      'Profit BRILink',
      'Profit Pulsa/PPOB',
      'Laba/Rugi Bersih',
      'Jumlah Transaksi',
    ];
    const rows = analysis.activeBuckets.map((b) =>
      [
        `"${b.label}"`,
        b.omzet,
        b.profitBrilink,
        b.profitPulsa,
        b.totalProfit,
        b.txCount,
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laba-Rugi-BRILink-Treasury-${mode === 'monthly' ? `${selectedYear}-${String(selectedMonth).padStart(2, '0')}` : selectedYear}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Laporan Laba/Rugi CSV berhasil diunduh!', 'success');
  };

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

  return (
    <div className="font-num">
      {/* ============================================================ */}
      {/* SCREEN VIEW (INTERACTIVE CARDS + CHART + TABLES)             */}
      {/* ============================================================ */}
      <div className="no-print space-y-4 sm:space-y-5">
        {closingsLoading && (
          <div className="treasury-card rounded-2xl px-4 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-bri-blue bg-bri-light/60 border-blue-200">
            <span className="w-2 h-2 rounded-full bg-bri-blue animate-pulse" />
            <span>Menyinkronkan arsip tutup buku multi-cabang...</span>
          </div>
        )}

      {/* Uniform Structured Controls Bar */}
      <div className="treasury-card rounded-2xl p-4 space-y-2.5 no-print">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center">
          {/* Mode Toggle */}
          <div className="lg:col-span-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 h-9">
            <button
              type="button"
              onClick={() => setMode('monthly')}
              className={`rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mode === 'monthly'
                  ? 'bg-gradient-to-r from-bri-navy to-bri-dark text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bulanan
            </button>
            <button
              type="button"
              onClick={() => setMode('yearly')}
              className={`rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mode === 'yearly'
                  ? 'bg-gradient-to-r from-bri-navy to-bri-dark text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tahunan
            </button>
          </div>

          {/* Period Selectors */}
          <div className={`lg:col-span-3 grid gap-2 ${mode === 'monthly' ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {mode === 'monthly' && (
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white text-slate-700"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx + 1}>
                    {name}
                  </option>
                ))}
              </select>
            )}

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-full h-9 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white text-slate-700"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Live Today Checkbox */}
          <label className="lg:col-span-3 h-9 inline-flex items-center gap-2 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeLiveToday}
              onChange={(e) => setIncludeLiveToday(e.target.checked)}
              className="rounded accent-bri-blue shrink-0"
            />
            <span className="truncate">Sertakan transaksi hari ini</span>
          </label>

          {/* Uniform Export & Print Buttons */}
          <div className="lg:col-span-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={analysis.activeBuckets.length === 0}
              onClick={handleExportCSV}
              className="h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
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

      {/* Uniform Height & Style KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
        <div className="treasury-card rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 truncate">
              Laba / Rugi ({periodTitle})
            </p>
            {analysis.totalProfit >= 0 ? (
              <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-600 shrink-0" />
            )}
          </div>
          <p
            className={`text-xl font-extrabold leading-tight ${
              analysis.totalProfit >= 0 ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {formatRp(analysis.totalProfit)}
          </p>
          <p className="text-[10.5px] text-slate-500 truncate">
            {analysis.growthPct !== null
              ? `${analysis.growthPct >= 0 ? '+' : ''}${analysis.growthPct}% vs periode lalu`
              : `${analysis.archivedCount} arsip tutup buku`}
          </p>
        </div>

        <div className="treasury-card rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-bri-blue truncate">
              Total Omzet
            </p>
            <span className="w-2 h-2 rounded-full bg-bri-blue shrink-0" />
          </div>
          <p className="text-xl font-extrabold text-bri-blue leading-tight">
            {formatRp(analysis.totalOmzet)}
          </p>
          <p className="text-[10.5px] text-slate-500 truncate">
            {analysis.txCount.toLocaleString('id-ID')} transaksi terekam
          </p>
        </div>

        <div className="treasury-card rounded-2xl p-4 flex flex-col justify-between gap-2">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
            Komposisi Profit
          </p>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-bri-blue font-bold">BRILink</span>
              <span className="font-extrabold text-slate-800">
                {formatRp(analysis.profitBrilink)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-bri-orange font-bold">Pulsa/PPOB</span>
              <span className="font-extrabold text-slate-800">
                {formatRp(analysis.profitPulsa)}
              </span>
            </div>
          </div>
          <div className="w-full h-1.5 rounded-full bg-orange-200 overflow-hidden">
            <div
              className="h-full bg-bri-blue transition-all duration-300"
              style={{ width: `${brilinkSharePct}%` }}
            />
          </div>
        </div>

        <div className="treasury-card rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 truncate">
              Rata-rata / {mode === 'monthly' ? 'Hari' : 'Bulan'}
            </p>
            <CalendarDays className="w-4 h-4 text-slate-400 shrink-0" />
          </div>
          <p className="text-xl font-extrabold text-slate-900 leading-tight">
            {formatRp(analysis.avgProfit)}
          </p>
          <p className="text-[10.5px] text-slate-500 truncate">
            {analysis.peakBucket
              ? `Puncak: ${analysis.peakBucket.label} (${formatRp(analysis.peakBucket.totalProfit)})`
              : 'Belum ada data tutup buku'}
          </p>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-sm text-slate-800">
              Grafik Laba / Rugi — {periodTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {mode === 'monthly'
                ? 'Pergerakan laba bersih per tanggal dalam bulan terpilih'
                : 'Perbandingan laba bersih bulan Januari hingga Desember'}
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-bri-blue" /> Laba
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-red-500" /> Rugi
            </span>
          </div>
        </div>

        {analysis.activeBuckets.length === 0 ? (
          <div className="py-10 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 space-y-1">
            <p className="text-xs font-bold text-slate-600">
              Belum ada data Laba/Rugi pada periode {periodTitle}.
            </p>
            <p className="text-[11px] text-slate-400">
              Jalankan <strong>Tutup Buku Harian</strong> di akhir hari untuk mengarsipkan histori
              otomatis, atau aktifkan opsi &ldquo;Sertakan transaksi hari ini&rdquo;.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div
              className={`flex items-end gap-1.5 h-48 pt-6 ${
                mode === 'monthly' ? 'min-w-[640px]' : 'min-w-[480px]'
              }`}
            >
              {analysis.buckets.map((b) => {
                const heightPct =
                  b.totalProfit === 0
                    ? 2
                    : Math.max(8, Math.round((Math.abs(b.totalProfit) / analysis.maxAbsProfit) * 100));
                const isLoss = b.totalProfit < 0;
                const isEmpty = b.txCount === 0 && b.totalProfit === 0;

                return (
                  <div
                    key={b.key}
                    className="flex-1 flex flex-col items-center justify-end h-full group relative"
                  >
                    {!isEmpty && (
                      <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity absolute -top-1 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap px-2 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-bold shadow-lg">
                        {b.label}: {formatRp(b.totalProfit)} ({b.txCount} trx)
                      </div>
                    )}
                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-[34px] rounded-t-lg transition-all ${
                          isEmpty
                            ? 'bg-slate-100'
                            : isLoss
                              ? 'bg-red-500 group-hover:bg-red-600'
                              : 'bg-bri-blue group-hover:bg-bri-orange'
                        }`}
                      />
                    </div>
                    <span className="mt-1.5 text-[10px] font-semibold text-slate-500">
                      {b.shortLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Grid: Branch Ranking + Period Breakdown Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Peringkat Cabang */}
        <div className="treasury-card rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-800">
              Peringkat Laba / Rugi Per Cabang ({periodTitle})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="treasury-table font-num">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[9.5px] sm:text-[10px] font-bold">
                <tr>
                  <th className="px-2.5 sm:px-3 py-2.5">Cabang</th>
                  <th className="px-2.5 sm:px-3 py-2.5 text-right">Omzet</th>
                  <th className="px-2.5 sm:px-3 py-2.5 text-right">Profit</th>
                  <th className="px-2.5 sm:px-3 py-2.5 text-right">Porsi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analysis.branchRanking.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                      Belum ada data cabang untuk periode ini.
                    </td>
                  </tr>
                ) : (
                  analysis.branchRanking.map((br, idx) => {
                    const share =
                      analysis.totalProfit > 0
                        ? Math.round((br.totalProfit / analysis.totalProfit) * 100)
                        : 0;
                    return (
                      <tr key={br.branchName} className="hover:bg-slate-50">
                        <td className="px-2.5 sm:px-3 py-2.5">
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-bri-light text-bri-blue text-[10px] font-extrabold mr-1.5">
                            {idx + 1}
                          </span>
                          <span className="font-bold text-slate-800">{br.branchName}</span>
                          <p className="text-[10px] text-slate-400 ml-6.5">{br.txCount} trx</p>
                        </td>
                        <td className="px-2.5 sm:px-3 py-2.5 text-right text-slate-600">
                          {formatRp(br.omzet)}
                        </td>
                        <td
                          className={`px-2.5 sm:px-3 py-2.5 text-right font-extrabold ${
                            br.totalProfit >= 0 ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {formatRp(br.totalProfit)}
                        </td>
                        <td className="px-2.5 sm:px-3 py-2.5 text-right font-bold text-bri-blue">
                          {share}%
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tabel Rincian Periode */}
        <div className="treasury-card rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-800">
              Rincian {mode === 'monthly' ? 'Harian' : 'Bulanan'} ({periodTitle})
            </h3>
          </div>
          <div className="overflow-x-auto max-h-80">
            <table className="treasury-table font-num">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[9.5px] sm:text-[10px] font-bold sticky top-0">
                <tr>
                  <th className="px-2.5 sm:px-3 py-2.5">{mode === 'monthly' ? 'Tanggal' : 'Bulan'}</th>
                  <th className="px-2.5 sm:px-3 py-2.5 text-right">BRILink</th>
                  <th className="px-2.5 sm:px-3 py-2.5 text-right">Pulsa</th>
                  <th className="px-2.5 sm:px-3 py-2.5 text-right">Total Laba</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analysis.activeBuckets.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                      Belum ada rincian transaksi pada periode ini.
                    </td>
                  </tr>
                ) : (
                  [...analysis.activeBuckets].reverse().map((b) => (
                    <tr key={b.key} className="hover:bg-slate-50">
                      <td className="px-2.5 sm:px-3 py-2.5 font-semibold text-slate-800">
                        {b.label}
                        <span className="block text-[10px] text-slate-400">{b.txCount} trx</span>
                      </td>
                      <td className="px-2.5 sm:px-3 py-2.5 text-right text-bri-blue font-semibold">
                        {formatRp(b.profitBrilink)}
                      </td>
                      <td className="px-2.5 sm:px-3 py-2.5 text-right text-bri-orange font-semibold">
                        {formatRp(b.profitPulsa)}
                      </td>
                      <td
                        className={`px-2.5 sm:px-3 py-2.5 text-right font-extrabold ${
                          b.totalProfit >= 0 ? 'text-emerald-600' : 'text-red-600'
                        }`}
                      >
                        {formatRp(b.totalProfit)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      </div>

      {/* ============================================================ */}
      {/* PRINT-ONLY VIEW (CLEAN A4 ACCOUNTING TABLE REPORT)           */}
      {/* ============================================================ */}
      <div className="print-only space-y-5 text-slate-900">
        {/* Kop Laporan */}
        <div className="border-b-2 border-slate-900 pb-3 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-600">
              BRILink-Treasury — Sistem Manajemen Kas Multi-Cabang
            </p>
            <h1 className="text-lg font-extrabold uppercase tracking-tight mt-0.5">
              Laporan Laba / Rugi {mode === 'monthly' ? 'Bulanan' : 'Tahunan'}
            </h1>
            <p className="text-xs text-slate-700 mt-0.5">
              Periode: <strong>{periodTitle}</strong> • Cakupan:{' '}
              {includeLiveToday
                ? 'Arsip Tutup Buku + Transaksi Berjalan Hari Ini'
                : 'Arsip Tutup Buku Saja'}
            </p>
          </div>
          <div className="text-right text-[11px] text-slate-600 shrink-0">
            <p>Tanggal Cetak: {printedAt}</p>
            <p>Dicetak oleh: {currentUser?.name ?? 'Owner'}</p>
          </div>
        </div>

        {/* I. Ringkasan Eksekutif */}
        <div className="print-avoid-break space-y-1.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
            I. Ringkasan Kinerja Keuangan ({periodTitle})
          </h2>
          <table className="print-table">
            <thead>
              <tr>
                <th className="text-center">Jml Transaksi</th>
                <th className="text-right">Total Omzet</th>
                <th className="text-right">Profit BRILink</th>
                <th className="text-right">Profit Pulsa/PPOB</th>
                <th className="text-right">Laba / Rugi Bersih</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="text-center font-bold">{analysis.txCount.toLocaleString('id-ID')}</td>
                <td className="text-right font-bold">{formatRp(analysis.totalOmzet)}</td>
                <td className="text-right font-semibold">{formatRp(analysis.profitBrilink)}</td>
                <td className="text-right font-semibold">{formatRp(analysis.profitPulsa)}</td>
                <td className="text-right font-extrabold">{formatRp(analysis.totalProfit)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* II. Rekap Per Cabang */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
            II. Rekapitulasi Laba / Rugi Per Cabang
          </h2>
          <table className="print-table">
            <thead>
              <tr>
                <th className="text-center w-8">No</th>
                <th className="text-left">Nama Cabang</th>
                <th className="text-center">Trx</th>
                <th className="text-right">Omzet</th>
                <th className="text-right">Profit BRILink</th>
                <th className="text-right">Profit Pulsa</th>
                <th className="text-right">Total Laba/Rugi</th>
                <th className="text-right">Porsi</th>
              </tr>
            </thead>
            <tbody>
              {analysis.branchRanking.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center text-slate-500 py-4">
                    Belum ada data cabang untuk periode ini.
                  </td>
                </tr>
              ) : (
                analysis.branchRanking.map((br, idx) => {
                  const share =
                    analysis.totalProfit > 0
                      ? Math.round((br.totalProfit / analysis.totalProfit) * 100)
                      : 0;
                  return (
                    <tr key={br.branchName}>
                      <td className="text-center">{idx + 1}</td>
                      <td className="font-semibold">{br.branchName}</td>
                      <td className="text-center">{br.txCount}</td>
                      <td className="text-right">{formatRp(br.omzet)}</td>
                      <td className="text-right">{formatRp(br.profitBrilink)}</td>
                      <td className="text-right">{formatRp(br.profitPulsa)}</td>
                      <td className="text-right font-bold">{formatRp(br.totalProfit)}</td>
                      <td className="text-right">{share}%</td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {analysis.branchRanking.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={2} className="text-left uppercase">
                    Total Semua Cabang
                  </td>
                  <td className="text-center">{analysis.txCount}</td>
                  <td className="text-right">{formatRp(analysis.totalOmzet)}</td>
                  <td className="text-right">{formatRp(analysis.profitBrilink)}</td>
                  <td className="text-right">{formatRp(analysis.profitPulsa)}</td>
                  <td className="text-right">{formatRp(analysis.totalProfit)}</td>
                  <td className="text-right">100%</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* III. Rincian Harian / Bulanan */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
            III. Rincian Laba / Rugi {mode === 'monthly' ? 'Harian' : 'Bulanan'} ({periodTitle})
          </h2>
          <table className="print-table">
            <thead>
              <tr>
                <th className="text-center w-8">No</th>
                <th className="text-left">{mode === 'monthly' ? 'Tanggal' : 'Bulan'}</th>
                <th className="text-center">Trx</th>
                <th className="text-right">Omzet</th>
                <th className="text-right">Profit BRILink</th>
                <th className="text-right">Profit Pulsa</th>
                <th className="text-right">Total Laba/Rugi</th>
              </tr>
            </thead>
            <tbody>
              {analysis.activeBuckets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-slate-500 py-4">
                    Belum ada rincian transaksi untuk periode ini.
                  </td>
                </tr>
              ) : (
                analysis.activeBuckets.map((b, idx) => (
                  <tr key={b.key}>
                    <td className="text-center">{idx + 1}</td>
                    <td className="font-semibold">{b.label}</td>
                    <td className="text-center">{b.txCount}</td>
                    <td className="text-right">{formatRp(b.omzet)}</td>
                    <td className="text-right">{formatRp(b.profitBrilink)}</td>
                    <td className="text-right">{formatRp(b.profitPulsa)}</td>
                    <td className="text-right font-bold">{formatRp(b.totalProfit)}</td>
                  </tr>
                ))
              )}
            </tbody>
            {analysis.activeBuckets.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={2} className="text-left uppercase">
                    Total Periode ({periodTitle})
                  </td>
                  <td className="text-center">{analysis.txCount}</td>
                  <td className="text-right">{formatRp(analysis.totalOmzet)}</td>
                  <td className="text-right">{formatRp(analysis.profitBrilink)}</td>
                  <td className="text-right">{formatRp(analysis.profitPulsa)}</td>
                  <td className="text-right">{formatRp(analysis.totalProfit)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Pengesahan / Tanda Tangan */}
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
  );
}
