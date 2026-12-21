import { useState, type FormEvent } from 'react';
import { Activity, Landmark, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login, isSupabaseReady } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(identifier, password);
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (u: string, p: string) => {
    setIdentifier(u);
    setPassword(p);
    setSubmitting(true);
    try {
      await login(u, p);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F4F7FB]">
      {/* Left Executive Brand Showcase (Desktop) */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-gradient-to-br from-bri-navy via-[#003163] to-bri-blue text-white p-12 flex-col justify-between">
        <div className="absolute inset-0 treasury-grid-bg opacity-60 pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-bri-orange/20 blur-3xl pointer-events-none" />
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-sky-400/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-bri-orange to-[#FF8A3D] flex items-center justify-center shadow-lg ring-1 ring-white/25">
            <Landmark className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight leading-none">BRILink-Treasury</p>
            <p className="text-[11px] text-blue-200/80 uppercase tracking-widest mt-1">
              Cash &amp; Multi-Branch Control
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-blue-100">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Sistem Kontrol Kas Terpusat
          </div>
          <h2 className="text-3xl xl:text-4xl font-extrabold leading-tight tracking-tight">
            Manajemen Kas Multi-Cabang yang{' '}
            <span className="text-bri-orange">Presisi, Cepat, dan Anti-Selisih.</span>
          </h2>
          <p className="text-sm text-blue-100/80 leading-relaxed">
            Pantau 1 Rekening Pusat dan seluruh laci uang tunai cabang secara real-time, lengkap
            dengan arsip Laba/Rugi Bulanan &amp; Tahunan serta AI Command Center.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.06] border border-white/10">
              <div className="w-9 h-9 rounded-xl bg-bri-orange/20 text-bri-orange flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Atomic Row Locking &amp; Isolasi RLS</p>
                <p className="text-[11px] text-blue-200/75 mt-0.5">
                  Transaksi paralel antar cabang tetap akurat tanpa bentrok saldo pusat.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.06] border border-white/10">
              <div className="w-9 h-9 rounded-xl bg-emerald-400/15 text-emerald-300 flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Sinkronisasi Realtime &amp; Cek Shift</p>
                <p className="text-[11px] text-blue-200/75 mt-0.5">
                  Setiap input kasir cabang langsung terlihat di Dashboard Owner secara instan.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.06] border border-white/10">
              <div className="w-9 h-9 rounded-xl bg-sky-400/15 text-sky-300 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Gemini AI Audit &amp; Likuiditas</p>
                <p className="text-[11px] text-blue-200/75 mt-0.5">
                  Deteksi transaksi mencurigakan dan rekomendasi Drop Cash / Setor otomatis.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-[11px] text-blue-200/60">
          BRILink-Treasury • Web, Android &amp; iOS Ready
        </p>
      </div>

      {/* Right Auth Form Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-5 sm:p-8 bg-gradient-to-br from-bri-navy via-bri-dark to-bri-blue lg:bg-none">
        <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl lg:shadow-[0_12px_40px_-16px_rgba(0,35,71,0.18)] border border-slate-200/90 space-y-6">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex lg:hidden items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-bri-navy to-bri-blue text-white shadow-lg mb-1">
              <Landmark className="w-6 h-6 text-bri-orange" />
            </div>
            <div className="flex items-center justify-center lg:justify-between gap-2">
              <h1 className="text-xl font-extrabold text-slate-900">Masuk ke BRILink-Treasury</h1>
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                  isSupabaseReady
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-bri-light text-bri-blue border-blue-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isSupabaseReady ? 'bg-emerald-500 animate-pulse' : 'bg-bri-blue'
                  }`}
                />
                {isSupabaseReady ? 'Cloud Live' : 'Demo'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {isSupabaseReady
                ? 'Gunakan akun Owner atau Admin Cabang yang terdaftar di Supabase Auth.'
                : 'Masuk dengan akun demo untuk mencoba fitur Multi-Cabang & AI.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {isSupabaseReady ? 'Email Akun' : 'Username'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={isSupabaseReady ? 'email' : 'text'}
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={isSupabaseReady ? 'nama@email.com' : 'owner atau admin1'}
                  className="treasury-input pl-10 pr-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                {isSupabaseReady && (
                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-bold text-bri-blue hover:text-bri-dark hover:underline"
                  >
                    Lupa password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password Anda"
                  className="treasury-input pl-10 pr-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-bri-navy via-bri-dark to-bri-blue hover:opacity-95 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-bri-blue/20 transition-all cursor-pointer"
            >
              {submitting ? 'Memverifikasi Kredensial...' : 'Masuk ke Dashboard'}
            </button>
          </form>

          {!isSupabaseReady ? (
            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                Quick Login Akun Demo
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void quickLogin('owner', 'owner123')}
                  className="p-2.5 rounded-xl bg-bri-light hover:bg-blue-100 border border-blue-200 text-left transition-all cursor-pointer"
                >
                  <p className="text-xs font-extrabold text-bri-blue">Owner (Super)</p>
                  <p className="text-[10px] text-slate-500">Akses Semua &amp; AI</p>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void quickLogin('admin1', 'admin123')}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all cursor-pointer"
                >
                  <p className="text-xs font-bold text-slate-800">Admin 1</p>
                  <p className="text-[10px] text-slate-500">Cabang Utama</p>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void quickLogin('admin2', 'admin123')}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all cursor-pointer"
                >
                  <p className="text-xs font-bold text-slate-800">Admin 2</p>
                  <p className="text-[10px] text-slate-500">Cabang Pasar</p>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void quickLogin('admin3', 'admin123')}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all cursor-pointer"
                >
                  <p className="text-xs font-bold text-slate-800">Admin 3</p>
                  <p className="text-[10px] text-slate-500">Cabang Terminal</p>
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Sesi terenkripsi &amp; dilindungi Row Level Security</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
