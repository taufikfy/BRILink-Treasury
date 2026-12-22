export type UserRole = 'owner' | 'admin';

export type TreasuryMode = 'per_branch' | 'shared_central';

export type WalletType = 'edc' | 'mbanking' | 'ewallet' | 'ppob' | 'bank' | 'other';

export type TransactionCategory = 'brilink' | 'pulsa' | 'sampingan';

export type BrilinkTransactionType =
  | 'Tarik Kartu'
  | 'Tarik M-Banking'
  | 'Tarik E-Wallet'
  | 'Tarik Tunai'
  | 'TF. BRI'
  | 'TF. Bank Lain'
  | 'TF. Bank'
  | 'TP. E-Wallet'
  | 'BRIVA'
  | 'Tagihan Cicilan'
  | 'Numpang TF'
  | 'Fee BRILink'
  | 'Transaksi Lainnya';

export type PulsaTransactionType =
  | 'Pulsa'
  | 'Data Paket'
  | 'Data'
  | 'Token Listrik'
  | 'Tagihan Listrik'
  | 'Paket TV'
  | 'Token / Tagihan'
  | 'Transaksi Lainnya';

export type SideFeeType = 'Warung' | 'Parfum' | 'Lampu' | string;

export type MutationType =
  | 'setor_ke_pusat'
  | 'drop_ke_cabang'
  | 'suntik_pusat'
  | 'transfer_dompet'
  | 'cash_di_luar_keluar'
  | 'cash_di_luar_masuk';

export type TabId =
  | 'dashboard'
  | 'brilink'
  | 'pulsa'
  | 'mutasi'
  | 'ai-center'
  | 'saldo-awal'
  | 'laporan'
  | 'kelola';

export interface Wallet {
  id: string;
  branchId: string | null; // null = shared central wallet
  name: string;
  walletType: WalletType;
  saldoAwal: number;
  sortOrder: number;
  isActive: boolean;
}

export interface Branch {
  id: string;
  name: string;
  cashAwal: number;
  cashDiLuarAwal: number;
  modalAwal: number;
  hasEdc: boolean;
  sideFeeTypes: string[];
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
  walletId?: string | null;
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
  fromWalletId?: string | null;
  toWalletId?: string | null;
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
  totalDigitalAkhir: number;
  omzet: number;
  profitBrilink: number;
  profitPulsa: number;
  profitSampingan: number;
  totalProfit: number;
  txCount: number;
}

export interface DailyClosing {
  id: string;
  closingDate: string;
  saldoAkhirPusat: number;
  totalDigitalAkhir: number;
  totalCashCabang: number;
  totalSaldoAkhir: number;
  totalOmzet: number;
  profitBrilink: number;
  profitPulsa: number;
  profitSampingan: number;
  totalProfit: number;
  txCount: number;
  branches: DailyBranchClosing[];
}

export interface AppState {
  treasuryMode: TreasuryMode;
  tanggalOperasional: string;
  saldoAwalPusat: number;
  verifiedTxIds: string[];
  branches: Branch[];
  wallets: Wallet[];
  users: AppUser[];
  transactions: Transaction[];
  mutations: CashMutation[];
  closings: DailyClosing[];
}

export interface WalletSummary {
  id: string;
  branchId: string | null;
  name: string;
  walletType: WalletType;
  saldoAwal: number;
  masuk: number;
  keluar: number;
  saldoAkhir: number;
  sortOrder: number;
}

export interface BranchSummary {
  id: string;
  name: string;
  hasEdc: boolean;
  sideFeeTypes: string[];
  cashAwal: number;
  cashMasuk: number;
  cashKeluar: number;
  cashAkhir: number;
  cashDiLuarAwal: number;
  cashDiLuarAkhir: number;
  modalAwal: number;
  wallets: WalletSummary[];
  totalDigitalAkhir: number;
  totalAsetCabang: number;
  profitBrilink: number;
  profitPulsa: number;
  profitSampingan: number;
  feeAgenBrilink: number;
  minusBank: number;
  sideFeeBreakdown: Record<string, number>;
  profit: number;
  txCount: number;
}

export interface AccountingResult {
  treasuryMode: TreasuryMode;
  saldoPusat: number;
  totalWalletsAll: number;
  totalDigitalAll: number;
  totalCashAll: number;
  totalCashDiLuarAll: number;
  totalSaldoAkhir: number;
  totalProfitAll: number;
  totalProfitBrilink: number;
  totalProfitPulsa: number;
  totalProfitSampingan: number;
  totalMinusBankAll: number;
  wallets: Record<string, WalletSummary>;
  sharedWallets: WalletSummary[];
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
  fromWalletId?: string | null;
  toWalletId?: string | null;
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
