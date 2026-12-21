import { useState, type FormEvent } from 'react';
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/layout/BrandLogo';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login, isSupabaseReady } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-gradient-to-br from-bri-navy via-[#002D5A] to-bri-blue lg:bg-none lg:bg-[#F4F7FB]">
      {/* Left Executive Brand Showcase (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-gradient-to-br from-bri-navy via-[#002D5A] to-bri-blue text-white px-12 xl:px-16 py-11 flex-col justify-between">
        {/* Subtle Architectural Grid & Warm Radial Glow */}
        <div className="absolute inset-0 treasury-grid-bg opacity-45 pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 92% 88%, rgba(243, 112, 33, 0.22) 0%, transparent 45%), radial-gradient(circle at 10% 10%, rgba(13, 110, 199, 0.35) 0%, transparent 45%)',
          }}
        />

        {/* Top Brand */}
        <div className="relative z-10">
          <BrandLogo size="lg" theme="dark" />
        </div>

        {/* Center Editorial Hero + Clean Treasury Formula Card */}
        <div className="relative z-10 max-w-xl space-y-7 my-auto py-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-[2px] bg-bri-orange rounded-full" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-200/90">
                Multi-Branch Treasury System
              </span>
            </div>

            <h1
              className="text-4xl xl:text-[44px] font-extrabold leading-[1.12] tracking-[-0.03em] text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Satu Rekening Pusat.
              <br />
              Semua Cabang <span className="text-bri-orange">Terkendali.</span>
            </h1>

            <p className="text-[14.5px] text-blue-100/85 leading-relaxed max-w-lg">
              Pantau saldo pusat, laci uang tunai seluruh cabang, laporan laba/rugi, dan audit AI
              secara real-time dalam satu sistem terpadu.
            </p>
          </div>

          {/* Single Clean Signature Formula Bar */}
          <div className="rounded-2xl bg-white/[0.07] backdrop-blur-md border border-white/15 p-4 xl:p-5 space-y-3 shadow-lg shadow-bri-navy/25">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-blue-200/85">
                Neraca Likuiditas Terpusat
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-[10px] font-bold text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Zero Selisih
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold font-num">
              <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-white">
                Saldo Rekening Pusat
              </span>
              <span className="text-bri-orange font-extrabold">+</span>
              <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-white">
                Total Cash Cabang
              </span>
              <span className="text-blue-200 font-extrabold">=</span>
              <span className="px-3 py-1.5 rounded-xl bg-bri-orange/20 border border-bri-orange/40 text-orange-200">
                Total Saldo Akhir
              </span>
            </div>
          </div>

          {/* Clean 3-Column Feature Strip */}
          <div className="grid grid-cols-3 gap-5 pt-5 border-t border-white/15">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-bri-orange shrink-0" />
                <span>Atomic &amp; RLS</span>
              </div>
              <p className="text-[11px] text-blue-200/75 leading-relaxed">
                Anti bentrok saldo &amp; isolasi cabang
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Activity className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>Realtime Live</span>
              </div>
              <p className="text-[11px] text-blue-200/75 leading-relaxed">
                Transaksi kasir sinkron instan
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Sparkles className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>Gemini AI</span>
              </div>
              <p className="text-[11px] text-blue-200/75 leading-relaxed">
                Audit fraud &amp; strategi Drop Cash
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="relative z-10 flex items-center justify-between text-[11px] text-blue-200/70">
          <span>BRILink-Treasury</span>
          <span>Web · Android · iOS Ready</span>
        </div>
      </aside>

      {/* Right Auth Panel (Mobile Full Navy Backdrop + Centered Card | Desktop Clean Canvas) */}
      <main className="lg:col-span-6 xl:col-span-5 relative flex flex-col items-center justify-center px-4 sm:px-8 py-8 pt-safe pb-safe min-h-screen lg:min-h-0">
        {/* Mobile Subtle Background Grid */}
        <div className="lg:hidden absolute inset-0 treasury-grid-bg opacity-35 pointer-events-none" />

        <div className="relative z-10 w-full max-w-[410px] space-y-6">
          {/* Mobile Brand Header (Centered cleanly right above the card) */}
          <div className="lg:hidden flex flex-col items-center text-center space-y-2.5">
            <BrandLogo size="md" theme="dark" />
            <p className="text-xs text-blue-100/80 max-w-xs leading-relaxed">
              Kontrol 1 Rekening Pusat &amp; seluruh laci kas cabang secara real-time.
            </p>
          </div>

          {/* Elevated Structured Login Card */}
          <div className="bg-white rounded-3xl shadow-[0_24px_60px_-20px_rgba(0,22,48,0.45)] lg:shadow-[0_18px_48px_-20px_rgba(0,35,71,0.16)] border border-white/80 lg:border-slate-200/90 overflow-hidden">
            {/* Signature Brand Accent Line */}
            <div className="h-1 w-full bg-gradient-to-r from-bri-navy via-bri-blue to-bri-orange" />

            <div className="p-6 sm:p-8 space-y-6">
              {/* Card Header */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-bri-blue">
                    Portal Treasury
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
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

                <h2
                  className="text-[22px] sm:text-2xl font-extrabold text-slate-900 tracking-[-0.025em] leading-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Masuk ke Dashboard
                </h2>

                <p className="text-xs text-slate-500 leading-relaxed">
                  {isSupabaseReady
                    ? 'Silakan login menggunakan akun Owner atau Admin Cabang Anda.'
                    : 'Masuk dengan akun demo untuk mencoba fitur Multi-Cabang & AI.'}
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-identifier"
                    className="block text-xs font-bold text-slate-700"
                  >
                    {isSupabaseReady ? 'Email Akun' : 'Username'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-identifier"
                      type={isSupabaseReady ? 'email' : 'text'}
                      autoComplete={isSupabaseReady ? 'email' : 'username'}
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={isSupabaseReady ? 'nama@email.com' : 'owner atau admin1'}
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-bri-blue focus:ring-3 focus:ring-bri-blue/15 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-bold text-slate-700"
                    >
                      Password
                    </label>
                    {isSupabaseReady && (
                      <Link
                        to="/forgot-password"
                        className="text-xs font-bold text-bri-blue hover:text-bri-dark hover:underline"
                      >
                        Lupa password?
                      </Link>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password Anda"
                      className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-bri-blue focus:ring-3 focus:ring-bri-blue/15 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 mt-1 px-4 rounded-xl bg-gradient-to-r from-bri-navy via-bri-dark to-bri-blue hover:opacity-95 active:scale-[0.99] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-bri-navy/20 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{submitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
                  {!submitting && <ArrowRight className="w-4 h-4 text-bri-orange" />}
                </button>
              </form>

              {/* Demo Quick Login OR Security Footer */}
              {!isSupabaseReady ? (
                <div className="pt-4 border-t border-slate-100 space-y-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                    Quick Login Akun Demo
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void quickLogin('owner', 'owner123')}
                      className="px-3 py-2.5 rounded-xl bg-bri-light hover:bg-blue-100 border border-blue-200 text-left transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-extrabold text-bri-blue">Owner</p>
                      <p className="text-[10.5px] text-slate-500">Pusat &amp; AI</p>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void quickLogin('admin1', 'admin123')}
                      className="px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-bold text-slate-800">Admin 1</p>
                      <p className="text-[10.5px] text-slate-500">Cabang Utama</p>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void quickLogin('admin2', 'admin123')}
                      className="px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-bold text-slate-800">Admin 2</p>
                      <p className="text-[10.5px] text-slate-500">Cabang Pasar</p>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void quickLogin('admin3', 'admin123')}
                      className="px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-bold text-slate-800">Admin 3</p>
                      <p className="text-[10.5px] text-slate-500">Cabang Terminal</p>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Terenkripsi &amp; Isolasi RLS</span>
                  </span>
                  <span className="font-semibold text-slate-400">Owner &amp; Admin</span>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Subtle Capability Line Below Card */}
          <p className="lg:hidden text-center text-[11px] text-blue-200/75 font-medium">
            Atomic Row Locking • Realtime Sync • Gemini AI
          </p>
        </div>
      </main>
    </div>
  );
}
