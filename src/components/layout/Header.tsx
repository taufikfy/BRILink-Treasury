import { useState } from 'react';
import { Calendar, Landmark, LogOut, Menu, RefreshCw } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getBranchName } from '../../utils/format';

const ROUTE_META: Record<string, { title: string; subtitle: string; section: string }> = {
  '/dashboard': {
    section: 'Ikhtisar Treasury',
    title: 'Dashboard & Saldo Akhir',
    subtitle: 'Pantau posisi Rekening Pusat dan Uang CASH setiap cabang secara real-time',
  },
  '/brilink': {
    section: 'Operasional',
    title: 'Transaksi BRILink',
    subtitle: 'Input Tarik Tunai, TF. Bank, TP. E-Wallet & Transaksi Lainnya',
  },
  '/pulsa': {
    section: 'Operasional',
    title: 'Pulsa, Data & Token',
    subtitle: 'Penjualan Pulsa, Paket Data, Token PLN & PPOB multi-cabang',
  },
  '/mutasi': {
    section: 'Perputaran Kas',
    title: 'Mutasi Kas (Setor & Drop)',
    subtitle: 'Kelola arus kas antara Laci Cabang dan Rekening Pusat',
  },
  '/ai-center': {
    section: 'Intelijen Owner',
    title: 'AI Command Center',
    subtitle: 'Audit Anti-Fraud, Prediksi Likuiditas Drop Cash, dan AI Asisten Laporan',
  },
  '/saldo-awal': {
    section: 'Rekonsiliasi',
    title: 'Saldo Awal & Tutup Buku',
    subtitle: 'Atur modal awal dan arsipkan Tutup Buku Harian (Closing)',
  },
  '/laporan': {
    section: 'Analitik Keuangan',
    title: 'Laporan Keuangan',
    subtitle: 'Analisis Laba/Rugi Bulanan & Tahunan, filter transaksi, export CSV & cetak',
  },
  '/kelola': {
    section: 'Administrasi',
    title: 'Cabang & Pengguna',
    subtitle: 'Kelola daftar cabang aktif dan akun operator Admin per cabang',
  },
  '/update-password': {
    section: 'Keamanan',
    title: 'Pengaturan Password',
    subtitle: 'Perbarui kredensial akun Supabase Auth Anda secara aman',
  },
};

export function MobileTopBar({ onToggleMobileSidebar }: { onToggleMobileSidebar: () => void }) {
  const { currentUser, isOwner, state, logout } = useAuth();
  if (!currentUser) return null;

  const branchLabel = isOwner ? 'Owner' : getBranchName(state.branches, currentUser.branchId);

  return (
    <header className="lg:hidden bg-gradient-to-r from-bri-navy to-bri-dark text-white px-4 py-3 pt-safe flex items-center justify-between sticky top-0 z-40 shadow-lg border-b border-white/10 no-print">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
          aria-label="Buka menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-bri-orange flex items-center justify-center shadow-xs">
            <Landmark className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-extrabold leading-tight tracking-tight">BRILink-Treasury</p>
            <p className="text-[10px] text-blue-200/85 leading-tight">
              {currentUser.name} • {branchLabel}
            </p>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => void logout()}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold cursor-pointer"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>Keluar</span>
      </button>
    </header>
  );
}

export function Header() {
  const { isSupabaseReady, realtimeStatus, syncing, refreshLiveData } = useAuth();
  const { pathname } = useLocation();
  const meta = ROUTE_META[pathname] ?? ROUTE_META['/dashboard'];

  const [dateDisplay] = useState(() =>
    new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  );

  const badgeConfig =
    realtimeStatus === 'live'
      ? {
          label: 'Realtime Live',
          cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
          dot: 'bg-emerald-500',
          ping: true,
        }
      : realtimeStatus === 'connecting'
        ? {
            label: 'Menghubungkan...',
            cls: 'bg-amber-50 text-amber-700 border-amber-200',
            dot: 'bg-amber-500',
            ping: true,
          }
        : realtimeStatus === 'offline'
          ? {
              label: 'Realtime Offline',
              cls: 'bg-red-50 text-red-700 border-red-200',
              dot: 'bg-red-500',
              ping: false,
            }
          : {
              label: 'Mode Demo Lokal',
              cls: 'bg-bri-light text-bri-blue border-blue-200',
              dot: 'bg-bri-blue',
              ping: false,
            };

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 no-print">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-widest text-bri-blue">
          {meta.section}
        </p>
        <h1 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight mt-0.5">
          {meta.title}
        </h1>
        <p className="text-xs text-slate-500 hidden sm:block mt-0.5">{meta.subtitle}</p>
      </div>

      <div className="flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold border ${badgeConfig.cls}`}
        >
          <span className="relative flex h-2 w-2">
            {badgeConfig.ping && (
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${badgeConfig.dot}`}
              />
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${badgeConfig.dot}`} />
          </span>
          {badgeConfig.label}
        </span>

        {isSupabaseReady && (
          <button
            type="button"
            disabled={syncing}
            onClick={() => void refreshLiveData()}
            title="Sinkronkan ulang data"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-600 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          </button>
        )}

        <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200/80 text-slate-600 text-xs font-semibold">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          {dateDisplay}
        </span>
      </div>
    </header>
  );
}
