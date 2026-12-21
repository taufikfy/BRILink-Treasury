export type UserRole = 'owner' | 'admin';

export type TransactionCategory = 'brilink' | 'pulsa';

export type BrilinkTransactionType =
  | 'Tarik Tunai'
  | 'TF. Bank'
  | 'TP. E-Wallet'
  | 'Transaksi Lainnya';

export type PulsaTransactionType =
  | 'Pulsa'
  | 'Data'
  | 'Token / Tagihan'
  | 'Transaksi Lainnya';

export type MutationType = 'setor_ke_pusat' | 'drop_ke_cabang' | 'suntik_pusat';

export type TabId =
  | 'dashboard'
  | 'brilink'
  | 'pulsa'
  | 'mutasi'
  | 'ai-center'
  | 'saldo-awal'
  | 'laporan'
  | 'kelola';

export interface Branch {
  id: string;
  name: string;
  cashAwal: number;
}

export interface AppUser {
  id?: string;
  username: string;
  password: string;
  name: string;
  role: UserRole;
  branchId: string | null;
}

export interface Transaction {
  id: string;
  tanggal: string;
  waktu: string;
  branchId: string;
  user: string;
  kategori: TransactionCategory;
  jenis: string;
  nomor: string;
  nominal?: number;
  feeAgen?: number;
  feeBrilink?: number;
  modal?: number;
  jual?: number;
  keterangan: string;
}

export interface CashMutation {
  id: string;
  tanggal: string;
  waktu: string;
  jenis: MutationType;
  branchId: string | null;
  nominal: number;
  keterangan: string;
  user: string;
}

export interface DailyBranchClosing {
  id: string;
  closingId: string;
  closingDate: string;
  branchId: string | null;
  branchName: string;
  cashAkhir: number;
  omzet: number;
  profitBrilink: number;
  profitPulsa: number;
  totalProfit: number;
  txCount: number;
}

export interface DailyClosing {
  id: string;
  closingDate: string;
  saldoAkhirPusat: number;
  totalCashCabang: number;
  totalSaldoAkhir: number;
  totalOmzet: number;
  profitBrilink: number;
  profitPulsa: number;
  totalProfit: number;
  txCount: number;
  branches: DailyBranchClosing[];
}

export interface AppState {
  tanggalOperasional: string;
  saldoAwalPusat: number;
  verifiedTxIds: string[];
  branches: Branch[];
  users: AppUser[];
  transactions: Transaction[];
  mutations: CashMutation[];
  closings: DailyClosing[];
}

export interface BranchSummary {
  id: string;
  name: string;
  cashAwal: number;
  cashMasuk: number;
  cashKeluar: number;
  cashAkhir: number;
  profit: number;
  txCount: number;
}

export interface AccountingResult {
  saldoPusat: number;
  totalCashAll: number;
  totalSaldoAkhir: number;
  totalProfitAll: number;
  branches: Record<string, BranchSummary>;
}

export interface AnomalyFlag {
  tx: Transaction;
  reasons: string[];
  risk: 'Tinggi' | 'Sedang';
}

export interface MutasiPrefill {
  jenis: MutationType;
  branchId: string;
  nominal: number;
  keterangan: string;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
}
