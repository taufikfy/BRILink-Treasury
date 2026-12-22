import { useMemo } from 'react';
import type {
  AccountingResult,
  AppState,
  BranchSummary,
  WalletSummary,
} from '../types/database';
import { isTarikType } from '../utils/feePresets';

export function calculateAccounting(state: AppState): AccountingResult {
  let saldoPusat = Number(state.saldoAwalPusat) || 0;
  const walletsMap: Record<string, WalletSummary> = {};
  const branchesMap: Record<string, BranchSummary> = {};

  (state.wallets ?? [])
    .filter((w) => w.isActive)
    .forEach((w) => {
      const awal = Number(w.saldoAwal) || 0;
      walletsMap[w.id] = {
        id: w.id,
        branchId: w.branchId,
        name: w.name,
        walletType: w.walletType,
        saldoAwal: awal,
        masuk: 0,
        keluar: 0,
        saldoAkhir: awal,
        sortOrder: w.sortOrder,
      };
    });

  state.branches.forEach((b) => {
    const cashAwal = Number(b.cashAwal) || 0;
    const cashDiLuarAwal = Number(b.cashDiLuarAwal) || 0;
    branchesMap[b.id] = {
      id: b.id,
      name: b.name,
      hasEdc: b.hasEdc ?? true,
      sideFeeTypes: b.sideFeeTypes ?? ['Warung', 'Parfum'],
      cashAwal,
      cashMasuk: 0,
      cashKeluar: 0,
      cashAkhir: cashAwal,
      cashDiLuarAwal,
      cashDiLuarAkhir: cashDiLuarAwal,
      modalAwal: Number(b.modalAwal) || 0,
      wallets: [],
      totalDigitalAkhir: 0,
      totalAsetCabang: cashAwal + cashDiLuarAwal,
      profitBrilink: 0,
      profitPulsa: 0,
      profitSampingan: 0,
      feeAgenBrilink: 0,
      minusBank: 0,
      sideFeeBreakdown: {},
      profit: 0,
      txCount: 0,
    };
  });

  const applyDigitalDelta = (walletId: string | null | undefined, delta: number) => {
    if (walletId && walletsMap[walletId]) {
      const w = walletsMap[walletId];
      w.saldoAkhir += delta;
      if (delta >= 0) w.masuk += delta;
      else w.keluar += Math.abs(delta);
    } else {
      saldoPusat += delta;
    }
  };

  state.transactions.forEach((tx) => {
    const b = branchesMap[tx.branchId];
    if (tx.kategori === 'brilink') {
      const nom = Number(tx.nominal) || 0;
      const fAgen = Number(tx.feeAgen) || 0;
      const fBri = Number(tx.feeBrilink) || 0;

      if (isTarikType(tx.jenis)) {
        const digitalDelta = nom - fBri;
        const netOut = Math.max(0, nom - fAgen);
        applyDigitalDelta(tx.walletId, digitalDelta);
        if (b) {
          b.cashKeluar += netOut;
          b.cashAkhir -= netOut;
          b.feeAgenBrilink += fAgen;
          b.minusBank += fBri;
          b.profitBrilink += fAgen - fBri;
          b.profit += fAgen - fBri;
          b.txCount += 1;
        }
      } else if (tx.jenis === 'Fee BRILink') {
        const effFee = fAgen > 0 ? fAgen : nom;
        applyDigitalDelta(tx.walletId, effFee - fBri);
        if (b) {
          b.feeAgenBrilink += effFee;
          b.minusBank += fBri;
          b.profitBrilink += effFee - fBri;
          b.profit += effFee - fBri;
          b.txCount += 1;
        }
      } else {
        const digitalDelta = -(nom + fBri);
        const netIn = nom + fAgen;
        applyDigitalDelta(tx.walletId, digitalDelta);
        if (b) {
          b.cashMasuk += netIn;
          b.cashAkhir += netIn;
          b.feeAgenBrilink += fAgen;
          b.minusBank += fBri;
          b.profitBrilink += fAgen - fBri;
          b.profit += fAgen - fBri;
          b.txCount += 1;
        }
      }
    } else if (tx.kategori === 'pulsa') {
      const modal = Number(tx.modal) || 0;
      const jual = Number(tx.jual) || 0;
      const profit = jual - modal;
      applyDigitalDelta(tx.walletId, -modal);
      if (b) {
        b.cashMasuk += jual;
        b.cashAkhir += jual;
        b.profitPulsa += profit;
        b.profit += profit;
        b.txCount += 1;
      }
    } else if (tx.kategori === 'sampingan') {
      const fee = Number(tx.feeAgen ?? tx.nominal) || 0;
      if (b) {
        b.cashMasuk += fee;
        b.cashAkhir += fee;
        b.profitSampingan += fee;
        b.profit += fee;
        b.sideFeeBreakdown[tx.jenis] = (b.sideFeeBreakdown[tx.jenis] ?? 0) + fee;
        b.txCount += 1;
      }
    }
  });

  state.mutations.forEach((m) => {
    const nom = Number(m.nominal) || 0;
    const b = m.branchId ? branchesMap[m.branchId] : undefined;

    if (m.jenis === 'setor_ke_pusat') {
      applyDigitalDelta(m.toWalletId, nom);
      if (b) {
        b.cashKeluar += nom;
        b.cashAkhir -= nom;
      }
    } else if (m.jenis === 'drop_ke_cabang') {
      applyDigitalDelta(m.fromWalletId, -nom);
      if (b) {
        b.cashMasuk += nom;
        b.cashAkhir += nom;
      }
    } else if (m.jenis === 'suntik_pusat') {
      applyDigitalDelta(m.toWalletId, nom);
    } else if (m.jenis === 'transfer_dompet') {
      if (m.fromWalletId) applyDigitalDelta(m.fromWalletId, -nom);
      if (m.toWalletId) applyDigitalDelta(m.toWalletId, nom);
    } else if (m.jenis === 'cash_di_luar_keluar') {
      if (b) {
        b.cashKeluar += nom;
        b.cashAkhir -= nom;
        b.cashDiLuarAkhir += nom;
      }
    } else if (m.jenis === 'cash_di_luar_masuk') {
      if (b) {
        b.cashDiLuarAkhir -= nom;
        b.cashMasuk += nom;
        b.cashAkhir += nom;
      }
    }
  });

  const sharedWallets: WalletSummary[] = [];
  let totalWalletsAll = 0;

  Object.values(walletsMap)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
    .forEach((w) => {
      totalWalletsAll += w.saldoAkhir;
      if (w.branchId && branchesMap[w.branchId]) {
        branchesMap[w.branchId].wallets.push(w);
        branchesMap[w.branchId].totalDigitalAkhir += w.saldoAkhir;
      } else {
        sharedWallets.push(w);
      }
    });

  let totalCashAll = 0;
  let totalCashDiLuarAll = 0;
  let totalProfitAll = 0;
  let totalProfitBrilink = 0;
  let totalProfitPulsa = 0;
  let totalProfitSampingan = 0;
  let totalMinusBankAll = 0;

  Object.values(branchesMap).forEach((b) => {
    b.totalAsetCabang = b.totalDigitalAkhir + b.cashAkhir + b.cashDiLuarAkhir;
    totalCashAll += b.cashAkhir;
    totalCashDiLuarAll += b.cashDiLuarAkhir;
    totalProfitAll += b.profit;
    totalProfitBrilink += b.profitBrilink;
    totalProfitPulsa += b.profitPulsa;
    totalProfitSampingan += b.profitSampingan;
    totalMinusBankAll += b.minusBank;
  });

  const totalDigitalAll =
    state.treasuryMode === 'shared_central' ? saldoPusat + totalWalletsAll : totalWalletsAll;

  return {
    treasuryMode: state.treasuryMode,
    saldoPusat,
    totalWalletsAll,
    totalDigitalAll,
    totalCashAll,
    totalCashDiLuarAll,
    totalSaldoAkhir: totalDigitalAll + totalCashAll + totalCashDiLuarAll,
    totalProfitAll,
    totalProfitBrilink,
    totalProfitPulsa,
    totalProfitSampingan,
    totalMinusBankAll,
    wallets: walletsMap,
    sharedWallets,
    branches: branchesMap,
  };
}

export function useAccounting(state: AppState): AccountingResult {
  return useMemo(() => calculateAccounting(state), [state]);
}
