import { Banknote, Building2, Equal, Plus, TrendingDown, TrendingUp, Vault } from 'lucide-react';
import type { TreasuryMode } from '../../types/database';
import { formatRp } from '../../utils/format';

interface FormulaCardProps {
  treasuryMode: TreasuryMode;
  saldoDigital: number;
  totalCashAll: number;
  totalCashDiLuarAll?: number;
  totalSaldoAkhir: number;
  totalProfitAll: number;
  totalProfitSampingan?: number;
}

export function FormulaCard({
  treasuryMode,
  saldoDigital,
  totalCashAll,
  totalCashDiLuarAll = 0,
  totalSaldoAkhir,
  totalProfitAll,
  totalProfitSampingan = 0,
}: FormulaCardProps) {
  const combinedCash = totalCashAll + totalCashDiLuarAll;
  const denom = Math.max(1, Math.max(0, saldoDigital) + Math.max(0, combinedCash));
  const digitalShare = Math.min(
    100,
    Math.max(0, Math.round((Math.max(0, saldoDigital) / denom) * 100))
  );
  const cashShare = 100 - digitalShare;
  const isPerBranch = treasuryMode === 'per_branch';

  return (
    <div className="treasury-card rounded-3xl overflow-hidden">
      {/* Executive Ribbon Header */}
      <div className="bg-gradient-to-r from-bri-navy via-[#003163] to-bri-blue px-5 sm:px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200/80">
              {isPerBranch ? 'Neraca Multi-Dompet Per Loket' : 'Neraca Likuiditas Terpusat'}
            </p>
            <span className="px-2 py-0.5 rounded-full bg-white/15 border border-white/20 text-[9.5px] font-bold text-blue-100">
              {isPerBranch ? 'Mode Terpisah' : 'Mode 1 Rekening Sharing'}
            </span>
          </div>
          <h2 className="text-sm sm:text-base font-extrabold tracking-tight mt-0.5">
            {isPerBranch
              ? 'Saldo Digital Loket + Uang CASH = Total Aset Operasional'
              : 'Rekening Pusat + Uang CASH Cabang = Total Saldo Akhir'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold font-num border ${
              totalProfitAll >= 0
                ? 'bg-emerald-500/20 border-emerald-300/30 text-emerald-200'
                : 'bg-red-500/20 border-red-300/30 text-red-200'
            }`}
          >
            {totalProfitAll >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            Profit Hari Ini: {formatRp(totalProfitAll)}
          </span>
          {totalProfitSampingan > 0 && (
            <span className="px-2.5 py-1 rounded-xl bg-bri-orange/25 border border-bri-orange/40 text-orange-100 text-[10.5px] font-bold font-num">
              Sampingan: {formatRp(totalProfitSampingan)}
            </span>
          )}
        </div>
      </div>

      {/* Sculpted Metric Formula Grid */}
      <div className="p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1.15fr] gap-3 items-center">
          {/* Saldo Digital / Rekening Pusat */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F8FD] border border-blue-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-bri-blue">
                {isPerBranch ? 'Total Saldo Digital' : 'Rekening Pusat'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-bri-blue/10 text-bri-blue flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 font-num tracking-tight">
              {formatRp(saldoDigital)}
            </p>
            <p className="text-[11px] text-slate-500 font-medium">
              {isPerBranch
                ? `EDC, BRImo, DANA, SeaBank, PPOB • ${digitalShare}%`
                : `1 Rekening Sharing • ${digitalShare}% dari total aset`}
            </p>
          </div>

          <div className="hidden lg:flex w-8 h-8 rounded-full bg-slate-100 border border-slate-200 text-slate-500 items-center justify-center mx-auto">
            <Plus className="w-4 h-4" />
          </div>

          {/* Total Cash */}
          <div className="p-4 sm:p-5 rounded-2xl bg-orange-50/70 border border-orange-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-bri-orange">
                Total Uang CASH
              </span>
              <div className="w-8 h-8 rounded-xl bg-bri-orange/15 text-bri-orange flex items-center justify-center">
                <Banknote className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 font-num tracking-tight">
              {formatRp(combinedCash)}
            </p>
            <p className="text-[11px] text-slate-500 font-medium font-num">
              {totalCashDiLuarAll > 0
                ? `Laci ${formatRp(totalCashAll)} • Di Luar ${formatRp(totalCashDiLuarAll)}`
                : `Gabungan Laci Loket • ${cashShare}% dari total aset`}
            </p>
          </div>

          <div className="hidden lg:flex w-8 h-8 rounded-full bg-slate-100 border border-slate-200 text-slate-500 items-center justify-center mx-auto">
            <Equal className="w-4 h-4" />
          </div>

          {/* Total Saldo Akhir */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-bri-navy via-bri-dark to-bri-blue text-white shadow-lg shadow-bri-navy/20 ring-1 ring-white/15 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                Total Saldo Akhir
              </span>
              <div className="w-8 h-8 rounded-xl bg-bri-orange text-white flex items-center justify-center shadow-xs">
                <Vault className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-[26px] font-extrabold text-white font-num tracking-tight">
              {formatRp(totalSaldoAkhir)}
            </p>
            <p className="text-[11px] text-blue-200/90 font-medium">
              Total Aset Operasional Aktif
            </p>
          </div>
        </div>

        {/* Liquidity Allocation Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[10.5px] sm:text-[11px] font-semibold text-slate-500">
            <span className="truncate">
              <span className="sm:hidden">Digital ({digitalShare}%)</span>
              <span className="hidden sm:inline">
                Alokasi Digital ({isPerBranch ? 'Dompet Loket' : 'Rekening Pusat'} {digitalShare}%)
              </span>
            </span>
            <span className="truncate text-right">
              <span className="sm:hidden">Cash ({cashShare}%)</span>
              <span className="hidden sm:inline">
                Alokasi Fisik (Cash &amp; Di Luar {cashShare}%)
              </span>
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-orange-200 overflow-hidden flex">
            <div
              className="h-full bg-gradient-to-r from-bri-navy to-bri-blue transition-all duration-500"
              style={{ width: `${digitalShare}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
