import { useState, type FormEvent } from 'react';
import { Building2, Plus, Trash2, UserPlus, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatRp, getBranchName, parseRp } from '../utils/format';

export function KelolaPage() {
  const { state, isSupabaseReady, addBranch, deleteBranch, addUser, deleteUser, openConfirm } =
    useAuth();

  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchCash, setNewBranchCash] = useState('');

  const [newUserName, setNewUserName] = useState('');
  const [newUserUsername, setNewUserUsername] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserBranch, setNewUserBranch] = useState(state.branches[0]?.id ?? '');
  const [busyBranch, setBusyBranch] = useState(false);
  const [busyUser, setBusyUser] = useState(false);

  const selectedUserBranch = state.branches.some((b) => b.id === newUserBranch)
    ? newUserBranch
    : (state.branches[0]?.id ?? '');

  const handleAddBranch = async (e: FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;
    setBusyBranch(true);
    try {
      await addBranch(newBranchName, parseRp(newBranchCash));
      setNewBranchName('');
      setNewBranchCash('');
    } finally {
      setBusyBranch(false);
    }
  };

  const handleAddUser = async (e: FormEvent) => {
    e.preventDefault();
    setBusyUser(true);
    try {
      const ok = await addUser({
        name: newUserName,
        username: newUserUsername,
        password: newUserPass,
        branchId: selectedUserBranch,
      });
      if (ok) {
        setNewUserName('');
        setNewUserUsername('');
        setNewUserPass('');
      }
    } finally {
      setBusyUser(false);
    }
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
      {/* Kelola Cabang */}
      <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-4 font-num flex flex-col">
        <div className="flex items-start gap-3 pb-3.5 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-snug">
              Kelola Daftar Cabang
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
              Tambah atau hapus unit cabang operasional
            </p>
          </div>
        </div>

        <form onSubmit={handleAddBranch} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value)}
              placeholder="Nama Cabang Baru"
              className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-bri-blue focus:ring-2 focus:ring-bri-blue/15"
            />
            <input
              type="text"
              inputMode="numeric"
              value={newBranchCash}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^0-9]/g, '');
                setNewBranchCash(raw === '' ? '' : parseInt(raw, 10).toLocaleString('id-ID'));
              }}
              placeholder="Cash Awal (Rp, opsional)"
              className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-bri-blue focus:ring-2 focus:ring-bri-blue/15"
            />
          </div>
          <button
            type="submit"
            disabled={busyBranch}
            className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-bri-navy to-bri-dark hover:opacity-95 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-bri-orange" />
            <span>{busyBranch ? 'Menyimpan...' : 'Tambah Cabang'}</span>
          </button>
        </form>

        <div className="space-y-2 pt-1">
          {state.branches.map((b) => (
            <div
              key={b.id}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-900 truncate">{b.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                  Cash Awal: {formatRp(b.cashAwal)}
                </p>
              </div>
              {state.branches.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    openConfirm(
                      'Hapus Cabang',
                      'Cabang ini akan dihapus dari daftar aktif. Lanjutkan?',
                      () => {
                        void deleteBranch(b.id);
                      }
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Hapus</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Kelola User */}
      <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-4 flex flex-col">
        <div className="flex items-start gap-3 pb-3.5 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-orange-50 text-bri-orange flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-snug">
              Kelola User Admin
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
              Daftarkan operator kasir terkunci per cabang
            </p>
          </div>
        </div>

        <form onSubmit={handleAddUser} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Nama Lengkap"
              className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-bri-blue focus:ring-2 focus:ring-bri-blue/15"
            />
            <input
              type={isSupabaseReady ? 'email' : 'text'}
              required
              value={newUserUsername}
              onChange={(e) => setNewUserUsername(e.target.value)}
              placeholder={isSupabaseReady ? 'Email Admin' : 'Username'}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-bri-blue focus:ring-2 focus:ring-bri-blue/15"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="password"
              required
              minLength={isSupabaseReady ? 6 : 4}
              value={newUserPass}
              onChange={(e) => setNewUserPass(e.target.value)}
              placeholder={isSupabaseReady ? 'Password (min 6)' : 'Password (min 4)'}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-bri-blue focus:ring-2 focus:ring-bri-blue/15"
            />
            <select
              value={selectedUserBranch}
              onChange={(e) => setNewUserBranch(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white text-slate-700"
            >
              {state.branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={busyUser}
            className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-bri-orange to-[#FF8A3D] hover:opacity-95 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{busyUser ? 'Mendaftarkan...' : 'Tambah Admin Cabang'}</span>
          </button>
        </form>

        <div className="space-y-2 pt-1">
          {state.users.map((u) => (
            <div
              key={u.id ?? u.username}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-900 truncate">{u.name}</p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{u.username}</p>
                <p className="text-[10.5px] font-semibold text-bri-blue/80 mt-0.5 truncate">
                  {u.role === 'owner'
                    ? 'Super User (Owner)'
                    : getBranchName(state.branches, u.branchId)}
                </p>
              </div>
              {u.role !== 'owner' ? (
                <button
                  type="button"
                  onClick={() =>
                    openConfirm('Hapus User Admin', `Hapus akun ${u.username}?`, () => {
                      void deleteUser(u.username, u.id);
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Hapus</span>
                </button>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-bri-light text-bri-blue border border-blue-200/70 text-[10px] font-extrabold shrink-0">
                  OWNER
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
