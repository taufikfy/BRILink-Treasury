import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  ShieldCheck,
  Sparkles,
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
          <div className="bg-gradient-to-r from-[#1A0D05] via-bri-navy to-bri-dark rounded-2xl p-4 sm:p-5 text-white shadow-lg border border-bri-orange/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 no-print">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-bri-orange/20 border border-bri-orange/40 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-bri-orange" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold text-bri-orange uppercase tracking-widest">
                  Peringatan AI Command Center
                </p>
                <p className="text-xs sm:text-[13px] text-blue-100 mt-0.5 leading-relaxed font-medium">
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
          saldoPusat={accounting.saldoPusat}
          totalCashAll={accounting.totalCashAll}
          totalSaldoAkhir={accounting.totalSaldoAkhir}
          totalProfitAll={accounting.totalProfitAll}
        />

        <BranchTable
          branches={branchList}
          selectedBranch={branchFilter}
          onSelectBranch={setBranchFilter}
        />

        <CashDrawerCounter branches={branchList} />
      </section>
    );
  }

  const branch = currentUser?.branchId ? accounting.branches[currentUser.branchId] : undefined;
  const net = branch ? branch.cashAkhir - branch.cashAwal : 0;
  const pusatSafe = accounting.saldoPusat > 5000000;

  return (
    <section className="space-y-6">
      <div className="relative overflow-hidden bg-gradient-to-br from-bri-navy via-bri-dark to-bri-blue rounded-3xl p-6 sm:p-7 text-white shadow-xl border border-white/10">
        <div className="absolute inset-0 treasury-grid-bg opacity-40 pointer-events-none" />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200/80">
                Posisi Laci Tunai Operasional
              </p>
              <h2 className="text-2xl font-extrabold mt-0.5 tracking-tight">
                {branch?.name ?? '-'}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold font-num">
              {branch?.txCount ?? 0} Transaksi Hari Ini
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 font-num">
            <div className="p-4 rounded-2xl bg-white/[0.08] border border-white/15 backdrop-blur-xs">
              <p className="text-[11px] text-blue-200 font-semibold">Cash Awal Hari Ini</p>
              <p className="text-xl font-extrabold mt-1">{formatRp(branch?.cashAwal ?? 0)}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.08] border border-white/15 backdrop-blur-xs">
              <p className="text-[11px] text-blue-200 font-semibold">Net Perubahan Cash</p>
              <p className="text-xl font-extrabold mt-1">
                {net >= 0 ? '+' : ''}
                {formatRp(net)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-bri-orange to-[#FF8A3D] text-white shadow-lg shadow-orange-950/30">
              <p className="text-[11px] text-orange-100 font-bold uppercase tracking-wider">
                Uang CASH Akhir (Laci)
              </p>
              <p className="text-2xl font-extrabold mt-1">{formatRp(branch?.cashAkhir ?? 0)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-num">
        <div className="treasury-card p-5 rounded-2xl flex items-center justify-between">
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

        <div className="treasury-card p-5 rounded-2xl flex items-center justify-between">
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

        <div className="treasury-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Status Rekening Pusat
            </p>
            <p
              className={`text-sm font-extrabold mt-1.5 ${
                pusatSafe ? 'text-bri-blue' : 'text-red-600'
              }`}
            >
              {pusatSafe ? 'Tersedia (Aman)' : 'Saldo Menipis — Info Owner'}
            </p>
          </div>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              pusatSafe ? 'bg-bri-light text-bri-blue' : 'bg-red-50 text-red-600'
            }`}
          >
            {pusatSafe ? <ShieldCheck className="w-5 h-5" /> : <Landmark className="w-5 h-5" />}
          </div>
        </div>
      </div>

      {branch && <CashDrawerCounter branches={[branch]} lockedBranchId={branch.id} />}
    </section>
  );
}
