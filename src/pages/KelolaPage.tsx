import { useState, type FormEvent } from 'react';
import {
  Building2,
  CheckCircle2,
  Layers,
  Plus,
  Trash2,
  UserPlus,
  Users,
  Wallet as WalletIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { WalletType } from '../types/database';
import { DEFAULT_SIDE_FEE_OPTIONS } from '../utils/feePresets';
import { formatRp, getBranchName, parseRp } from '../utils/format';

export function KelolaPage() {
  const {
    state,
    isSupabaseReady,
    setTreasuryMode,
    addBranch,
    deleteBranch,
    addWallet,
    deleteWallet,
    addUser,
    deleteUser,
    openConfirm,
  } = useAuth();

  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchCash, setNewBranchCash] = useState('');
  const [newBranchHasEdc, setNewBranchHasEdc] = useState(true);
  const [newBranchSideFees, setNewBranchSideFees] = useState<string[]>(['Warung', 'Parfum']);

  const [newWalletBranch, setNewWalletBranch] = useState<string>(state.branches[0]?.id ?? '');
  const [newWalletName, setNewWalletName] = useState('');
  const [newWalletType, setNewWalletType] = useState<WalletType>('ewallet');
  const [busyWallet, setBusyWallet] = useState(false);

  const [newUserName, setNewUserName] = useState('');
  const [newUserUsername, setNewUserUsername] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserBranch, setNewUserBranch] = useState(state.branches[0]?.id ?? '');
  const [busyBranch, setBusyBranch] = useState(false);
  const [busyUser, setBusyUser] = useState(false);

  const selectedUserBranch = state.branches.some((b) => b.id === newUserBranch)
    ? newUserBranch
    : (state.branches[0]?.id ?? '');

  const selectedWalletBranch =
    newWalletBranch === '__shared__' || state.branches.some((b) => b.id === newWalletBranch)
      ? newWalletBranch
      : (state.branches[0]?.id ?? '__shared__');

  const toggleSideFee = (fee: string) => {
    setNewBranchSideFees((prev) =>
      prev.includes(fee) ? prev.filter((item) => item !== fee) : [...prev, fee]
    );
  };

  const handleAddBranch = async (e: FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;
    setBusyBranch(true);
    try {
      await addBranch(newBranchName, parseRp(newBranchCash), {
        hasEdc: newBranchHasEdc,
        sideFeeTypes: newBranchSideFees,
      });
      setNewBranchName('');
      setNewBranchCash('');
    } finally {
      setBusyBranch(false);
    }
  };

  const handleAddWallet = async (e: FormEvent) => {
    e.preventDefault();
    if (!newWalletName.trim()) return;
    setBusyWallet(true);
    try {
      await addWallet({
        branchId: selectedWalletBranch === '__shared__' ? null : selectedWalletBranch,
        name: newWalletName.trim(),
        walletType: newWalletType,
        saldoAwal: 0,
      });
      setNewWalletName('');
    } finally {
      setBusyWallet(false);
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
    <section className="space-y-4 sm:space-y-5">
      {/* Dual-Mode Treasury Switcher */}
      <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-snug">
              Mode Operasional Saldo Treasury
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
              Pilih skema saldo sesuai operasional saat ini — dapat diubah kapan saja tanpa hilang
              data
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => void setTreasuryMode('per_branch')}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              state.treasuryMode === 'per_branch'
                ? 'bg-bri-light/60 border-bri-blue ring-2 ring-bri-blue/15'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100/70'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-900">
                Per Loket (Multi-Dompet Terpisah)
              </span>
              {state.treasuryMode === 'per_branch' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-bri-blue text-white text-[9.5px] font-bold">
                  <CheckCircle2 className="w-3 h-3" /> Aktif
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              Setiap loket pegang dompet sendiri (EDC, BRImo, DANA, SeaBank, Istana Payment) +
              Cash &amp; Modal Awal masing-masing.
            </p>
          </button>

          <button
            type="button"
            onClick={() => void setTreasuryMode('shared_central')}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              state.treasuryMode === 'shared_central'
                ? 'bg-bri-light/60 border-bri-blue ring-2 ring-bri-blue/15'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100/70'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-900">
                1 Rekening Sharing Pusat
              </span>
              {state.treasuryMode === 'shared_central' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-bri-blue text-white text-[9.5px] font-bold">
                  <CheckCircle2 className="w-3 h-3" /> Aktif
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              Seluruh cabang berbagi 1 saldo Rekening Pusat terpusat dengan row-locking atomik.
            </p>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-start">
        {/* Kelola Loket & Dompet */}
        <div className="space-y-4 sm:space-y-5">
          <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-4 font-num">
            <div className="flex items-start gap-3 pb-3.5 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-snug">
                  Kelola Daftar Loket / Cabang
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                  Otomatis membuat dompet default (EDC, BRImo, DANA, SeaBank, PPOB)
                </p>
              </div>
            </div>

            <form onSubmit={handleAddBranch} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={newBranchName}
                  onChange={(e) => setNewBranchName(e.target.value)}
                  placeholder="Nama Loket Baru (misal Loket 4 Jaha)"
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

              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newBranchHasEdc}
                    onChange={(e) => setNewBranchHasEdc(e.target.checked)}
                    className="rounded accent-bri-blue"
                  />
                  <span>Punya Mesin EDC BRILink</span>
                </label>

                <div className="flex flex-wrap items-center gap-1">
                  {DEFAULT_SIDE_FEE_OPTIONS.map((fee) => {
                    const active = newBranchSideFees.includes(fee);
                    return (
                      <button
                        key={fee}
                        type="button"
                        onClick={() => toggleSideFee(fee)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-orange-50 text-bri-orange border-orange-300'
                            : 'bg-white text-slate-400 border-slate-200'
                        }`}
                      >
                        + {fee}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={busyBranch}
                className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-bri-navy to-bri-dark hover:opacity-95 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-bri-orange" />
                <span>{busyBranch ? 'Menyimpan...' : 'Tambah Loket + Dompet Default'}</span>
              </button>
            </form>

            <div className="space-y-2.5 pt-1">
              {state.branches.map((b) => {
                const bWallets = state.wallets.filter((w) => w.branchId === b.id && w.isActive);
                return (
                  <div
                    key={b.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-slate-900 truncate">{b.name}</p>
                          <span className="px-1.5 py-0.5 rounded bg-bri-light text-bri-blue text-[9.5px] font-bold shrink-0">
                            {b.hasEdc ? 'EDC' : 'Transfer'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          Cash Awal: {formatRp(b.cashAwal)} • {bWallets.length} dompet
                        </p>
                      </div>
                      {state.branches.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            openConfirm(
                              'Hapus Loket',
                              'Loket ini beserta dompetnya akan dihapus dari daftar aktif. Lanjutkan?',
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

                    {bWallets.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-200/70">
                        {bWallets.map((w) => (
                          <span
                            key={w.id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-600"
                          >
                            <span>{w.name}</span>
                            <button
                              type="button"
                              title={`Hapus dompet ${w.name}`}
                              onClick={() =>
                                openConfirm(
                                  'Nonaktifkan Dompet',
                                  `Nonaktifkan dompet "${w.name}" di ${b.name}?`,
                                  () => {
                                    void deleteWallet(w.id);
                                  }
                                )
                              }
                              className="text-slate-400 hover:text-red-500 cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tambah Dompet Custom */}
          <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
                <WalletIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-snug">
                  Tambah Dompet Custom
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                  Tambah rekening/e-wallet khusus per loket atau dompet sharing pusat
                </p>
              </div>
            </div>

            <form onSubmit={handleAddWallet} className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={selectedWalletBranch}
                  onChange={(e) => setNewWalletBranch(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white text-slate-700"
                >
                  {state.branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                  <option value="__shared__">Sharing Pusat (Semua Loket)</option>
                </select>
                <input
                  type="text"
                  required
                  value={newWalletName}
                  onChange={(e) => setNewWalletName(e.target.value)}
                  placeholder="Nama Dompet (mis. OVO / Mandiri)"
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                />
                <select
                  value={newWalletType}
                  onChange={(e) => setNewWalletType(e.target.value as WalletType)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white text-slate-700"
                >
                  <option value="edc">Mesin EDC</option>
                  <option value="mbanking">M-Banking</option>
                  <option value="ewallet">E-Wallet</option>
                  <option value="ppob">Server PPOB</option>
                  <option value="bank">Rekening Bank</option>
                  <option value="other">Lainnya</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={busyWallet}
                className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-bri-blue hover:bg-bri-dark disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{busyWallet ? 'Menyimpan...' : 'Tambah Dompet'}</span>
              </button>
            </form>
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
                Daftarkan operator kasir terkunci per loket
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
      </div>
    </section>
  );
}
