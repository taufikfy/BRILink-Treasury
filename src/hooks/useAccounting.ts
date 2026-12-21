import { useMemo } from 'react';
import type { AccountingResult, AppState, BranchSummary } from '../types/database';

export function calculateAccounting(state: AppState): AccountingResult {
  let saldoPusat = Number(state.saldoAwalPusat) || 0;
  const branchesMap: Record<string, BranchSummary> = {};

  state.branches.forEach((b) => {
    branchesMap[b.id] = {
      id: b.id,
      name: b.name,
      cashAwal: Number(b.cashAwal) || 0,
      cashMasuk: 0,
      cashKeluar: 0,
      cashAkhir: Number(b.cashAwal) || 0,
      profit: 0,
      txCount: 0,
    };
  });

  state.transactions.forEach((tx) => {
    const b = branchesMap[tx.branchId];
    if (tx.kategori === 'brilink') {
      const nom = Number(tx.nominal) || 0;
      const fAgen = Number(tx.feeAgen) || 0;
      const fBri = Number(tx.feeBrilink) || 0;
      const profit = fAgen - fBri;

      if (tx.jenis === 'Tarik Tunai') {
        // Nasabah gesek -> saldo pusat naik (nom - fBri), laci cabang keluar (nom - fAgen)
        saldoPusat += nom - fBri;
        if (b) {
          const netOut = Math.max(0, nom - fAgen);
          b.cashKeluar += netOut;
          b.cashAkhir -= netOut;
          b.profit += profit;
          b.txCount += 1;
        }
      } else {
        // TF Bank / E-Wallet / Lainnya -> saldo pusat turun (nom + fBri), laci cabang masuk (nom + fAgen)
        saldoPusat -= nom + fBri;
        if (b) {
          const netIn = nom + fAgen;
          b.cashMasuk += netIn;
          b.cashAkhir += netIn;
          b.profit += profit;
          b.txCount += 1;
        }
      }
    } else if (tx.kategori === 'pulsa') {
      const modal = Number(tx.modal) || 0;
      const jual = Number(tx.jual) || 0;
      saldoPusat -= modal;
      if (b) {
        b.cashMasuk += jual;
        b.cashAkhir += jual;
        b.profit += jual - modal;
        b.txCount += 1;
      }
    }
  });

  state.mutations.forEach((m) => {
    const nom = Number(m.nominal) || 0;
    const b = m.branchId ? branchesMap[m.branchId] : undefined;
    if (m.jenis === 'setor_ke_pusat') {
      saldoPusat += nom;
      if (b) {
        b.cashKeluar += nom;
        b.cashAkhir -= nom;
      }
    } else if (m.jenis === 'drop_ke_cabang') {
      saldoPusat -= nom;
      if (b) {
        b.cashMasuk += nom;
        b.cashAkhir += nom;
      }
    } else if (m.jenis === 'suntik_pusat') {
      saldoPusat += nom;
    }
  });

  let totalCashAll = 0;
  let totalProfitAll = 0;
  Object.values(branchesMap).forEach((b) => {
    totalCashAll += b.cashAkhir;
    totalProfitAll += b.profit;
  });

  return {
    saldoPusat,
    totalCashAll,
    totalSaldoAkhir: saldoPusat + totalCashAll,
    totalProfitAll,
    branches: branchesMap,
  };
}

export function useAccounting(state: AppState): AccountingResult {
  return useMemo(() => calculateAccounting(state), [state]);
}
