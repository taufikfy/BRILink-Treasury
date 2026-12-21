import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left Brand Canvas — Clean, Minimal, Authoritative */}
      <aside className="hidden lg:flex lg:col-span-7 relative overflow-hidden bg-[#071B34] text-white px-14 xl:px-20 py-12 flex-col justify-between">
        {/* Subtle Depth Lighting (No Busy Grid) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 0% 0%, rgba(32, 88, 152, 0.42) 0%, transparent 52%), radial-gradient(circle at 100% 100%, rgba(224, 120, 56, 0.16) 0%, transparent 45%)',
          }}
        />

        {/* Restrained Iconic Geometric Mark */}
        <svg
          viewBox="0 0 420 420"
          fill="none"
          aria-hidden="true"
          className="absolute -right-28 -bottom-28 w-[480px] h-[480px] opacity-[0.045] pointer-events-none"
        >
          <path d="M210 18L402 210L210 402L18 210Z" stroke="white" strokeWidth="3" />
          <path d="M210 86L334 210L210 334L86 210Z" stroke="#E07838" strokeWidth="2.5" />
          <circle cx="210" cy="210" r="46" stroke="white" strokeWidth="2" />
        </svg>

        {/* Top: Clean Standalone Brand */}
        <div className="relative z-10">
          <BrandLogo size="lg" theme="dark" />
        </div>

        {/* Center: Bold Editorial Statement */}
        <div className="relative z-10 max-w-lg space-y-8">
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-8 h-[2px] bg-[#E07838]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A8C4E0]">
                Multi-Branch Treasury
              </span>
            </div>

            <h1
              className="text-4xl xl:text-[46px] font-bold leading-[1.12] tracking-[-0.03em] text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Satu Pusat.
              <br />
              Semua Cabang <span className="text-[#E87B38]">Terkendali.</span>
            </h1>

            <p className="text-[15px] font-normal text-[#B6CBE2]/85 leading-[1.7] max-w-md">
              Kendalikan 1 Rekening Pusat dan seluruh laci kas cabang secara real-time, presisi,
              dan bebas selisih.
            </p>
          </div>

          {/* Minimal Typographic Pillars (No Heavy Boxes) */}
          <div className="grid grid-cols-3 gap-6 pt-7 border-t border-white/12">
            <div>
              <p
                className="text-sm font-bold text-white tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                1 Rekening
              </p>
              <p className="text-xs text-[#9BB6D4]/80 mt-1 leading-relaxed">
                Atomic row locking anti bentrok
              </p>
            </div>
            <div>
              <p
                className="text-sm font-bold text-white tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Realtime Live
              </p>
              <p className="text-xs text-[#9BB6D4]/80 mt-1 leading-relaxed">
                Sinkron instan antar cabang
              </p>
            </div>
            <div>
              <p
                className="text-sm font-bold text-white tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                RLS &amp; AI Audit
              </p>
              <p className="text-xs text-[#9BB6D4]/80 mt-1 leading-relaxed">
                Isolasi cabang &amp; deteksi anomali
              </p>
            </div>
          </div>
        </div>

        {/* Bottom: Understated Institutional Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-[#8BA8C7]/75">
          <span>BRILink-Treasury</span>
          <span className="tracking-wide">Web · Android · iOS</span>
        </div>
      </aside>

      {/* Right Auth Panel — Pure White, Zero Clutter */}
      <main className="lg:col-span-5 flex flex-col bg-white min-h-screen lg:min-h-0">
        {/* Mobile Top Brand Strip */}
        <div className="lg:hidden bg-[#071B34] px-6 py-8 flex justify-center">
          <BrandLogo size="md" theme="dark" />
        </div>

        {/* Centered Minimalist Form */}
        <div className="flex-1 flex items-center justify-center px-6 sm:px-10 py-10 lg:py-12">
          <div className="w-full max-w-[360px] space-y-8">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-wide text-slate-500">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isSupabaseReady ? 'bg-emerald-500' : 'bg-[#205898]'
                  }`}
                />
                <span>{isSupabaseReady ? 'Supabase Cloud Live' : 'Mode Demo Lokal'}</span>
              </div>

              <h2
                className="text-[28px] font-bold text-[#0A1F3C] tracking-[-0.025em] leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Masuk ke Akun
              </h2>

              <p className="text-[13px] text-slate-500 leading-relaxed">
                {isSupabaseReady
                  ? 'Gunakan kredensial Owner atau Admin Cabang Anda.'
                  : 'Masuk dengan akun demo untuk mencoba aplikasi.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="login-identifier"
                  className="block text-xs font-semibold text-slate-700"
                >
                  {isSupabaseReady ? 'Email' : 'Username'}
                </label>
                <input
                  id="login-identifier"
                  type={isSupabaseReady ? 'email' : 'text'}
                  autoComplete={isSupabaseReady ? 'email' : 'username'}
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={isSupabaseReady ? 'nama@email.com' : 'owner atau admin1'}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#205898] focus:ring-3 focus:ring-[#205898]/12 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Password
                  </label>
                  {isSupabaseReady && (
                    <Link
                      to="/forgot-password"
                      className="text-xs font-semibold text-[#205898] hover:text-[#0A1F3C] transition-colors"
                    >
                      Lupa password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full h-11 pl-3.5 pr-10 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#205898] focus:ring-3 focus:ring-[#205898]/12 transition-all"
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
                className="w-full h-11 px-4 rounded-xl bg-[#071B34] hover:bg-[#133A6B] active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-sm transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{submitting ? 'Memverifikasi...' : 'Masuk'}</span>
                {!submitting && <ArrowRight className="w-4 h-4 text-[#E87B38]" />}
              </button>
            </form>

            {!isSupabaseReady ? (
              <div className="pt-6 border-t border-slate-200/80 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Quick Login Demo
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void quickLogin('owner', 'owner123')}
                    className="px-3 py-2.5 rounded-xl border border-[#205898]/30 bg-[#EAF3FC]/60 hover:bg-[#EAF3FC] text-left transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-bold text-[#163F73]">Owner</p>
                    <p className="text-[11px] text-slate-500">Pusat &amp; AI</p>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void quickLogin('admin1', 'admin123')}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-slate-800">Admin 1</p>
                    <p className="text-[11px] text-slate-500">Cabang Utama</p>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void quickLogin('admin2', 'admin123')}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-slate-800">Admin 2</p>
                    <p className="text-[11px] text-slate-500">Cabang Pasar</p>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void quickLogin('admin3', 'admin123')}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-slate-800">Admin 3</p>
                    <p className="text-[11px] text-slate-500">Cabang Terminal</p>
                  </button>
                </div>
              </div>
            ) : (
              <div className="pt-6 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Sesi terenkripsi &amp; isolasi cabang aktif (RLS)</span>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
