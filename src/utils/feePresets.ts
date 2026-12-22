import type {
  BrilinkTransactionType,
  PulsaTransactionType,
  Wallet,
} from '../types/database';

export interface FeeEstimate {
  feeAgen: number;
  feeBrilink: number;
}

export const BRILINK_TX_TYPES: BrilinkTransactionType[] = [
  'Tarik Kartu',
  'Tarik M-Banking',
  'Tarik E-Wallet',
  'TF. BRI',
  'TF. Bank Lain',
  'TP. E-Wallet',
  'BRIVA',
  'Tagihan Cicilan',
  'Numpang TF',
  'Fee BRILink',
];

export const PULSA_TX_TYPES: PulsaTransactionType[] = [
  'Pulsa',
  'Data Paket',
  'Token Listrik',
  'Tagihan Listrik',
  'Paket TV',
  'Transaksi Lainnya',
];

export const DEFAULT_SIDE_FEE_OPTIONS = ['Warung', 'Parfum', 'Lampu'] as const;

export const TARIK_TYPES = new Set<string>([
  'Tarik Tunai',
  'Tarik Kartu',
  'Tarik M-Banking',
  'Tarik E-Wallet',
]);

export function isTarikType(jenis: string): boolean {
  return TARIK_TYPES.has(jenis);
}

export const QUICK_BRILINK_NOMINALS = [
  { label: '100rb', value: 100000 },
  { label: '200rb', value: 200000 },
  { label: '300rb', value: 300000 },
  { label: '500rb', value: 500000 },
  { label: '1jt', value: 1000000 },
  { label: '2jt', value: 2000000 },
] as const;

/**
 * Memilih dompet default paling cocok berdasarkan jenis transaksi client.
 */
export function suggestWalletForBrilinkType(
  jenis: BrilinkTransactionType,
  wallets: Wallet[]
): string | null {
  if (wallets.length === 0) return null;
  const findBy = (pred: (w: Wallet) => boolean) => wallets.find(pred)?.id ?? null;

  if (jenis === 'Tarik Kartu' || jenis === 'Fee BRILink') {
    return (
      findBy((w) => w.walletType === 'edc') ??
      findBy((w) => w.name.toLowerCase().includes('edc')) ??
      wallets[0].id
    );
  }
  if (jenis === 'Tarik M-Banking' || jenis === 'TF. BRI' || jenis === 'BRIVA' || jenis === 'Numpang TF') {
    return (
      findBy((w) => w.name.toLowerCase().includes('brimo')) ??
      findBy((w) => w.walletType === 'edc') ??
      findBy((w) => w.walletType === 'mbanking') ??
      wallets[0].id
    );
  }
  if (jenis === 'TF. Bank Lain') {
    return (
      findBy((w) => w.name.toLowerCase().includes('seabank')) ??
      findBy((w) => w.name.toLowerCase().includes('brimo')) ??
      findBy((w) => w.walletType === 'mbanking') ??
      wallets[0].id
    );
  }
  if (jenis === 'Tarik E-Wallet' || jenis === 'TP. E-Wallet') {
    return (
      findBy((w) => w.walletType === 'ewallet') ??
      findBy((w) => w.name.toLowerCase().includes('dana')) ??
      wallets[0].id
    );
  }
  if (jenis === 'Tagihan Cicilan') {
    return (
      findBy((w) => w.walletType === 'ppob') ??
      findBy((w) => w.walletType === 'edc') ??
      wallets[0].id
    );
  }
  return wallets[0].id;
}

export function suggestWalletForPulsa(wallets: Wallet[]): string | null {
  if (wallets.length === 0) return null;
  return (
    wallets.find((w) => w.walletType === 'ppob')?.id ??
    wallets.find((w) => w.name.toLowerCase().includes('istana'))?.id ??
    wallets[0].id
  );
}

/**
 * Menghitung estimasi Fee Agen & Minus Bank (Fee BRILink) berdasarkan nominal & jenis transaksi.
 * Tetap dapat diubah manual oleh kasir di form kapan saja.
 */
export function calculateSuggestedBrilinkFees(
  nominal: number,
  jenis: BrilinkTransactionType
): FeeEstimate {
  if (nominal <= 0) {
    return { feeAgen: 0, feeBrilink: 0 };
  }

  if (jenis === 'Fee BRILink') {
    return { feeAgen: nominal, feeBrilink: 0 };
  }

  if (jenis === 'Transaksi Lainnya' || jenis === 'Numpang TF') {
    return { feeAgen: 5000, feeBrilink: 0 };
  }

  const feeBrilink =
    jenis === 'TF. Bank Lain'
      ? 2500
      : jenis === 'Tarik Kartu' || jenis === 'Tarik Tunai' || jenis === 'BRIVA'
        ? 3000
        : jenis === 'TP. E-Wallet'
          ? 1500
          : 0;

  let feeAgen = 5000;
  if (nominal > 5000000) {
    feeAgen = 20000;
  } else if (nominal > 3000000) {
    feeAgen = 15000;
  } else if (nominal > 1000000) {
    feeAgen = 10000;
  } else if (nominal >= 500000) {
    feeAgen = 8000;
  } else if (nominal < 100000) {
    feeAgen = 3000;
  } else {
    feeAgen = 5000;
  }

  return { feeAgen, feeBrilink };
}

export interface PulsaQuickPreset {
  label: string;
  jenis: PulsaTransactionType;
  modal: number;
  jual: number;
  keterangan: string;
}

export const QUICK_PULSA_PRESETS: PulsaQuickPreset[] = [
  { label: 'Pulsa 10rb', jenis: 'Pulsa', modal: 10500, jual: 12000, keterangan: 'Pulsa 10rb' },
  { label: 'Pulsa 20rb', jenis: 'Pulsa', modal: 20500, jual: 22000, keterangan: 'Pulsa 20rb' },
  { label: 'Pulsa 50rb', jenis: 'Pulsa', modal: 50200, jual: 52000, keterangan: 'Pulsa 50rb' },
  {
    label: 'Token 20rb',
    jenis: 'Token Listrik',
    modal: 20500,
    jual: 23000,
    keterangan: 'Token PLN 20rb',
  },
  {
    label: 'Token 50rb',
    jenis: 'Token Listrik',
    modal: 50500,
    jual: 53000,
    keterangan: 'Token PLN 50rb',
  },
  {
    label: 'Token 100rb',
    jenis: 'Token Listrik',
    modal: 100500,
    jual: 103000,
    keterangan: 'Token PLN 100rb',
  },
];
