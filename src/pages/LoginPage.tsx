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
import { BrandLogoVertical, BrandMark } from '../components/layout/BrandLogo';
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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-gradient-to-br from-[#0A192F] via-[#0B223E] to-[#0D2B4D] lg:bg-none lg:bg-[#F7F8FA]">
      {/* Left Executive Brand Showcase (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-gradient-to-br from-[#0A192F] via-[#0B223E] to-[#0D2B4D] text-white px-10 xl:px-14 py-9 flex-col justify-between">
        {/* Subtle Apex Nexus Grid & Champagne Gold Radial Glow */}
        <div className="absolute inset-0 treasury-grid-bg opacity-50 pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 90% 88%, rgba(212, 175, 55, 0.18) 0%, transparent 45%), radial-gradient(circle at 10% 10%, rgba(37, 88, 142, 0.3) 0%, transparent 45%)',
          }}
        />

        {/* Top Minimal Emblem Badge */}
        <div className="relative z-10 inline-flex items-center gap-2">
          <BrandMark className="w-7 h-7" theme="dark" framed={false} />
          <span className="text-base font-display font-extrabold tracking-[-0.025em] text-white">
            Trezva
          </span>
        </div>

        {/* Center Editorial Hero + Compact Treasury Formula */}
        <div className="relative z-10 max-w-lg space-y-5 my-auto py-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-[2px] bg-[#D4AF37] rounded-full" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]/90">
                Multi-Branch Treasury System
              </span>
            </div>

            <h1 className="text-3xl xl:text-4xl font-display font-extrabold leading-[1.14] tracking-[-0.03em] text-white">
              Satu Kendali Pusat.
              <br />
              Semua Cabang <span className="text-[#D4AF37]">Terkendali.</span>
            </h1>

            <p className="text-[13px] text-slate-300/85 leading-relaxed max-w-md">
              Pantau saldo digital, laci uang tunai seluruh cabang, laporan laba/rugi, dan audit AI
              secara real-time dalam satu sistem terpadu.
            </p>
          </div>

          {/* Compact Signature Formula Bar */}
          <div className="rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/12 p-4 space-y-2.5 shadow-lg shadow-black/20">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-300/80">
                Neraca Likuiditas Multi-Cabang
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-[10px] font-bold text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Zero Selisih
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
              <span className="px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/10 text-white">
                Saldo Digital
              </span>
              <span className="text-[#D4AF37] font-extrabold">+</span>
              <span className="px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/10 text-white">
                Total Cash Cabang
              </span>
              <span className="text-slate-300 font-extrabold">=</span>
              <span className="px-2.5 py-1.5 rounded-lg bg-[#C59B27]/20 border border-[#D4AF37]/40 text-[#F2D87C]">
                Total Saldo Akhir
              </span>
            </div>
          </div>

          {/* Compact 3-Column Feature Strip */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/12">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span>Atomic &amp; RLS</span>
              </div>
              <p className="text-[11px] text-slate-300/75 leading-snug">
                Anti bentrok &amp; isolasi cabang
              </p>
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Activity className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span>Realtime Live</span>
              </div>
              <p className="text-[11px] text-slate-300/75 leading-snug">
                Transaksi sinkron instan
              </p>
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span>Gemini AI</span>
              </div>
              <p className="text-[11px] text-slate-300/75 leading-snug">
                Audit &amp; strategi Drop Cash
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-400">
          <span>Trezva • Treasury &amp; Cash Management</span>
          <span>Web · Android · iOS</span>
        </div>
      </aside>

      {/* Right Auth Panel */}
      <main className="lg:col-span-6 xl:col-span-5 relative flex flex-col items-center justify-center px-4 sm:px-6 py-6 pt-safe pb-safe min-h-screen lg:min-h-0">
        {/* Mobile Subtle Apex Nexus Grid */}
        <div className="lg:hidden absolute inset-0 treasury-grid-bg opacity-35 pointer-events-none" />

        <div className="relative z-10 w-full max-w-[384px] space-y-3.5">
          {/* Compact Structured Login Card */}
          <div className="bg-white rounded-3xl shadow-[0_20px_50px_-18px_rgba(6,16,32,0.5)] lg:shadow-[0_14px_38px_-16px_rgba(10,25,47,0.14)] border border-white/80 lg:border-slate-200/90 overflow-hidden">
            {/* Signature Midnight Sapphire & Satin Gold Accent Bar */}
            <div className="h-1 w-full bg-gradient-to-r from-[#0A192F] via-[#0D2B4D] to-[#D4AF37]" />

            <div className="px-6 py-6 sm:px-7 sm:py-7 space-y-5">
              {/* Centered Vertical Trezva Brand Lockup */}
              <div className="flex flex-col items-center pb-4 border-b border-slate-100">
                <BrandLogoVertical size="sm" theme="light" />
              </div>

              {/* Compact Login Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label
                    htmlFor="login-identifier"
                    className="block text-xs font-semibold text-slate-700"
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
                      className="w-full h-10.5 pl-10 pr-3.5 rounded-xl border border-slate-200/90 hover:border-slate-300 bg-[#F7F8FA] focus:bg-white text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0D2B4D] focus:ring-3 focus:ring-[#0D2B4D]/12 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Password
                    </label>
                    {isSupabaseReady && (
                      <Link
                        to="/forgot-password"
                        className="text-xs font-semibold text-[#153E6B] hover:text-[#0A192F] hover:underline"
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
                      placeholder="Masukkan password"
                      className="w-full h-10.5 pl-10 pr-10 rounded-xl border border-slate-200/90 hover:border-slate-300 bg-[#F7F8FA] focus:bg-white text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0D2B4D] focus:ring-3 focus:ring-[#0D2B4D]/12 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-10.5 mt-1 px-4 rounded-xl bg-gradient-to-r from-[#0A192F] via-[#0D2B4D] to-[#153E6B] hover:opacity-95 active:scale-[0.99] disabled:opacity-60 text-white font-bold text-[13px] shadow-md shadow-[#0A192F]/20 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{submitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
                  {!submitting && <ArrowRight className="w-4 h-4 text-[#D4AF37]" />}
                </button>
              </form>

              {/* Demo Quick Login OR Compact Security Footer */}
              {!isSupabaseReady ? (
                <div className="pt-3.5 border-t border-slate-100 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                    Quick Login Akun Demo
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void quickLogin('owner', 'owner123')}
                      className="px-3 py-2 rounded-xl bg-[#EDF2F8] hover:bg-slate-200/80 border border-slate-200 text-left transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-extrabold text-[#0A192F]">Owner</p>
                      <p className="text-[10px] text-slate-500">Pusat &amp; AI</p>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void quickLogin('admin1', 'admin123')}
                      className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-bold text-slate-800">Admin 1</p>
                      <p className="text-[10px] text-slate-500">Cabang Utama</p>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void quickLogin('admin2', 'admin123')}
                      className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-bold text-slate-800">Admin 2</p>
                      <p className="text-[10px] text-slate-500">Cabang Pasar</p>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void quickLogin('admin3', 'admin123')}
                      className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-bold text-slate-800">Admin 3</p>
                      <p className="text-[10px] text-slate-500">Cabang Terminal</p>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Terenkripsi &amp; Isolasi RLS</span>
                  </span>
                  <span className="font-semibold text-slate-400">Owner &amp; Admin</span>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Compact Capability Line */}
          <p className="lg:hidden text-center text-[11px] text-slate-300/70 font-medium tracking-wide">
            Atomic Lock • Realtime Sync • Gemini AI
          </p>
        </div>
      </main>
    </div>
  );
}
