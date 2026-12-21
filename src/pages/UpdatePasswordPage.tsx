import { useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function UpdatePasswordPage() {
  const { updatePassword, currentUser, showToast } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      showToast('Password baru minimal 8 karakter agar lebih aman.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Konfirmasi password tidak cocok.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await updatePassword(password);
      if (ok) {
        setPassword('');
        setConfirmPassword('');
        navigate('/dashboard', { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-md mx-auto treasury-card rounded-3xl p-6 sm:p-7 space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
          <KeyRound className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Ubah Password Akun</h2>
          <p className="text-xs text-slate-500">
            Akun aktif: <strong>{currentUser?.username}</strong>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Password Baru (minimal 8 karakter)
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Gunakan kombinasi huruf, angka & simbol"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-bri-blue outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Ulangi Password Baru
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Ketik ulang password baru"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-bri-blue outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-bri-blue hover:bg-bri-dark disabled:opacity-60 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
        >
          {submitting ? 'Menyimpan Password...' : 'Simpan Password Baru'}
        </button>
      </form>
    </section>
  );
}
