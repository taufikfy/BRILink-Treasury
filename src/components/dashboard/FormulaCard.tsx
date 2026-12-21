import { Banknote, Building2, Equal, Plus, TrendingDown, TrendingUp, Vault } from 'lucide-react';
import { formatRp } from '../../utils/format';

interface FormulaCardProps {
  saldoPusat: number;
  totalCashAll: number;
  totalSaldoAkhir: number;
  totalProfitAll: number;
}

export function FormulaCard({
  saldoPusat,
  totalCashAll,
  totalSaldoAkhir,
  totalProfitAll,
}: FormulaCardProps) {
  const denom = Math.max(1, Math.max(0, saldoPusat) + Math.max(0, totalCashAll));
  const pusatShare = Math.min(100, Math.max(0, Math.round((Math.max(0, saldoPusat) / denom) * 100)));
  const cashShare = 100 - pusatShare;

  return (
    <div className="treasury-card rounded-3xl overflow-hidden">
      {/* Executive Ribbon Header */}
      <div className="bg-gradient-to-r from-bri-navy via-[#003163] to-bri-blue px-5 sm:px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200/80">
            Neraca Likuiditas Terpusat
          </p>
          <h2 className="text-sm sm:text-base font-extrabold tracking-tight mt-0.5">
            Rekening Pusat + Uang CASH Cabang = Total Saldo Akhir
          </h2>
        </div>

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
      </div>

      {/* Sculpted Metric Formula Grid */}
      <div className="p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1.15fr] gap-3 items-center">
          {/* Saldo Rekening Pusat */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F8FD] border border-blue-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-bri-blue">
                Rekening Pusat
              </span>
              <div className="w-8 h-8 rounded-xl bg-bri-blue/10 text-bri-blue flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 font-num tracking-tight">
              {formatRp(saldoPusat)}
            </p>
            <p className="text-[11px] text-slate-500 font-medium">
              1 Rekening Sharing • {pusatShare}% dari total aset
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
              {formatRp(totalCashAll)}
            </p>
            <p className="text-[11px] text-slate-500 font-medium">
              Gabungan Laci Cabang • {cashShare}% dari total aset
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
              <span className="sm:hidden">Digital Pusat ({pusatShare}%)</span>
              <span className="hidden sm:inline">Alokasi Digital (Rekening Pusat {pusatShare}%)</span>
            </span>
            <span className="truncate text-right">
              <span className="sm:hidden">Cash Cabang ({cashShare}%)</span>
              <span className="hidden sm:inline">Alokasi Fisik (Cash Cabang {cashShare}%)</span>
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-orange-200 overflow-hidden flex">
            <div
              className="h-full bg-gradient-to-r from-bri-navy to-bri-blue transition-all duration-500"
              style={{ width: `${pusatShare}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
