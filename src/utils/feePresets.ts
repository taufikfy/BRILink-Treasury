import type { BrilinkTransactionType, PulsaTransactionType } from '../types/database';

export interface FeeEstimate {
  feeAgen: number;
  feeBrilink: number;
}

export const QUICK_BRILINK_NOMINALS = [
  { label: '100rb', value: 100000 },
  { label: '200rb', value: 200000 },
  { label: '500rb', value: 500000 },
  { label: '1jt', value: 1000000 },
  { label: '2jt', value: 2000000 },
  { label: '5jt', value: 5000000 },
] as const;

/**
 * Menghitung estimasi Fee Agen & Fee BRILink standar konter berdasarkan nominal & jenis transaksi.
 * Tetap dapat diubah manual oleh kasir di form kapan saja.
 */
export function calculateSuggestedBrilinkFees(
  nominal: number,
  jenis: BrilinkTransactionType
): FeeEstimate {
  if (nominal <= 0) {
    return { feeAgen: 0, feeBrilink: 0 };
  }

  if (jenis === 'Transaksi Lainnya') {
    return { feeAgen: 5000, feeBrilink: 2000 };
  }

  const feeBrilink = jenis === 'TP. E-Wallet' ? (nominal <= 500000 ? 1500 : 2000) : 3000;

  let feeAgen = 5000;
  if (nominal > 5000000) {
    feeAgen = 20000;
  } else if (nominal > 3000000) {
    feeAgen = 15000;
  } else if (nominal > 1000000) {
    feeAgen = 10000;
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
    jenis: 'Token / Tagihan',
    modal: 20500,
    jual: 23000,
    keterangan: 'Token PLN 20rb',
  },
  {
    label: 'Token 50rb',
    jenis: 'Token / Tagihan',
    modal: 50500,
    jual: 53000,
    keterangan: 'Token PLN 50rb',
  },
  {
    label: 'Token 100rb',
    jenis: 'Token / Tagihan',
    modal: 100500,
    jual: 103000,
    keterangan: 'Token PLN 100rb',
  },
];
