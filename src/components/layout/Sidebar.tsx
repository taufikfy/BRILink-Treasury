import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronUp,
  CircleDollarSign,
  CreditCard,
  Crown,
  FileSpreadsheet,
  LayoutGrid,
  LockKeyhole,
  LogOut,
  Smartphone,
  Sparkles,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatRp, getBranchName } from '../../utils/format';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { currentUser, isOwner, isSupabaseReady, state, accounting, anomalies, logout } = useAuth();
  const navigate = useNavigate();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountMenuOpen]);

  if (!currentUser) return null;

  const branchOrRoleLabel = isOwner
    ? 'Otoritas Penuh Pusat'
    : getBranchName(state.branches, currentUser.branchId);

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
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-gradient-to-b from-[#081529] via-[#0B223E] to-[#0E2F54] text-white flex flex-col border-r border-[#D4AF37]/15 shadow-2xl lg:shadow-none transform transition-transform duration-200 no-print ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="px-4 py-4 border-b border-white/[0.07] flex items-center justify-between gap-2">
          <BrandLogo size="md" theme="dark" />
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg bg-white/[0.08] hover:bg-white/15 text-slate-200 hover:text-white shrink-0 cursor-pointer"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Floating Live Treasury Position Card */}
        <div className="mx-3 mt-3 px-3.5 py-3 rounded-2xl bg-gradient-to-br from-white/[0.07] via-white/[0.04] to-transparent border border-white/[0.09] shadow-inner">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D4AF37]/85">
              Posisi Kas Real-Time
            </p>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="space-y-1.5 text-xs">
            {isOwner ? (
              <>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-300/80 text-[11px] truncate">
                    {accounting.treasuryMode === 'per_branch' ? 'Saldo Digital' : 'Rek. Pusat'}
                  </span>
                  <strong className="text-white font-money font-semibold text-xs whitespace-nowrap shrink-0">
                    {formatRp(
                      accounting.treasuryMode === 'per_branch'
                        ? accounting.totalDigitalAll
                        : accounting.saldoPusat
                    )}
                  </strong>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-300/80 text-[11px] truncate">Total Cash</span>
                  <strong className="text-[#EBD06A] font-money font-semibold text-xs whitespace-nowrap shrink-0">
                    {formatRp(accounting.totalCashAll + accounting.totalCashDiLuarAll)}
                  </strong>
                </div>
                <div className="flex justify-between items-center gap-2 pt-1.5 mt-1 border-t border-white/10">
                  <span className="font-semibold text-slate-200 text-[11px] truncate">
                    Total Aset
                  </span>
                  <strong className="text-white font-money font-bold text-[13px] whitespace-nowrap shrink-0">
                    {formatRp(accounting.totalSaldoAkhir)}
                  </strong>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-300/80 text-[11px]">Loket</span>
                  <strong className="text-white font-semibold text-xs truncate max-w-[150px]">
                    {adminBranch?.name ?? '-'}
                  </strong>
                </div>
                {accounting.treasuryMode === 'per_branch' && (
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-slate-300/80 text-[11px] truncate">Saldo Digital</span>
                    <strong className="text-white font-money font-semibold text-xs whitespace-nowrap shrink-0">
                      {formatRp(adminBranch?.totalDigitalAkhir ?? 0)}
                    </strong>
                  </div>
                )}
                <div className="flex justify-between items-center gap-2 pt-1.5 mt-1 border-t border-white/10">
                  <span className="font-semibold text-slate-200 text-[11px] truncate">
                    Cash Laci
                  </span>
                  <strong className="text-[#EBD06A] font-money font-bold text-[13px] whitespace-nowrap shrink-0">
                    {formatRp(adminBranch?.cashAkhir ?? 0)}
                  </strong>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-3.5 space-y-0.5 overflow-y-auto">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D4AF37]/70 mb-1.5">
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
                  `relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] transition-all ${
                    isActive
                      ? 'bg-white/[0.1] text-white font-semibold shadow-inner ring-1 ring-[#D4AF37]/25'
                      : 'text-slate-300 font-medium hover:bg-white/[0.06] hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#D4AF37]" />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#D4AF37]' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}

          {isOwner && (
            <div className="pt-3.5 mt-3.5 border-t border-white/10 space-y-0.5">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D4AF37]/70 mb-1.5">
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
                      `relative w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13px] transition-all ${
                        isActive
                          ? 'bg-white/[0.1] text-white font-semibold shadow-inner ring-1 ring-[#D4AF37]/25'
                          : 'text-slate-300 font-medium hover:bg-white/[0.06] hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#D4AF37]" />
                        )}
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive || item.highlight ? 'text-[#D4AF37]' : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-red-500 text-white text-[10px] font-bold font-num shrink-0 shadow-xs">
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

        {/* Bottom Account Popover Trigger */}
        <div
          ref={accountMenuRef}
          className="relative px-3 pt-4 pb-3 bg-gradient-to-t from-[#071324]/75 via-[#091A31]/30 to-transparent"
        >
          {/* Floating Frosted Popover Menu */}
          {accountMenuOpen && (
            <div
              role="menu"
              className="absolute bottom-full left-3 right-3 mb-2 z-50 rounded-2xl bg-gradient-to-b from-[#0E2849] via-[#0B1F3A] to-[#081529] backdrop-blur-xl ring-1 ring-[#D4AF37]/30 shadow-[0_-14px_40px_-8px_rgba(0,0,0,0.8)] overflow-hidden"
            >
              {/* Subtle Gold Top Highlight */}
              <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D4AF37]/65 to-transparent" />

              {/* Account Identity Header */}
              <div className="px-3.5 py-3 border-b border-white/[0.08] bg-white/[0.02] flex items-center gap-2.5">
                <div className="relative w-9 h-9 rounded-full bg-gradient-to-br from-[#D4AF37]/30 via-[#C59B27]/15 to-[#0D2B4D] ring-1 ring-[#D4AF37]/45 flex items-center justify-center shrink-0">
                  {isOwner ? (
                    <Crown className="w-4 h-4 text-[#F2D87C]" />
                  ) : (
                    <UserRound className="w-4 h-4 text-slate-200" />
                  )}
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#071324]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold text-white leading-tight truncate">
                      {currentUser.name}
                    </p>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider shrink-0 ${
                        isOwner
                          ? 'bg-[#D4AF37] text-[#0A192F]'
                          : 'bg-white/10 text-slate-200'
                      }`}
                    >
                      {isOwner ? 'OWNER' : 'ADMIN'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight truncate mt-0.5">
                    {branchOrRoleLabel}
                  </p>
                </div>
              </div>

              {/* Action Items */}
              <div className="p-1.5 space-y-1">
                {isSupabaseReady && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onCloseMobile();
                      navigate('/update-password');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-white/[0.07] transition-colors text-left cursor-pointer group"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[#D4AF37]/12 border border-[#D4AF37]/25 text-[#EBD06A] flex items-center justify-center shrink-0 group-hover:bg-[#D4AF37]/20 transition-colors">
                      <LockKeyhole className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-100 leading-tight">
                        Ubah Password
                      </p>
                      <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                        Perbarui keamanan akun
                      </p>
                    </div>
                  </button>
                )}

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onCloseMobile();
                    void logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-red-500/12 transition-colors text-left cursor-pointer group"
                >
                  <span className="w-7 h-7 rounded-lg bg-red-500/12 border border-red-400/25 text-red-400 flex items-center justify-center shrink-0 group-hover:bg-red-500/20 transition-colors">
                    <LogOut className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-red-300 leading-tight">
                      Keluar Akun
                    </p>
                    <p className="text-[10px] text-red-300/60 leading-tight mt-0.5">
                      Akhiri atau ganti sesi
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Sleek Single-Row Profile Trigger */}
          <button
            type="button"
            aria-expanded={accountMenuOpen}
            aria-haspopup="menu"
            onClick={() => setAccountMenuOpen((prev) => !prev)}
            className={`w-full px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
              accountMenuOpen
                ? 'bg-white/[0.09] border-[#D4AF37]/40 shadow-inner'
                : 'bg-gradient-to-r from-white/[0.06] to-white/[0.02] border-white/10 hover:bg-white/[0.08] hover:border-[#D4AF37]/25'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-8 h-8 rounded-full bg-gradient-to-br from-[#D4AF37]/30 via-[#C59B27]/15 to-[#0D2B4D] ring-1 ring-[#D4AF37]/45 flex items-center justify-center shrink-0">
                {isOwner ? (
                  <Crown className="w-3.5 h-3.5 text-[#F2D87C]" />
                ) : (
                  <UserRound className="w-3.5 h-3.5 text-slate-200" />
                )}
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#0A192F]" />
              </div>
              <div className="min-w-0 text-left">
                <p className="text-xs font-semibold text-white leading-tight truncate">
                  {currentUser.name}
                </p>
                <p className="text-[10px] leading-tight truncate mt-0.5">
                  <span
                    className={
                      isOwner ? 'text-[#D4AF37] font-semibold' : 'text-slate-300 font-medium'
                    }
                  >
                    {isOwner ? 'Owner' : 'Admin'}
                  </span>
                  <span className="text-slate-400">
                    {' '}
                    · {isOwner ? 'Pusat' : branchOrRoleLabel}
                  </span>
                </p>
              </div>
            </div>
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                accountMenuOpen
                  ? 'bg-[#D4AF37]/20 text-[#F2D87C] rotate-180'
                  : 'bg-white/[0.06] text-slate-400'
              }`}
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
