import { useState, type FormEvent } from 'react';
import { ArrowLeft, Mail, MailCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogoVertical } from '../components/layout/BrandLogo';
import { useAuth } from '../context/AuthContext';

export function ForgotPasswordPage() {
  const { requestPasswordReset, isSupabaseReady } = useAuth();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const ok = await requestPasswordReset(email);
      if (ok) setSent(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#0A192F] via-[#0B223E] to-[#0D2B4D]">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 border border-slate-200/80 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-2">
            <BrandLogoVertical size="sm" theme="light" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">Reset Password</h1>
          <p className="text-xs text-slate-500">
            Masukkan email akun Trezva Anda untuk menerima tautan pemulihan
          </p>
        </div>

        {sent ? (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
            <MailCheck className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="text-xs font-extrabold text-emerald-800">Email Reset Terkirim!</p>
            <p className="text-[11px] text-emerald-700 leading-relaxed">
              Periksa kotak masuk <strong>{email}</strong> lalu klik tautan pemulihan untuk membuat
              password baru.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Akun
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  disabled={!isSupabaseReady}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="treasury-input pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !isSupabaseReady}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-bri-navy to-bri-blue hover:opacity-95 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-bri-blue/20 transition-all cursor-pointer"
            >
              {submitting ? 'Mengirim Tautan...' : 'Kirim Tautan Reset Password'}
            </button>
          </form>
        )}

        <div className="pt-3 border-t border-slate-100 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-bri-blue hover:text-bri-dark hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Halaman Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
