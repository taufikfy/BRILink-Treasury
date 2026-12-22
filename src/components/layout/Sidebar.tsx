import {
  ArrowLeftRight,
  CircleDollarSign,
  CreditCard,
  FileSpreadsheet,
  KeyRound,
  LayoutGrid,
  LogOut,
  Smartphone,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatRp, getBranchName } from '../../utils/format';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { currentUser, isOwner, isSupabaseReady, state, accounting, anomalies, logout } = useAuth();
  if (!currentUser) return null;

  const mainNav = [
    { to: '/dashboard', label: 'Saldo Akhir', icon: LayoutGrid },
    { to: '/brilink', label: 'Transaksi BRILink', icon: CreditCard },
    { to: '/pulsa', label: 'Pulsa / Data / Token', icon: Smartphone },
    { to: '/mutasi', label: 'Mutasi Kas', icon: ArrowLeftRight },
  ];

  const ownerNav = [
    {
      to: '/ai-center',
      label: 'AI Command Center',
      icon: Sparkles,
      highlight: true,
      badge: anomalies.length,
    },
    { to: '/saldo-awal', label: 'Saldo Awal & Closing', icon: CircleDollarSign },
    { to: '/laporan', label: 'Laporan Keuangan', icon: FileSpreadsheet },
    { to: '/kelola', label: 'Cabang & Pengguna', icon: Users },
  ];

  const adminBranch = currentUser.branchId ? accounting.branches[currentUser.branchId] : undefined;

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] z-40 lg:hidden no-print"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-gradient-to-b from-bri-navy via-[#002D5A] to-bri-dark text-white flex flex-col border-r border-white/10 shadow-2xl lg:shadow-none transform transition-transform duration-200 no-print ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Institutional Brand Header */}
        <div className="p-5 pb-4 border-b border-white/10">
          <div className="flex items-center justify-between gap-2">
            <BrandLogo size="md" theme="dark" />
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Tutup menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* User Identity Pill */}
          <div className="mt-4 p-2.5 rounded-xl bg-white/[0.07] border border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-bri-sky/40 border border-white/15 flex items-center justify-center text-xs font-extrabold text-white shrink-0">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                <p className="text-[10px] text-blue-200/80 truncate">
                  {isOwner
                    ? 'Otoritas Penuh Pusat'
                    : getBranchName(state.branches, currentUser.branchId)}
                </p>
              </div>
            </div>
            <span
              className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold tracking-wider shrink-0 ${
                isOwner
                  ? 'bg-bri-orange text-white shadow-xs'
                  : 'bg-sky-400/20 text-sky-200 border border-sky-300/25'
              }`}
            >
              {isOwner ? 'OWNER' : 'ADMIN'}
            </span>
          </div>
        </div>

        {/* Live Treasury Position Card */}
        <div className="px-4 py-3.5 border-b border-white/10 bg-black/15">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200/70">
              Posisi Kas Real-Time
            </p>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="space-y-1.5 text-xs font-num">
            {isOwner ? (
              <>
                <div className="flex justify-between items-center">
                  <span className="text-blue-200/75 text-[11px]">
                    {accounting.treasuryMode === 'per_branch' ? 'Saldo Digital' : 'Rek. Pusat'}
                  </span>
                  <strong className="text-white font-semibold">
                    {formatRp(
                      accounting.treasuryMode === 'per_branch'
                        ? accounting.totalDigitalAll
                        : accounting.saldoPusat
                    )}
                  </strong>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-200/75 text-[11px]">Total Cash</span>
                  <strong className="text-orange-300 font-semibold">
                    {formatRp(accounting.totalCashAll + accounting.totalCashDiLuarAll)}
                  </strong>
                </div>
                <div className="flex justify-between items-center pt-1.5 mt-1 border-t border-white/10">
                  <span className="font-bold text-blue-100 text-[11px]">Total Aset</span>
                  <strong className="text-white font-extrabold text-[13px]">
                    {formatRp(accounting.totalSaldoAkhir)}
                  </strong>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between items-center">
                  <span className="text-blue-200/75 text-[11px]">Loket</span>
                  <strong className="text-white font-semibold truncate max-w-[140px]">
                    {adminBranch?.name ?? '-'}
                  </strong>
                </div>
                {accounting.treasuryMode === 'per_branch' && (
                  <div className="flex justify-between items-center">
                    <span className="text-blue-200/75 text-[11px]">Saldo Digital</span>
                    <strong className="text-white font-semibold">
                      {formatRp(adminBranch?.totalDigitalAkhir ?? 0)}
                    </strong>
                  </div>
                )}
                <div className="flex justify-between items-center pt-1.5 mt-1 border-t border-white/10">
                  <span className="font-bold text-blue-100 text-[11px]">Cash Laci</span>
                  <strong className="text-orange-300 font-extrabold text-[13px]">
                    {formatRp(adminBranch?.cashAkhir ?? 0)}
                  </strong>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-blue-200/50 mb-2">
            Operasional
          </p>

          {mainNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-white/15 text-white shadow-inner ring-1 ring-white/15'
                      : 'text-blue-100/75 hover:bg-white/[0.07] hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-bri-orange" />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-bri-orange' : 'text-blue-200/70'
                      }`}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}

          {isOwner && (
            <div className="pt-4 mt-4 border-t border-white/10 space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-blue-200/50 mb-2">
                Manajemen Owner
              </p>

              {ownerNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      `relative w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-white/15 text-white shadow-inner ring-1 ring-white/15'
                          : 'text-blue-100/75 hover:bg-white/[0.07] hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-bri-orange" />
                        )}
                        <div className="flex items-center gap-3">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive || item.highlight
                                ? 'text-bri-orange'
                                : 'text-blue-200/70'
                            }`}
                          />
                          <span>{item.label}</span>
                        </div>
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-red-500 text-white text-[10px] font-extrabold font-num shadow-xs">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          )}
        </nav>

        {/* Bottom Account Actions */}
        <div className="p-3 border-t border-white/10 bg-black/15 space-y-1.5">
          {isSupabaseReady && (
            <NavLink
              to="/update-password"
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `w-full flex items-center justify-center gap-2 py-2 rounded-xl border text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-white/15 border-white/25 text-white'
                    : 'border-white/10 text-blue-100/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Ubah Password</span>
            </NavLink>
          )}
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              void logout();
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500/15 border border-red-400/25 text-red-200 hover:bg-red-500/25 hover:text-white text-xs font-bold transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar / Ganti Akun</span>
          </button>
        </div>
      </aside>
    </>
  );
}
