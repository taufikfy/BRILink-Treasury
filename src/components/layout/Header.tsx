import { useState } from 'react';
import { Calendar, RefreshCw } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getBranchName } from '../../utils/format';
import { BrandMark } from './BrandLogo';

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

function RealtimeCapsule({ variant }: { variant: 'dark' | 'light' }) {
  const { isSupabaseReady, realtimeStatus, syncing, refreshLiveData } = useAuth();

  const config =
    variant === 'dark'
      ? realtimeStatus === 'live'
        ? {
            label: 'Live',
            cls: 'bg-emerald-400/15 text-emerald-200 border-emerald-400/30',
            divider: 'bg-emerald-300/25',
            btnHover: 'hover:bg-emerald-400/20 active:bg-emerald-400/30 text-emerald-100',
            dot: 'bg-emerald-400',
            ping: true,
          }
        : realtimeStatus === 'connecting'
          ? {
              label: 'Sync...',
              cls: 'bg-amber-400/15 text-amber-200 border-amber-400/30',
              divider: 'bg-amber-300/25',
              btnHover: 'hover:bg-amber-400/20 active:bg-amber-400/30 text-amber-100',
              dot: 'bg-amber-400',
              ping: true,
            }
          : realtimeStatus === 'offline'
            ? {
                label: 'Offline',
                cls: 'bg-red-400/15 text-red-200 border-red-400/30',
                divider: 'bg-red-300/25',
                btnHover: 'hover:bg-red-400/20 active:bg-red-400/30 text-red-100',
                dot: 'bg-red-400',
                ping: false,
              }
            : {
                label: 'Demo',
                cls: 'bg-white/10 text-blue-100 border-white/20',
                divider: 'bg-white/20',
                btnHover: 'hover:bg-white/15 text-white',
                dot: 'bg-[#5AA0E8]',
                ping: false,
              }
      : realtimeStatus === 'live'
        ? {
            label: 'Realtime Live',
            cls: 'bg-emerald-50/90 text-emerald-700 border-emerald-200/90',
            divider: 'bg-emerald-200/80',
            btnHover: 'hover:bg-emerald-100/80 active:bg-emerald-200/60 text-emerald-700',
            dot: 'bg-emerald-500',
            ping: true,
          }
        : realtimeStatus === 'connecting'
          ? {
              label: 'Menghubungkan...',
              cls: 'bg-amber-50/90 text-amber-700 border-amber-200',
              divider: 'bg-amber-200/80',
              btnHover: 'hover:bg-amber-100/80 active:bg-amber-200/60 text-amber-700',
              dot: 'bg-amber-500',
              ping: true,
            }
          : realtimeStatus === 'offline'
            ? {
                label: 'Realtime Offline',
                cls: 'bg-red-50/90 text-red-700 border-red-200',
                divider: 'bg-red-200/80',
                btnHover: 'hover:bg-red-100/80 active:bg-red-200/60 text-red-700',
                dot: 'bg-red-500',
                ping: false,
              }
            : {
                label: 'Mode Demo Lokal',
                cls: 'bg-bri-light text-bri-blue border-blue-200',
                divider: 'bg-blue-200/80',
                btnHover: 'hover:bg-blue-100/80 text-bri-blue',
                dot: 'bg-bri-blue',
                ping: false,
              };

  return (
    <div
      className={`inline-flex items-center h-7 rounded-full border text-[10.5px] font-bold overflow-hidden ${config.cls}`}
    >
      <span className="inline-flex items-center gap-1.5 px-2.5 whitespace-nowrap">
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          {config.ping && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${config.dot}`}
            />
          )}
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${config.dot}`} />
        </span>
        <span>{config.label}</span>
      </span>

      {isSupabaseReady && (
        <>
          <span className={`w-px h-3.5 shrink-0 ${config.divider}`} aria-hidden="true" />
          <button
            type="button"
            disabled={syncing}
            onClick={() => void refreshLiveData()}
            title={
              realtimeStatus === 'offline'
                ? 'Sambungkan ulang Realtime & sinkronkan data'
                : 'Sinkronkan ulang data sekarang'
            }
            aria-label="Sinkronkan ulang data"
            className={`h-full px-2 inline-flex items-center justify-center disabled:opacity-50 transition-colors cursor-pointer ${config.btnHover}`}
          >
            <RefreshCw className={`w-3 h-3 ${syncing ? 'animate-spin' : ''}`} />
          </button>
        </>
      )}
    </div>
  );
}

export function MobileTopBar() {
  const { currentUser, isOwner, state } = useAuth();
  if (!currentUser) return null;

  const branchLabel = isOwner ? 'Owner' : getBranchName(state.branches, currentUser.branchId);

  return (
    <header className="lg:hidden bg-gradient-to-r from-bri-navy to-bri-dark text-white px-4 pb-3 pt-safe flex items-center justify-between gap-2 sticky top-0 z-40 shadow-lg border-b border-white/10 no-print">
      <div className="flex items-center gap-2.5 min-w-0">
        <BrandMark className="w-9 h-9 rounded-xl p-1 shrink-0" theme="dark" />
        <div className="min-w-0">
          <p className="text-[15px] font-extrabold leading-tight tracking-tight truncate">
            <span className="text-white">BRI</span>
            <span className="text-[#5AA0E8]">Link</span>
            <span className="text-[#E87B38]">-Treasury</span>
          </p>
          <p className="text-[11px] text-blue-200/85 leading-tight mt-0.5 truncate">
            {currentUser.name} • {branchLabel}
          </p>
        </div>
      </div>

      <div className="shrink-0">
        <RealtimeCapsule variant="dark" />
      </div>
    </header>
  );
}

export function Header() {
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

  return (
    <header className="lg:sticky lg:top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 flex items-center justify-between gap-3 no-print">
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-bri-blue truncate">
          {meta.section}
        </p>
        <h1 className="text-[15px] sm:text-lg font-extrabold text-slate-900 leading-tight mt-0.5 truncate">
          {meta.title}
        </h1>
        <p className="text-xs text-slate-500 hidden sm:block mt-0.5 truncate">{meta.subtitle}</p>
      </div>

      <div className="hidden lg:flex items-center gap-2 shrink-0">
        <RealtimeCapsule variant="light" />
        <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-slate-100/90 border border-slate-200/80 text-slate-600 text-[11px] font-semibold whitespace-nowrap">
          <Calendar className="w-3 h-3 text-slate-400" />
          {dateDisplay}
        </span>
      </div>
    </header>
  );
}
