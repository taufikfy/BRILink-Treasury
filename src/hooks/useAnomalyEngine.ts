import { useMemo } from 'react';
import type { AnomalyFlag, AppState } from '../types/database';
import { formatRp } from '../utils/format';

function parseTimeToMinutes(timeStr: string): number {
  const parts = String(timeStr || '12:00').split(':');
  return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
}

export function detectAnomalies(state: AppState): AnomalyFlag[] {
  const verified = state.verifiedTxIds || [];
  const flags: AnomalyFlag[] = [];
  const txs = state.transactions;

  txs.forEach((tx, idx) => {
    if (verified.includes(tx.id)) return;
    const reasons: string[] = [];
    let risk: 'Tinggi' | 'Sedang' = 'Sedang';

    if (tx.kategori === 'brilink') {
      const feeAgen = Number(tx.feeAgen) || 0;
      const feeBrilink = Number(tx.feeBrilink) || 0;
      if (feeAgen < feeBrilink) {
        reasons.push(
          `Fee Agen (${formatRp(feeAgen)}) lebih kecil dari Minus Bank (${formatRp(feeBrilink)}) — Rugi.`
        );
        risk = 'Tinggi';
      } else if (feeAgen === 0 && tx.jenis !== 'Transaksi Lainnya') {
        reasons.push('Fee Agen Rp 0 (di bawah standar operasional).');
        risk = 'Tinggi';
      }
    } else if (tx.kategori === 'pulsa' && (Number(tx.jual) || 0) <= (Number(tx.modal) || 0)) {
      reasons.push('Harga Jual Pulsa/PPOB lebih kecil atau sama dengan Modal.');
      risk = 'Tinggi';
    }

    const nomA =
      tx.kategori === 'brilink'
        ? (tx.nominal ?? 0)
        : tx.kategori === 'pulsa'
          ? (tx.jual ?? 0)
          : (tx.feeAgen ?? tx.nominal ?? 0);
    const minA = parseTimeToMinutes(tx.waktu);

    if (tx.nomor && tx.nomor.trim() !== '') {
      const dup = txs.find((other, oIdx) => {
        if (oIdx <= idx || verified.includes(other.id)) return false;
        const nomB =
          other.kategori === 'brilink'
            ? (other.nominal ?? 0)
            : other.kategori === 'pulsa'
              ? (other.jual ?? 0)
              : (other.feeAgen ?? other.nominal ?? 0);
        const minB = parseTimeToMinutes(other.waktu);
        return (
          other.branchId === tx.branchId &&
          other.nomor.trim() !== '' &&
          other.nomor === tx.nomor &&
          nomA === nomB &&
          Math.abs(minA - minB) <= 2
        );
      });
      if (dup) {
        reasons.push(
          `Indikasi transaksi duplikat dengan ${dup.id} (${dup.waktu}) — nomor & nominal sama dalam <= 2 menit.`
        );
        risk = 'Tinggi';
      }
    }

    if (nomA >= 5000000) {
      reasons.push(`Transaksi nominal tinggi (${formatRp(nomA)} >= Rp 5.000.000).`);
    }

    const hour = Math.floor(minA / 60);
    if (hour < 7 || hour >= 21) {
      reasons.push(`Transaksi di luar jam operasional normal (pukul ${tx.waktu}).`);
      risk = 'Tinggi';
    }

    if (reasons.length > 0) {
      flags.push({ tx, reasons, risk });
    }
  });

  return flags;
}

export function useAnomalyEngine(state: AppState): AnomalyFlag[] {
  return useMemo(() => detectAnomalies(state), [state]);
}
