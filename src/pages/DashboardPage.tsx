import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BranchTable } from '../components/dashboard/BranchTable';
import { CashDrawerCounter } from '../components/dashboard/CashDrawerCounter';
import { FormulaCard } from '../components/dashboard/FormulaCard';
import { useAuth } from '../context/AuthContext';
import { formatRp } from '../utils/format';

export function DashboardPage() {
  const { isOwner, currentUser, accounting, anomalies } = useAuth();
  const [branchFilter, setBranchFilter] = useState('all');
  const navigate = useNavigate();

  if (isOwner) {
    const branchList = Object.values(accounting.branches);
    const lowCashBranches = branchList.filter((b) => b.cashAkhir < 3000000);
    const overCashBranches = branchList.filter((b) => b.cashAkhir > 15000000);

    const alertParts: string[] = [];
    if (anomalies.length > 0) alertParts.push(`${anomalies.length} transaksi Red Flag perlu dicek`);
    if (lowCashBranches.length > 0) {
      alertParts.push(`${lowCashBranches.map((b) => b.name).join(', ')} butuh Drop Cash`);
    }
    if (overCashBranches.length > 0) {
      alertParts.push(
        `${overCashBranches.map((b) => b.name).join(', ')} Over Cash (segera setor)`
      );
    }

    return (
      <section className="space-y-6">
        {alertParts.length > 0 && (
          <div className="bg-gradient-to-r from-[#0A192F] via-[#0D2B4D] to-[#132E52] rounded-2xl p-4 sm:p-5 text-white shadow-lg border border-[#D4AF37]/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 no-print">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-bri-orange/20 border border-bri-orange/40 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-bri-orange" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold text-bri-orange uppercase tracking-widest">
                  Peringatan AI Command Center
                </p>
                <p className="text-xs sm:text-[13px] text-slate-200 mt-0.5 leading-relaxed font-medium">
                  {alertParts.join(' • ')}.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/ai-center')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-bri-orange hover:bg-bri-orangeHover text-white text-xs font-bold shrink-0 shadow-md transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Buka AI Command Center</span>
            </button>
          </div>
        )}

        <FormulaCard
          treasuryMode={accounting.treasuryMode}
          saldoDigital={
            accounting.treasuryMode === 'per_branch'
              ? accounting.totalDigitalAll
              : accounting.saldoPusat
          }
          totalCashAll={accounting.totalCashAll}
          totalCashDiLuarAll={accounting.totalCashDiLuarAll}
          totalSaldoAkhir={accounting.totalSaldoAkhir}
          totalProfitAll={accounting.totalProfitAll}
          totalProfitSampingan={accounting.totalProfitSampingan}
        />

        <BranchTable
          branches={branchList}
          treasuryMode={accounting.treasuryMode}
          selectedBranch={branchFilter}
          onSelectBranch={setBranchFilter}
        />

        <CashDrawerCounter branches={branchList} />
      </section>
    );
  }

  const branch = currentUser?.branchId ? accounting.branches[currentUser.branchId] : undefined;
  const isPerBranch = accounting.treasuryMode === 'per_branch';
  const net = branch ? branch.cashAkhir - branch.cashAwal : 0;
  const pusatSafe = (isPerBranch ? (branch?.totalDigitalAkhir ?? 0) : accounting.saldoPusat) > 3000000;

  return (
    <section className="space-y-5 sm:space-y-6">
      <div className="relative overflow-hidden bg-gradient-to-br from-bri-navy via-bri-dark to-bri-blue rounded-3xl p-5 sm:p-7 text-white shadow-xl border border-white/10">
        <div className="absolute inset-0 treasury-grid-bg opacity-40 pointer-events-none" />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D4AF37]/90">
                Posisi Kas &amp; Dompet Operasional
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5 tracking-tight">
                {branch?.name ?? '-'}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold font-num">
              {branch?.txCount ?? 0} Transaksi Hari Ini
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mt-5 font-num">
            <div className="p-4 rounded-2xl bg-white/[0.08] border border-white/15 backdrop-blur-xs">
              <p className="text-[11px] text-slate-300 font-semibold">
                {isPerBranch ? 'Total Saldo Digital' : 'Cash Awal Hari Ini'}
              </p>
              <p className="text-lg sm:text-xl font-bold font-money mt-1">
                {formatRp(isPerBranch ? (branch?.totalDigitalAkhir ?? 0) : (branch?.cashAwal ?? 0))}
              </p>
              {isPerBranch && (
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {branch?.wallets.length ?? 0} dompet aktif
                </p>
              )}
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.08] border border-white/15 backdrop-blur-xs">
              <p className="text-[11px] text-slate-300 font-semibold">
                {isPerBranch ? 'Total Aset Loket' : 'Net Perubahan Cash'}
              </p>
              <p className="text-lg sm:text-xl font-bold font-money mt-1">
                {isPerBranch
                  ? formatRp(branch?.totalAsetCabang ?? 0)
                  : `${net >= 0 ? '+' : ''}${formatRp(net)}`}
              </p>
              {isPerBranch && (branch?.cashDiLuarAkhir ?? 0) > 0 && (
                <p className="text-[10px] text-[#F2D87C] mt-0.5">
                  Termasuk di luar: {formatRp(branch?.cashDiLuarAkhir ?? 0)}
                </p>
              )}
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-[#B5891C] via-[#C59B27] to-[#D4AF37] text-white shadow-lg shadow-black/30">
              <p className="text-[11px] text-amber-50/95 font-bold uppercase tracking-wider">
                Uang CASH Akhir (Laci)
              </p>
              <p className="text-xl sm:text-[22px] font-bold font-money mt-1">
                {formatRp(branch?.cashAkhir ?? 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Wallet Balances Grid for Branch Admin */}
      {branch && branch.wallets.length > 0 && (
        <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-3.5 font-num">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-[13px] sm:text-sm text-slate-900 leading-tight truncate">
                  Saldo Dompet Digital Loket
                </h3>
                <p className="text-[11px] text-slate-500 leading-tight truncate mt-0.5">
                  Sinkron otomatis dari setiap transaksi
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {branch.wallets.map((w) => (
              <div
                key={w.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1"
              >
                <p className="text-[11px] font-bold text-slate-500 truncate">{w.name}</p>
                <p className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                  {formatRp(w.saldoAkhir)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 font-num">
        <div className="treasury-card p-4 sm:p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Cash Masuk
            </p>
            <p className="text-xl font-extrabold text-emerald-600 mt-1">
              +{formatRp(branch?.cashMasuk ?? 0)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>

        <div className="treasury-card p-4 sm:p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Cash Keluar
            </p>
            <p className="text-xl font-extrabold text-red-600 mt-1">
              -{formatRp(branch?.cashKeluar ?? 0)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        <div className="treasury-card p-4 sm:p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isPerBranch ? 'Profit Loket Hari Ini' : 'Status Rekening Pusat'}
            </p>
            <p
              className={`text-lg font-extrabold mt-1 ${
                isPerBranch
                  ? 'text-bri-blue'
                  : pusatSafe
                    ? 'text-emerald-600'
                    : 'text-bri-orange'
              }`}
            >
              {isPerBranch
                ? formatRp(branch?.profit ?? 0)
                : pusatSafe
                  ? 'Saldo Aman'
                  : 'Perlu Setoran'}
            </p>
          </div>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              pusatSafe ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-bri-orange'
            }`}
          >
            {pusatSafe ? <ShieldCheck className="w-5 h-5" /> : <Landmark className="w-5 h-5" />}
          </div>
        </div>
      </div>

      {branch && (
        <CashDrawerCounter branches={[branch]} lockedBranchId={branch.id} />
      )}
    </section>
  );
}
