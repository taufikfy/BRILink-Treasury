import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useAccounting } from '../hooks/useAccounting';
import { useAnomalyEngine } from '../hooks/useAnomalyEngine';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  closeOperationalDayRpc,
  createAdminUserEdge,
  createBranchWithWalletsRpc,
  createWalletDb,
  deleteAdminUserEdge,
  deleteBranchDb,
  deleteTransactionRpc,
  deleteWalletDb,
  fetchClosingArchives,
  fetchOperationalState,
  fetchUserProfile,
  fetchUsersList,
  recordBrilinkTxRpc,
  recordCashMutationRpc,
  recordPulsaTxRpc,
  recordSideIncomeTxRpc,
  setTreasuryModeRpc,
  subscribeToRealtimeChanges,
  updateBranchConfigDb,
  updateOpeningBalancesRpc,
  verifyTransactionDb,
  type RealtimeStatus,
} from '../lib/supabaseService';
import type {
  AccountingResult,
  AnomalyFlag,
  AppState,
  AppUser,
  BrilinkTransactionType,
  MutationType,
  PulsaTransactionType,
  ToastItem,
  TreasuryMode,
  WalletType,
} from '../types/database';
import { getCurrentTimeHHMM, getTodayISO } from '../utils/format';

const STORAGE_KEY = 'brilink_multibranch_ai_v4';
const SESSION_KEY = 'brilink_multibranch_session_v3';

function createEmptyLiveState(): AppState {
  return {
    treasuryMode: 'per_branch',
    tanggalOperasional: getTodayISO(),
    saldoAwalPusat: 0,
    verifiedTxIds: [],
    branches: [],
    wallets: [],
    users: [],
    transactions: [],
    mutations: [],
    closings: [],
  };
}

function createInitialDummyState(): AppState {
  const today = getTodayISO();
  return {
    treasuryMode: 'per_branch',
    tanggalOperasional: today,
    saldoAwalPusat: 42000000,
    verifiedTxIds: [],
    branches: [
      {
        id: 'cab-1',
        name: 'Loket 1 Pasar - Pagelaran',
        cashAwal: 9000000,
        cashDiLuarAwal: 0,
        modalAwal: 22500000,
        hasEdc: true,
        sideFeeTypes: ['Warung', 'Parfum'],
      },
      {
        id: 'cab-2',
        name: 'Loket 2 Bama - Labuan',
        cashAwal: 4500000,
        cashDiLuarAwal: 1000000,
        modalAwal: 15000000,
        hasEdc: true,
        sideFeeTypes: ['Lampu', 'Parfum'],
      },
      {
        id: 'cab-3',
        name: 'Loket 3 Kp. Sawah',
        cashAwal: 13500000,
        cashDiLuarAwal: 0,
        modalAwal: 20500000,
        hasEdc: false,
        sideFeeTypes: ['Warung', 'Parfum'],
      },
    ],
    wallets: [
      { id: 'w-1-edc', branchId: 'cab-1', name: 'EDC BRILink', walletType: 'edc', saldoAwal: 6000000, sortOrder: 1, isActive: true },
      { id: 'w-1-brimo', branchId: 'cab-1', name: 'BRImo', walletType: 'mbanking', saldoAwal: 3500000, sortOrder: 2, isActive: true },
      { id: 'w-1-dana', branchId: 'cab-1', name: 'DANA', walletType: 'ewallet', saldoAwal: 2000000, sortOrder: 3, isActive: true },
      { id: 'w-1-sea', branchId: 'cab-1', name: 'SeaBank', walletType: 'mbanking', saldoAwal: 1500000, sortOrder: 4, isActive: true },
      { id: 'w-1-ppob', branchId: 'cab-1', name: 'Istana Payment', walletType: 'ppob', saldoAwal: 500000, sortOrder: 5, isActive: true },
      { id: 'w-2-edc', branchId: 'cab-2', name: 'EDC BRILink', walletType: 'edc', saldoAwal: 4500000, sortOrder: 1, isActive: true },
      { id: 'w-2-brimo', branchId: 'cab-2', name: 'BRImo', walletType: 'mbanking', saldoAwal: 2500000, sortOrder: 2, isActive: true },
      { id: 'w-2-dana', branchId: 'cab-2', name: 'DANA', walletType: 'ewallet', saldoAwal: 1500000, sortOrder: 3, isActive: true },
      { id: 'w-2-sea', branchId: 'cab-2', name: 'SeaBank', walletType: 'mbanking', saldoAwal: 1000000, sortOrder: 4, isActive: true },
      { id: 'w-3-brimo', branchId: 'cab-3', name: 'BRImo', walletType: 'mbanking', saldoAwal: 4000000, sortOrder: 1, isActive: true },
      { id: 'w-3-dana', branchId: 'cab-3', name: 'DANA', walletType: 'ewallet', saldoAwal: 2000000, sortOrder: 2, isActive: true },
      { id: 'w-3-ppob', branchId: 'cab-3', name: 'Istana Payment', walletType: 'ppob', saldoAwal: 1000000, sortOrder: 3, isActive: true },
    ],
    users: [
      {
        username: 'owner',
        password: 'owner123',
        name: 'Owner BRILink',
        role: 'owner',
        branchId: null,
      },
      {
        username: 'admin1',
        password: 'admin123',
        name: 'Admin Utama',
        role: 'admin',
        branchId: 'cab-1',
      },
      {
        username: 'admin2',
        password: 'admin123',
        name: 'Admin Pasar',
        role: 'admin',
        branchId: 'cab-2',
      },
      {
        username: 'admin3',
        password: 'admin123',
        name: 'Admin Terminal',
        role: 'admin',
        branchId: 'cab-3',
      },
    ],
    transactions: [
      {
        id: 'TX-101',
        tanggal: today,
        waktu: '08:15',
        branchId: 'cab-1',
        user: 'Admin Utama',
        kategori: 'brilink',
        jenis: 'Tarik Tunai',
        nomor: '0123-01-009911-50-2',
        nominal: 1500000,
        feeAgen: 10000,
        feeBrilink: 3000,
        keterangan: 'Tarik tunai ATM BRI',
      },
      {
        id: 'TX-102',
        tanggal: today,
        waktu: '08:40',
        branchId: 'cab-3',
        user: 'Admin Terminal',
        kategori: 'brilink',
        jenis: 'TF. Bank',
        nomor: '7120-01-004422-53-1',
        nominal: 4500000,
        feeAgen: 15000,
        feeBrilink: 3000,
        keterangan: 'Transfer sesama BRI',
      },
      {
        id: 'TX-103',
        tanggal: today,
        waktu: '09:05',
        branchId: 'cab-2',
        user: 'Admin Pasar',
        kategori: 'brilink',
        jenis: 'Tarik Tunai',
        nomor: '0123-01-556677-50-1',
        nominal: 3200000,
        feeAgen: 15000,
        feeBrilink: 3000,
        keterangan: 'Tarik tunai pedagang pasar',
      },
      {
        id: 'TX-104',
        tanggal: today,
        waktu: '09:20',
        branchId: 'cab-2',
        user: 'Admin Pasar',
        kategori: 'brilink',
        jenis: 'TP. E-Wallet',
        nomor: '081234567890',
        nominal: 500000,
        feeAgen: 5000,
        feeBrilink: 1500,
        keterangan: 'Topup DANA',
      },
      {
        id: 'TX-105',
        tanggal: today,
        waktu: '09:21',
        branchId: 'cab-2',
        user: 'Admin Pasar',
        kategori: 'brilink',
        jenis: 'TP. E-Wallet',
        nomor: '081234567890',
        nominal: 500000,
        feeAgen: 5000,
        feeBrilink: 1500,
        keterangan: 'Topup DANA (Indikasi Duplikat)',
      },
      {
        id: 'TX-106',
        tanggal: today,
        waktu: '10:12',
        branchId: 'cab-1',
        user: 'Admin Utama',
        kategori: 'brilink',
        jenis: 'TF. Bank',
        nomor: '0088-01-223344-50-9',
        nominal: 1000000,
        feeAgen: 1000,
        feeBrilink: 3000,
        keterangan: 'Transfer antar bank (Fee Agen Rugi)',
      },
      {
        id: 'PL-107',
        tanggal: today,
        waktu: '11:05',
        branchId: 'cab-3',
        user: 'Admin Terminal',
        kategori: 'pulsa',
        jenis: 'Token / Tagihan',
        nomor: '530011223344',
        modal: 101500,
        jual: 105000,
        keterangan: 'Token PLN 100rb',
      },
      {
        id: 'TX-108',
        tanggal: today,
        waktu: '22:45',
        branchId: 'cab-3',
        user: 'Admin Terminal',
        kategori: 'brilink',
        jenis: 'TF. Bank',
        nomor: '7120-01-998877-53-4',
        nominal: 6500000,
        feeAgen: 20000,
        feeBrilink: 3000,
        keterangan: 'Transfer malam nominal besar',
      },
    ],
    mutations: [],
    closings: [],
  };
}

function loadDemoState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDummyState();
    const parsed = JSON.parse(raw) as AppState;
    return {
      ...parsed,
      treasuryMode: parsed.treasuryMode ?? 'per_branch',
      wallets: parsed.wallets ?? [],
      verifiedTxIds: parsed.verifiedTxIds ?? [],
      mutations: parsed.mutations ?? [],
      closings: parsed.closings ?? [],
    };
  } catch {
    return createInitialDummyState();
  }
}

function loadDemoUser(users: AppUser[]): AppUser | null {
  try {
    const sess = localStorage.getItem(SESSION_KEY);
    if (!sess) return null;
    const parsed = JSON.parse(sess) as { username?: string };
    return users.find((u) => u.username === parsed.username) ?? null;
  } catch {
    return null;
  }
}

interface ConfirmDialogState {
  open: boolean;
  title: string;
  message: string;
  onConfirm: (() => void) | null;
}

interface AuthContextValue {
  state: AppState;
  currentUser: AppUser | null;
  isOwner: boolean;
  authLoading: boolean;
  isPasswordRecovery: boolean;
  syncing: boolean;
  closingsLoading: boolean;
  realtimeStatus: RealtimeStatus;
  accounting: AccountingResult;
  anomalies: AnomalyFlag[];
  isSupabaseReady: boolean;
  toasts: ToastItem[];
  confirmDialog: ConfirmDialogState;
  showToast: (message: string, type?: ToastItem['type']) => void;
  openConfirm: (title: string, message: string, onConfirm: () => void) => void;
  closeConfirm: () => void;
  refreshLiveData: () => Promise<void>;
  ensureClosingsLoaded: (force?: boolean) => Promise<void>;
  login: (identifier: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  updatePassword: (newPassword: string) => Promise<boolean>;
  addBrilinkTx: (payload: {
    branchId: string;
    walletId?: string | null;
    jenis: BrilinkTransactionType;
    nomor: string;
    nominal: number;
    feeAgen: number;
    feeBrilink: number;
    keterangan: string;
  }) => Promise<void>;
  addPulsaTx: (payload: {
    branchId: string;
    walletId?: string | null;
    jenis: PulsaTransactionType;
    nomor: string;
    modal: number;
    jual: number;
    keterangan: string;
  }) => Promise<void>;
  addSideIncomeTx: (payload: {
    branchId: string;
    jenis: string;
    feeAmount: number;
    keterangan: string;
  }) => Promise<void>;
  addMutation: (payload: {
    jenis: MutationType;
    branchId: string | null;
    nominal: number;
    keterangan: string;
    fromWalletId?: string | null;
    toWalletId?: string | null;
  }) => Promise<void>;
  deleteTransaction: (txId: string) => Promise<void>;
  verifyAnomaly: (txId: string) => Promise<void>;
  updateOpeningBalances: (
    saldoAwalPusat: number,
    branchCashMap: Record<string, number>,
    walletBalancesMap?: Record<string, number>,
    branchCashDiLuarMap?: Record<string, number>,
    branchModalAwalMap?: Record<string, number>
  ) => Promise<void>;
  runClosing: () => Promise<void>;
  setTreasuryMode: (mode: TreasuryMode) => Promise<void>;
  resetDemoData: () => void;
  addBranch: (
    name: string,
    cashAwal: number,
    options?: { hasEdc?: boolean; sideFeeTypes?: string[] }
  ) => Promise<void>;
  updateBranchConfig: (
    branchId: string,
    payload: { hasEdc?: boolean; sideFeeTypes?: string[] }
  ) => Promise<void>;
  deleteBranch: (branchId: string) => Promise<void>;
  addWallet: (payload: {
    branchId: string | null;
    name: string;
    walletType: WalletType;
    saldoAwal: number;
  }) => Promise<void>;
  deleteWallet: (walletId: string) => Promise<void>;
  addUser: (payload: {
    name: string;
    username: string;
    password: string;
    branchId: string;
  }) => Promise<boolean>;
  deleteUser: (identifier: string, userId?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() =>
    isSupabaseConfigured ? createEmptyLiveState() : loadDemoState()
  );
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() =>
    isSupabaseConfigured ? null : loadDemoUser(loadDemoState().users)
  );
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [closingsLoading, setClosingsLoading] = useState<boolean>(false);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>(
    isSupabaseConfigured ? 'connecting' : 'demo'
  );
  const [realtimeReconnectKey, setRealtimeReconnectKey] = useState<number>(0);
  const realtimeStatusRef = useRef<RealtimeStatus>(realtimeStatus);
  const opSyncInFlightRef = useRef(false);
  const opSyncQueuedRef = useRef(false);
  const closingsLoadedRef = useRef(false);
  const closingsInFlightRef = useRef(false);

  useEffect(() => {
    realtimeStatusRef.current = realtimeStatus;
  }, [realtimeStatus]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({
    open: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  const accounting = useAccounting(state);
  const anomalies = useAnomalyEngine(state);
  const isOwner = currentUser?.role === 'owner';

  // Persist demo state in localStorage only when running in Local Demo Mode
  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const openConfirm = useCallback((title: string, message: string, onConfirm: () => void) => {
    setConfirmDialog({ open: true, title, message, onConfirm });
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmDialog({ open: false, title: '', message: '', onConfirm: null });
  }, []);

  const loadOperationalState = useCallback(async (): Promise<boolean> => {
    if (!isSupabaseConfigured) return true;
    if (opSyncInFlightRef.current) {
      opSyncQueuedRef.current = true;
      return true;
    }

    opSyncInFlightRef.current = true;
    setSyncing(true);
    let ok = true;
    try {
      do {
        opSyncQueuedRef.current = false;
        const op = await fetchOperationalState();
        setState((prev) => ({
          ...prev,
          treasuryMode: op.treasuryMode,
          tanggalOperasional: op.tanggalOperasional,
          saldoAwalPusat: op.saldoAwalPusat,
          verifiedTxIds: op.verifiedTxIds,
          branches: op.branches,
          wallets: op.wallets,
          transactions: op.transactions,
          mutations: op.mutations,
        }));
      } while (opSyncQueuedRef.current);
    } catch (err) {
      ok = false;
      showToast(
        err instanceof Error ? err.message : 'Gagal menyinkronkan data dari Supabase.',
        'error'
      );
    } finally {
      opSyncInFlightRef.current = false;
      setSyncing(false);
    }
    return ok;
  }, [showToast]);

  const loadUsersList = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const users = await fetchUsersList();
      setState((prev) => ({ ...prev, users }));
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal memuat daftar user dari Supabase.',
        'error'
      );
    }
  }, [showToast]);

  const ensureClosingsLoaded = useCallback(
    async (force = false) => {
      if (!isSupabaseConfigured || !isOwner) return;
      if (!force && (closingsLoadedRef.current || closingsInFlightRef.current)) return;
      if (closingsInFlightRef.current) return;

      closingsInFlightRef.current = true;
      setClosingsLoading(true);
      try {
        const closings = await fetchClosingArchives();
        closingsLoadedRef.current = true;
        setState((prev) => ({ ...prev, closings }));
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Gagal memuat arsip tutup buku dari Supabase.',
          'error'
        );
      } finally {
        closingsInFlightRef.current = false;
        setClosingsLoading(false);
      }
    },
    [isOwner, showToast]
  );

  const loadInitialStateForRole = useCallback(
    async (ownerFlag: boolean) => {
      if (!isSupabaseConfigured) return;
      await Promise.all([
        loadOperationalState(),
        ownerFlag ? loadUsersList() : Promise.resolve(),
      ]);
    },
    [loadOperationalState, loadUsersList]
  );

  const refreshLiveData = useCallback(async () => {
    if (!currentUser || !isSupabaseConfigured) return;
    const ownerFlag = currentUser.role === 'owner';
    const wasDisconnected = realtimeStatusRef.current !== 'live';

    if (wasDisconnected) {
      setRealtimeReconnectKey((k) => k + 1);
    }

    const [opOk] = await Promise.all([
      loadOperationalState(),
      ownerFlag ? loadUsersList() : Promise.resolve(),
      ownerFlag && closingsLoadedRef.current ? ensureClosingsLoaded(true) : Promise.resolve(),
    ]);

    if (opOk) {
      showToast(
        wasDisconnected
          ? 'Data disinkronkan & menyambungkan ulang Realtime...'
          : 'Data berhasil disinkronkan!',
        'success'
      );
    }
  }, [currentUser, loadOperationalState, loadUsersList, ensureClosingsLoaded, showToast]);

  // Bootstrap Supabase Auth session (verified via getUser) & listen for auth changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const hydrateUser = async (userId: string, email?: string) => {
      try {
        const profile = await fetchUserProfile(userId, email);
        if (!active) return;
        setCurrentUser(profile);
        await loadInitialStateForRole(profile.role === 'owner');
      } catch (err) {
        if (!active) return;
        showToast(err instanceof Error ? err.message : 'Gagal memuat profil user.', 'error');
        await supabase?.auth.signOut();
        setCurrentUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    // Server-validated session check with getUser()
    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (!error && data.user) {
        void hydrateUser(data.user.id, data.user.email);
      } else {
        setCurrentUser(null);
        setAuthLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }

      if (event === 'SIGNED_OUT' || !session?.user) {
        closingsLoadedRef.current = false;
        setClosingsLoading(false);
        setCurrentUser(null);
        setIsPasswordRecovery(false);
        setState(createEmptyLiveState());
        setRealtimeStatus('offline');
        setAuthLoading(false);
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'PASSWORD_RECOVERY') {
        const { id, email } = session.user;
        // Defer async DB calls outside onAuthStateChange callback to avoid GoTrue lock contention
        setTimeout(() => {
          if (active) {
            void hydrateUser(id, email);
          }
        }, 0);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadInitialStateForRole, showToast]);

  const currentUserId = currentUser?.id ?? null;
  const currentUserRole = currentUser?.role ?? null;
  const currentUserBranchId = currentUser?.branchId ?? null;

  // Subscribe to Supabase Realtime when logged in (scoped by role & branchId)
  useEffect(() => {
    if (!isSupabaseConfigured || !currentUserId || !currentUserRole) return;
    const ownerFlag = currentUserRole === 'owner';
    const unsubscribe = subscribeToRealtimeChanges({
      isOwner: ownerFlag,
      branchId: currentUserBranchId,
      onOperationalChange: () => {
        void loadOperationalState();
      },
      onClosingsChange: ownerFlag
        ? () => {
            if (closingsLoadedRef.current) {
              void ensureClosingsLoaded(true);
            }
          }
        : undefined,
      onStatusChange: (status) => setRealtimeStatus(status),
    });
    return unsubscribe;
  }, [
    currentUserId,
    currentUserRole,
    currentUserBranchId,
    realtimeReconnectKey,
    loadOperationalState,
    ensureClosingsLoaded,
  ]);

  // Auto-resync & revive Realtime when returning to tab (iOS/Android sleep) or network reconnects
  useEffect(() => {
    if (!isSupabaseConfigured || !currentUserId) return;

    const handleResume = () => {
      if (document.visibilityState === 'hidden') return;
      void loadOperationalState();
      if (realtimeStatusRef.current !== 'live') {
        setRealtimeReconnectKey((k) => k + 1);
      }
    };

    const handleOffline = () => {
      setRealtimeStatus('offline');
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('online', handleResume);
    window.addEventListener('offline', handleOffline);

    return () => {
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('online', handleResume);
      window.removeEventListener('offline', handleOffline);
    };
  }, [currentUserId, loadOperationalState]);

  const login = useCallback(
    async (identifier: string, password: string): Promise<boolean> => {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: identifier.trim().toLowerCase(),
          password,
        });
        if (error || !data.user) {
          showToast(error?.message || 'Email atau password salah!', 'error');
          return false;
        }
        try {
          const profile = await fetchUserProfile(data.user.id, data.user.email);
          setCurrentUser(profile);
          await loadInitialStateForRole(profile.role === 'owner');
          showToast(`Selamat datang, ${profile.name}!`, 'success');
          return true;
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Profil user belum tersedia.', 'error');
          await supabase.auth.signOut();
          return false;
        }
      }

      // Local Demo Mode login
      const found = state.users.find(
        (u) => u.username === identifier.trim() && u.password === password
      );
      if (!found) {
        showToast('Username atau password salah!', 'error');
        return false;
      }
      setCurrentUser(found);
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify({ username: found.username }));
      } catch {
        // ignore
      }
      showToast(`Selamat datang, ${found.name}!`, 'success');
      return true;
    },
    [state.users, loadInitialStateForRole, showToast]
  );

  const logout = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      closingsLoadedRef.current = false;
      setClosingsLoading(false);
      setCurrentUser(null);
      setIsPasswordRecovery(false);
      setState(createEmptyLiveState());
      setRealtimeStatus('offline');
      return;
    }

    setCurrentUser(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const requestPasswordReset = useCallback(
    async (email: string): Promise<boolean> => {
      if (!isSupabaseConfigured || !supabase) {
        showToast('Reset password hanya tersedia pada mode Supabase Auth.', 'info');
        return false;
      }
      const redirectTo = `${window.location.origin}/update-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo,
      });
      if (error) {
        showToast(error.message || 'Gagal mengirim email reset password.', 'error');
        return false;
      }
      showToast('Link reset password telah dikirim ke email Anda.', 'success');
      return true;
    },
    [showToast]
  );

  const updatePassword = useCallback(
    async (newPassword: string): Promise<boolean> => {
      if (!isSupabaseConfigured || !supabase) {
        showToast('Ubah password hanya tersedia pada mode Supabase Auth.', 'info');
        return false;
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        showToast(error.message || 'Gagal mengubah password.', 'error');
        return false;
      }
      setIsPasswordRecovery(false);
      showToast('Password berhasil diperbarui!', 'success');
      return true;
    },
    [showToast]
  );

  const addBrilinkTx = useCallback(
    async (payload: {
      branchId: string;
      walletId?: string | null;
      jenis: BrilinkTransactionType;
      nomor: string;
      nominal: number;
      feeAgen: number;
      feeBrilink: number;
      keterangan: string;
    }) => {
      if (!currentUser) return;
      const effectiveBranchId = isOwner
        ? payload.branchId
        : (currentUser.branchId ?? payload.branchId);

      if (isSupabaseConfigured && currentUser.id) {
        try {
          await recordBrilinkTxRpc({
            branchId: effectiveBranchId,
            userId: currentUser.id,
            walletId: payload.walletId ?? null,
            jenis: payload.jenis,
            nomor: payload.nomor,
            nominal: payload.nominal,
            feeAgen: payload.feeAgen,
            feeBrilink: payload.feeBrilink,
            keterangan: payload.keterangan,
          });
          await loadOperationalState();
          showToast('Transaksi BRILink tersimpan & saldo tersinkron!', 'success');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal menyimpan transaksi.', 'error');
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        transactions: [
          {
            id: `TX-${Date.now().toString().slice(-5)}`,
            tanggal: prev.tanggalOperasional,
            waktu: getCurrentTimeHHMM(),
            branchId: effectiveBranchId,
            walletId: payload.walletId ?? null,
            user: currentUser.name,
            kategori: 'brilink',
            jenis: payload.jenis,
            nomor: payload.nomor,
            nominal: payload.nominal,
            feeAgen: payload.feeAgen,
            feeBrilink: payload.feeBrilink,
            keterangan: payload.keterangan,
          },
          ...prev.transactions,
        ],
      }));
      showToast('Transaksi BRILink berhasil disimpan!', 'success');
    },
    [currentUser, isOwner, loadOperationalState, showToast]
  );

  const addPulsaTx = useCallback(
    async (payload: {
      branchId: string;
      walletId?: string | null;
      jenis: PulsaTransactionType;
      nomor: string;
      modal: number;
      jual: number;
      keterangan: string;
    }) => {
      if (!currentUser) return;
      const effectiveBranchId = isOwner
        ? payload.branchId
        : (currentUser.branchId ?? payload.branchId);

      if (isSupabaseConfigured && currentUser.id) {
        try {
          await recordPulsaTxRpc({
            branchId: effectiveBranchId,
            userId: currentUser.id,
            walletId: payload.walletId ?? null,
            jenis: payload.jenis,
            nomor: payload.nomor,
            modal: payload.modal,
            jual: payload.jual,
            keterangan: payload.keterangan,
          });
          await loadOperationalState();
          showToast('Transaksi Pulsa/PPOB tersimpan & saldo tersinkron!', 'success');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal menyimpan transaksi.', 'error');
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        transactions: [
          {
            id: `PL-${Date.now().toString().slice(-5)}`,
            tanggal: prev.tanggalOperasional,
            waktu: getCurrentTimeHHMM(),
            branchId: effectiveBranchId,
            walletId: payload.walletId ?? null,
            user: currentUser.name,
            kategori: 'pulsa',
            jenis: payload.jenis,
            nomor: payload.nomor,
            modal: payload.modal,
            jual: payload.jual,
            keterangan: payload.keterangan,
          },
          ...prev.transactions,
        ],
      }));
      showToast('Transaksi Pulsa/PPOB berhasil disimpan!', 'success');
    },
    [currentUser, isOwner, loadOperationalState, showToast]
  );

  const addSideIncomeTx = useCallback(
    async (payload: {
      branchId: string;
      jenis: string;
      feeAmount: number;
      keterangan: string;
    }) => {
      if (!currentUser) return;
      const effectiveBranchId = isOwner
        ? payload.branchId
        : (currentUser.branchId ?? payload.branchId);

      if (isSupabaseConfigured && currentUser.id) {
        try {
          await recordSideIncomeTxRpc({
            branchId: effectiveBranchId,
            jenis: payload.jenis,
            feeAmount: payload.feeAmount,
            keterangan: payload.keterangan,
          });
          await loadOperationalState();
          showToast(`Fee ${payload.jenis} berhasil dicatat!`, 'success');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal menyimpan fee sampingan.', 'error');
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        transactions: [
          {
            id: `SP-${Date.now().toString().slice(-5)}`,
            tanggal: prev.tanggalOperasional,
            waktu: getCurrentTimeHHMM(),
            branchId: effectiveBranchId,
            user: currentUser.name,
            kategori: 'sampingan',
            jenis: payload.jenis,
            nomor: '',
            nominal: payload.feeAmount,
            feeAgen: payload.feeAmount,
            feeBrilink: 0,
            keterangan: payload.keterangan,
          },
          ...prev.transactions,
        ],
      }));
      showToast(`Fee ${payload.jenis} berhasil dicatat!`, 'success');
    },
    [currentUser, isOwner, loadOperationalState, showToast]
  );

  const addMutation = useCallback(
    async (payload: {
      jenis: MutationType;
      branchId: string | null;
      nominal: number;
      keterangan: string;
      fromWalletId?: string | null;
      toWalletId?: string | null;
    }) => {
      if (!currentUser) return;
      if (payload.jenis === 'suntik_pusat' && !isOwner) {
        showToast('Akses ditolak! Khusus Owner.', 'error');
        return;
      }

      const effectiveBranchId =
        payload.jenis === 'suntik_pusat' && !payload.branchId
          ? null
          : isOwner
            ? payload.branchId
            : currentUser.branchId;

      if (isSupabaseConfigured && currentUser.id) {
        try {
          await recordCashMutationRpc({
            branchId: effectiveBranchId,
            userId: currentUser.id,
            jenis: payload.jenis,
            nominal: payload.nominal,
            keterangan: payload.keterangan,
            fromWalletId: payload.fromWalletId ?? null,
            toWalletId: payload.toWalletId ?? null,
          });
          await loadOperationalState();
          showToast('Mutasi kas/dompet tersimpan & tersinkron!', 'success');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal mencatat mutasi kas.', 'error');
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        mutations: [
          {
            id: `MT-${Date.now().toString().slice(-5)}`,
            tanggal: prev.tanggalOperasional,
            waktu: getCurrentTimeHHMM(),
            jenis: payload.jenis,
            branchId: effectiveBranchId,
            fromWalletId: payload.fromWalletId ?? null,
            toWalletId: payload.toWalletId ?? null,
            nominal: payload.nominal,
            keterangan: payload.keterangan,
            user: currentUser.name,
          },
          ...prev.mutations,
        ],
      }));
      showToast('Mutasi kas berhasil dicatat!', 'success');
    },
    [currentUser, isOwner, loadOperationalState, showToast]
  );

  const deleteTransaction = useCallback(
    async (txId: string) => {
      if (!isOwner) return;
      if (isSupabaseConfigured) {
        try {
          await deleteTransactionRpc(txId);
          await loadOperationalState();
          showToast('Transaksi dihapus & saldo otomatis dikembalikan.', 'info');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal menghapus transaksi.', 'error');
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((t) => t.id !== txId),
      }));
      showToast('Transaksi dihapus.', 'info');
    },
    [isOwner, loadOperationalState, showToast]
  );

  const verifyAnomaly = useCallback(
    async (txId: string) => {
      if (isSupabaseConfigured) {
        try {
          await verifyTransactionDb(txId);
          await loadOperationalState();
          showToast('Transaksi ditandai Aman (Verified).', 'success');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal memverifikasi transaksi.', 'error');
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        verifiedTxIds: prev.verifiedTxIds.includes(txId)
          ? prev.verifiedTxIds
          : [...prev.verifiedTxIds, txId],
      }));
      showToast('Transaksi ditandai Aman (Verified).', 'success');
    },
    [loadOperationalState, showToast]
  );

  const updateOpeningBalances = useCallback(
    async (
      saldoAwalPusat: number,
      branchCashMap: Record<string, number>,
      walletBalancesMap: Record<string, number> = {},
      branchCashDiLuarMap: Record<string, number> = {},
      branchModalAwalMap: Record<string, number> = {}
    ) => {
      if (isSupabaseConfigured) {
        try {
          await updateOpeningBalancesRpc(
            saldoAwalPusat,
            branchCashMap,
            walletBalancesMap,
            branchCashDiLuarMap,
            branchModalAwalMap
          );
          await loadOperationalState();
          showToast('Saldo awal & dompet berhasil diperbarui di Supabase!', 'success');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal memperbarui saldo awal.', 'error');
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        saldoAwalPusat,
        branches: prev.branches.map((b) => ({
          ...b,
          cashAwal: branchCashMap[b.id] ?? b.cashAwal,
          cashDiLuarAwal: branchCashDiLuarMap[b.id] ?? b.cashDiLuarAwal,
          modalAwal: branchModalAwalMap[b.id] ?? b.modalAwal,
        })),
        wallets: prev.wallets.map((w) => ({
          ...w,
          saldoAwal: walletBalancesMap[w.id] ?? w.saldoAwal,
        })),
      }));
      showToast('Saldo awal berhasil diperbarui!', 'success');
    },
    [loadOperationalState, showToast]
  );

  const runClosing = useCallback(async () => {
    if (isSupabaseConfigured) {
      try {
        await closeOperationalDayRpc();
        await Promise.all([loadOperationalState(), ensureClosingsLoaded(true)]);
        showToast('Tutup buku selesai! Saldo awal hari baru tersimpan di Supabase.', 'success');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal menjalankan tutup buku.', 'error');
      }
      return;
    }

    setState((prev) => {
      let totalOmzet = 0;
      let profitBrilink = 0;
      let profitPulsa = 0;
      let profitSampingan = 0;

      const branchTotals: Record<
        string,
        {
          omzet: number;
          profitBrilink: number;
          profitPulsa: number;
          profitSampingan: number;
          txCount: number;
        }
      > = {};

      prev.transactions.forEach((tx) => {
        const nom =
          tx.kategori === 'brilink'
            ? (tx.nominal ?? 0)
            : tx.kategori === 'pulsa'
              ? (tx.jual ?? 0)
              : (tx.feeAgen ?? tx.nominal ?? 0);
        const pBri =
          tx.kategori === 'brilink' ? (tx.feeAgen ?? 0) - (tx.feeBrilink ?? 0) : 0;
        const pPulsa = tx.kategori === 'pulsa' ? (tx.jual ?? 0) - (tx.modal ?? 0) : 0;
        const pSamp = tx.kategori === 'sampingan' ? (tx.feeAgen ?? tx.nominal ?? 0) : 0;

        totalOmzet += nom;
        profitBrilink += pBri;
        profitPulsa += pPulsa;
        profitSampingan += pSamp;

        if (!branchTotals[tx.branchId]) {
          branchTotals[tx.branchId] = {
            omzet: 0,
            profitBrilink: 0,
            profitPulsa: 0,
            profitSampingan: 0,
            txCount: 0,
          };
        }
        branchTotals[tx.branchId].omzet += nom;
        branchTotals[tx.branchId].profitBrilink += pBri;
        branchTotals[tx.branchId].profitPulsa += pPulsa;
        branchTotals[tx.branchId].profitSampingan += pSamp;
        branchTotals[tx.branchId].txCount += 1;
      });

      const closingId = `CL-${Date.now()}`;
      const newClosing = {
        id: closingId,
        closingDate: prev.tanggalOperasional,
        saldoAkhirPusat: accounting.saldoPusat,
        totalDigitalAkhir: accounting.totalDigitalAll,
        totalCashCabang: accounting.totalCashAll + accounting.totalCashDiLuarAll,
        totalSaldoAkhir: accounting.totalSaldoAkhir,
        totalOmzet,
        profitBrilink,
        profitPulsa,
        profitSampingan,
        totalProfit: profitBrilink + profitPulsa + profitSampingan,
        txCount: prev.transactions.length,
        branches: prev.branches.map((b) => {
          const bt = branchTotals[b.id] ?? {
            omzet: 0,
            profitBrilink: 0,
            profitPulsa: 0,
            profitSampingan: 0,
            txCount: 0,
          };
          const bs = accounting.branches[b.id];
          return {
            id: `${closingId}-${b.id}`,
            closingId,
            closingDate: prev.tanggalOperasional,
            branchId: b.id,
            branchName: b.name,
            cashAkhir: (bs?.cashAkhir ?? b.cashAwal) + (bs?.cashDiLuarAkhir ?? b.cashDiLuarAwal),
            totalDigitalAkhir: bs?.totalDigitalAkhir ?? 0,
            omzet: bt.omzet,
            profitBrilink: bt.profitBrilink,
            profitPulsa: bt.profitPulsa,
            profitSampingan: bt.profitSampingan,
            totalProfit: bt.profitBrilink + bt.profitPulsa + bt.profitSampingan,
            txCount: bt.txCount,
          };
        }),
      };

      return {
        ...prev,
        saldoAwalPusat: accounting.saldoPusat,
        wallets: prev.wallets.map((w) => ({
          ...w,
          saldoAwal: accounting.wallets[w.id]?.saldoAkhir ?? w.saldoAwal,
        })),
        branches: prev.branches.map((b) => {
          const bs = accounting.branches[b.id];
          return {
            ...b,
            cashAwal: bs?.cashAkhir ?? b.cashAwal,
            cashDiLuarAwal: bs?.cashDiLuarAkhir ?? b.cashDiLuarAwal,
            modalAwal: bs?.totalAsetCabang ?? b.modalAwal,
          };
        }),
        transactions: [],
        mutations: [],
        verifiedTxIds: [],
        closings: [newClosing, ...prev.closings],
        tanggalOperasional: getTodayISO(),
      };
    });
    showToast('Tutup buku selesai! Laporan harian diarsipkan & saldo awal ditetapkan.', 'success');
  }, [accounting, loadOperationalState, ensureClosingsLoaded, showToast]);

  const setTreasuryMode = useCallback(
    async (mode: TreasuryMode) => {
      if (!isOwner) return;
      if (isSupabaseConfigured) {
        try {
          await setTreasuryModeRpc(mode);
          await loadOperationalState();
          showToast(
            mode === 'per_branch'
              ? 'Mode Treasury: Per Loket (Multi-Dompet Terpisah) aktif!'
              : 'Mode Treasury: 1 Rekening Sharing Pusat aktif!',
            'success'
          );
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal mengubah mode treasury.', 'error');
        }
        return;
      }

      setState((prev) => ({ ...prev, treasuryMode: mode }));
      showToast(
        mode === 'per_branch'
          ? 'Mode Treasury: Per Loket (Terpisah) aktif!'
          : 'Mode Treasury: 1 Rekening Sharing Pusat aktif!',
        'success'
      );
    },
    [isOwner, loadOperationalState, showToast]
  );

  const resetDemoData = useCallback(() => {
    if (isSupabaseConfigured) return;
    const fresh = createInitialDummyState();
    setState(fresh);
    showToast('Data demo berhasil direset.', 'info');
  }, [showToast]);

  const addBranch = useCallback(
    async (
      name: string,
      cashAwal: number,
      options?: { hasEdc?: boolean; sideFeeTypes?: string[] }
    ) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const hasEdc = options?.hasEdc ?? true;
      const sideFeeTypes = options?.sideFeeTypes ?? ['Warung', 'Parfum'];

      if (isSupabaseConfigured) {
        try {
          await createBranchWithWalletsRpc({
            name: trimmed,
            cashAwal,
            hasEdc,
            sideFeeTypes,
          });
          await loadOperationalState();
          showToast(`Cabang "${trimmed}" + dompet default berhasil ditambahkan!`, 'success');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal menambah cabang.', 'error');
        }
        return;
      }

      const branchId = `cab-${Date.now().toString().slice(-4)}`;
      const defaultWallets = [
        ...(hasEdc
          ? [{ id: `w-${branchId}-edc`, branchId, name: 'EDC BRILink', walletType: 'edc' as const, saldoAwal: 0, sortOrder: 1, isActive: true }]
          : []),
        { id: `w-${branchId}-brimo`, branchId, name: 'BRImo', walletType: 'mbanking' as const, saldoAwal: 0, sortOrder: 2, isActive: true },
        { id: `w-${branchId}-dana`, branchId, name: 'DANA', walletType: 'ewallet' as const, saldoAwal: 0, sortOrder: 3, isActive: true },
        { id: `w-${branchId}-sea`, branchId, name: 'SeaBank', walletType: 'mbanking' as const, saldoAwal: 0, sortOrder: 4, isActive: true },
        { id: `w-${branchId}-ppob`, branchId, name: 'Istana Payment', walletType: 'ppob' as const, saldoAwal: 0, sortOrder: 5, isActive: true },
      ];
      setState((prev) => ({
        ...prev,
        branches: [
          ...prev.branches,
          {
            id: branchId,
            name: trimmed,
            cashAwal,
            cashDiLuarAwal: 0,
            modalAwal: cashAwal,
            hasEdc,
            sideFeeTypes,
          },
        ],
        wallets: [...prev.wallets, ...defaultWallets],
      }));
      showToast(`Cabang "${trimmed}" berhasil ditambahkan!`, 'success');
    },
    [loadOperationalState, showToast]
  );

  const updateBranchConfig = useCallback(
    async (branchId: string, payload: { hasEdc?: boolean; sideFeeTypes?: string[] }) => {
      if (!isOwner) return;
      if (isSupabaseConfigured) {
        try {
          await updateBranchConfigDb(branchId, payload);
          await loadOperationalState();
          showToast('Pengaturan loket diperbarui.', 'success');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal memperbarui loket.', 'error');
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        branches: prev.branches.map((b) =>
          b.id === branchId
            ? {
                ...b,
                hasEdc: payload.hasEdc ?? b.hasEdc,
                sideFeeTypes: payload.sideFeeTypes ?? b.sideFeeTypes,
              }
            : b
        ),
      }));
      showToast('Pengaturan loket diperbarui.', 'success');
    },
    [isOwner, loadOperationalState, showToast]
  );

  const deleteBranch = useCallback(
    async (branchId: string) => {
      if (isSupabaseConfigured) {
        try {
          await deleteBranchDb(branchId);
          await loadOperationalState();
          showToast('Cabang dihapus.', 'info');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal menghapus cabang.', 'error');
        }
        return;
      }

      setState((prev) => {
        if (prev.branches.length <= 1) return prev;
        return {
          ...prev,
          branches: prev.branches.filter((b) => b.id !== branchId),
          wallets: prev.wallets.filter((w) => w.branchId !== branchId),
        };
      });
      showToast('Cabang dihapus.', 'info');
    },
    [loadOperationalState, showToast]
  );

  const addWallet = useCallback(
    async (payload: {
      branchId: string | null;
      name: string;
      walletType: WalletType;
      saldoAwal: number;
    }) => {
      if (!isOwner || !payload.name.trim()) return;
      if (isSupabaseConfigured) {
        try {
          await createWalletDb(payload);
          await loadOperationalState();
          showToast(`Dompet "${payload.name.trim()}" berhasil ditambahkan!`, 'success');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal menambah dompet.', 'error');
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        wallets: [
          ...prev.wallets,
          {
            id: `w-${Date.now().toString().slice(-5)}`,
            branchId: payload.branchId,
            name: payload.name.trim(),
            walletType: payload.walletType,
            saldoAwal: payload.saldoAwal,
            sortOrder: prev.wallets.length + 1,
            isActive: true,
          },
        ],
      }));
      showToast(`Dompet "${payload.name.trim()}" berhasil ditambahkan!`, 'success');
    },
    [isOwner, loadOperationalState, showToast]
  );

  const deleteWallet = useCallback(
    async (walletId: string) => {
      if (!isOwner) return;
      if (isSupabaseConfigured) {
        try {
          await deleteWalletDb(walletId);
          await loadOperationalState();
          showToast('Dompet dinonaktifkan.', 'info');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal menghapus dompet.', 'error');
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        wallets: prev.wallets.filter((w) => w.id !== walletId),
      }));
      showToast('Dompet dihapus.', 'info');
    },
    [isOwner, loadOperationalState, showToast]
  );

  const addUser = useCallback(
    async (payload: {
      name: string;
      username: string;
      password: string;
      branchId: string;
    }): Promise<boolean> => {
      if (isSupabaseConfigured) {
        try {
          await createAdminUserEdge({
            fullName: payload.name,
            email: payload.username,
            password: payload.password,
            branchId: payload.branchId,
          });
          await loadUsersList();
          showToast(`Akun Admin "${payload.username}" berhasil dibuat di Supabase Auth!`, 'success');
          return true;
        } catch (err) {
          showToast(
            err instanceof Error
              ? err.message
              : 'Gagal membuat Admin. Pastikan Edge Function manage-admin-user sudah di-deploy.',
            'error'
          );
          return false;
        }
      }

      const cleanUsername = payload.username.trim().toLowerCase();
      if (state.users.some((u) => u.username === cleanUsername)) {
        showToast('Username sudah digunakan!', 'error');
        return false;
      }
      setState((prev) => ({
        ...prev,
        users: [
          ...prev.users,
          {
            username: cleanUsername,
            password: payload.password,
            name: payload.name.trim(),
            role: 'admin',
            branchId: payload.branchId,
          },
        ],
      }));
      showToast(`Admin "${cleanUsername}" berhasil ditambahkan!`, 'success');
      return true;
    },
    [state.users, loadUsersList, showToast]
  );

  const deleteUser = useCallback(
    async (identifier: string, userId?: string) => {
      if (isSupabaseConfigured) {
        if (!userId) return;
        try {
          await deleteAdminUserEdge(userId);
          await loadUsersList();
          showToast('User admin dihapus dari Supabase Auth.', 'info');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gagal menghapus user admin.', 'error');
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u.username !== identifier || u.role === 'owner'),
      }));
      showToast('User admin dihapus.', 'info');
    },
    [loadUsersList, showToast]
  );

  return (
    <AuthContext.Provider
      value={{
        state,
        currentUser,
        isOwner,
        authLoading,
        isPasswordRecovery,
        syncing,
        closingsLoading,
        realtimeStatus,
        accounting,
        anomalies,
        isSupabaseReady: isSupabaseConfigured,
        toasts,
        confirmDialog,
        showToast,
        openConfirm,
        closeConfirm,
        refreshLiveData,
        ensureClosingsLoaded,
        login,
        logout,
        requestPasswordReset,
        updatePassword,
        addBrilinkTx,
        addPulsaTx,
        addSideIncomeTx,
        addMutation,
        deleteTransaction,
        verifyAnomaly,
        updateOpeningBalances,
        runClosing,
        setTreasuryMode,
        resetDemoData,
        addBranch,
        updateBranchConfig,
        deleteBranch,
        addWallet,
        deleteWallet,
        addUser,
        deleteUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
