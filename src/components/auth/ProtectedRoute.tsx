import { ShieldAlert } from 'lucide-react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/database';

function AuthLoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-bri-dark via-bri-blue to-sky-700 text-white p-6">
      <div className="w-12 h-12 rounded-2xl bg-bri-orange flex items-center justify-center font-extrabold text-lg shadow-lg animate-pulse">
        BRI
      </div>
      <p className="text-xs font-semibold text-blue-100">
        Memverifikasi sesi Supabase Auth...
      </p>
    </div>
  );
}

/**
 * Guard untuk seluruh halaman privat.
 * - Menampilkan loading saat validasi JWT `supabase.auth.getUser()` berjalan.
 * - Redirect ke `/login` sambil menyimpan lokasi tujuan (`state.from`) jika belum login.
 * - Jika sedang dalam flow `PASSWORD_RECOVERY`, arahkan otomatis ke `/update-password`.
 */
export function ProtectedRoute() {
  const { currentUser, authLoading, isPasswordRecovery } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <AuthLoadingScreen />;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (isPasswordRecovery && location.pathname !== '/update-password') {
    return <Navigate to="/update-password" replace />;
  }

  return <Outlet />;
}

/**
 * Guard untuk halaman publik khusus tamu (`/login`, `/forgot-password`).
 * Jika user sudah terautentikasi, redirect otomatis ke halaman asal atau `/dashboard`.
 */
export function GuestOnlyRoute() {
  const { currentUser, authLoading, isPasswordRecovery } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <AuthLoadingScreen />;
  }

  if (currentUser) {
    if (isPasswordRecovery) {
      return <Navigate to="/update-password" replace />;
    }
    const fromState = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
    const target = fromState && fromState !== '/login' ? fromState : '/dashboard';
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}

/**
 * Guard berbasis Role (`owner` vs `admin`).
 * Otorisasi tetap ditegakkan di server oleh Postgres RLS, dan guard ini mencegah akses UI
 * langsung melalui URL (misalnya Admin mengakses `/ai-center`, `/laporan`, `/saldo-awal`, `/kelola`).
 */
export function RoleRoute({ allowedRoles }: { allowedRoles: UserRole[] }) {
  const { currentUser, authLoading } = useAuth();

  if (authLoading) {
    return <AuthLoadingScreen />;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return (
      <div className="bg-white rounded-3xl border border-red-200 shadow-xs p-8 max-w-md mx-auto mt-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-extrabold text-slate-900">Akses Ditolak (Khusus Owner)</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Akun Anda ({currentUser.name}) memiliki peran <strong>Admin Cabang</strong> dan tidak
            memiliki izin untuk membuka halaman ini.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="inline-block px-5 py-2.5 rounded-xl bg-bri-blue hover:bg-bri-dark text-white text-xs font-bold transition-all"
        >
          Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  return <Outlet />;
}
