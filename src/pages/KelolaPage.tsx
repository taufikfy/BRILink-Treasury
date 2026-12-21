import { useState, type FormEvent } from 'react';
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
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Kelola Cabang */}
      <div className="treasury-card rounded-2xl p-5 sm:p-6 space-y-4 font-num">
        <div className="pb-3 border-b border-slate-100">
          <h3 className="font-extrabold text-sm text-slate-900">Kelola Daftar Cabang</h3>
          <p className="text-[11px] text-slate-500">Tambah atau hapus unit cabang operasional</p>
        </div>
        <form onSubmit={handleAddBranch} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value)}
              placeholder="Nama Cabang Baru"
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <input
              type="text"
              inputMode="numeric"
              value={newBranchCash}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^0-9]/g, '');
                setNewBranchCash(raw === '' ? '' : parseInt(raw, 10).toLocaleString('id-ID'));
              }}
              placeholder="Cash Awal (Rp, default 0)"
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={busyBranch}
            className="w-full py-2.5 rounded-xl bg-bri-blue hover:bg-bri-dark disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
          >
            {busyBranch ? 'Menyimpan...' : 'Tambah Cabang'}
          </button>
        </form>

        <div className="space-y-2">
          {state.branches.map((b) => (
            <div
              key={b.id}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-bold text-slate-800">{b.name}</p>
                <p className="text-[11px] text-slate-500">Cash Awal: {formatRp(b.cashAwal)}</p>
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
                  className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-bold cursor-pointer"
                >
                  Hapus
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Kelola User */}
      <div className="treasury-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b border-slate-100">
          <h3 className="font-extrabold text-sm text-slate-900">Kelola User Admin</h3>
          <p className="text-[11px] text-slate-500">Daftarkan operator kasir terkunci per cabang</p>
        </div>
        <form onSubmit={handleAddUser} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Nama Lengkap"
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <input
              type={isSupabaseReady ? 'email' : 'text'}
              required
              value={newUserUsername}
              onChange={(e) => setNewUserUsername(e.target.value)}
              placeholder={isSupabaseReady ? 'Email Admin (auth)' : 'Username'}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="password"
              required
              minLength={isSupabaseReady ? 6 : 4}
              value={newUserPass}
              onChange={(e) => setNewUserPass(e.target.value)}
              placeholder={isSupabaseReady ? 'Password (min 6)' : 'Password (min 4)'}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <select
              value={selectedUserBranch}
              onChange={(e) => setNewUserBranch(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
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
            className="w-full py-2.5 rounded-xl bg-bri-orange hover:bg-bri-orangeHover disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
          >
            {busyUser ? 'Mendaftarkan...' : 'Tambah Admin Cabang'}
          </button>
        </form>

        <div className="space-y-2">
          {state.users.map((u) => (
            <div
              key={u.id ?? u.username}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-bold text-slate-800">
                  {u.name} <span className="text-slate-400">({u.username})</span>
                </p>
                <p className="text-[11px] text-slate-500">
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
                  className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-bold cursor-pointer"
                >
                  Hapus
                </button>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-bri-light text-bri-blue text-[10px] font-bold">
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
