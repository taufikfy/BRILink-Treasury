import type { Branch, Transaction, Wallet } from '../types/database';
import { isTarikType } from './feePresets';

export function getTodayISO(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
}

export function getCurrentTimeHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatRp(num: number | undefined | null): string {
  const n = Number(num) || 0;
  const sign = n < 0 ? '-' : '';
  return `${sign}Rp\u00A0${Math.abs(Math.round(n)).toLocaleString('id-ID')}`;
}

export function formatInputRp(num: number | undefined | null): string {
  const n = Number(num) || 0;
  return n ? Math.abs(Math.round(n)).toLocaleString('id-ID') : '';
}

export function parseRp(str: string): number {
  const cleaned = String(str || '').replace(/[^0-9]/g, '');
  return parseInt(cleaned, 10) || 0;
}

export function getBranchName(branches: Branch[], branchId: string | null): string {
  if (!branchId) return 'Rekening Pusat';
  const found = branches.find((b) => b.id === branchId);
  return found ? found.name : 'Pusat';
}

export function getWalletName(wallets: Wallet[], walletId?: string | null): string {
  if (!walletId) return 'Rekening Pusat';
  const found = wallets.find((w) => w.id === walletId);
  return found ? found.name : 'Dompet';
}

export function exportTransactionsCSV(
  transactions: Transaction[],
  branches: Branch[],
  tanggalOperasional: string
): void {
  const headers = [
    'ID',
    'Tanggal',
    'Waktu',
    'Cabang',
    'Kategori',
    'Jenis',
    'Nomor',
    'Nominal',
    'Profit',
    'Keterangan',
  ];

  const rows = transactions.map((tx) => {
    const nom =
      tx.kategori === 'brilink'
        ? (tx.nominal ?? 0)
        : tx.kategori === 'pulsa'
          ? (tx.jual ?? 0)
          : (tx.feeAgen ?? tx.nominal ?? 0);
    const profit =
      tx.kategori === 'brilink'
        ? (tx.feeAgen ?? 0) - (tx.feeBrilink ?? 0)
        : tx.kategori === 'pulsa'
          ? (tx.jual ?? 0) - (tx.modal ?? 0)
          : (tx.feeAgen ?? 0);
    return [
      tx.id,
      tx.tanggal,
      tx.waktu,
      `"${getBranchName(branches, tx.branchId).replace(/"/g, '""')}"`,
      tx.kategori,
      `"${tx.jenis.replace(/"/g, '""')}"`,
      `"${(tx.nomor || '-').replace(/"/g, '""')}"`,
      nom,
      profit,
      `"${(tx.keterangan || '').replace(/"/g, '""')}"`,
    ].join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Laporan-Trezva-${tanggalOperasional}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function printThermalReceipt(tx: Transaction, branchName: string): void {
  const nom =
    tx.kategori === 'brilink'
      ? (tx.nominal ?? 0)
      : tx.kategori === 'pulsa'
        ? (tx.jual ?? 0)
        : (tx.feeAgen ?? tx.nominal ?? 0);
  const adminFee = tx.kategori === 'brilink' ? (tx.feeAgen ?? 0) : 0;
  const totalBayar =
    tx.kategori === 'brilink'
      ? isTarikType(tx.jenis)
        ? Math.max(0, nom - adminFee)
        : nom + adminFee
      : nom;

  const w = window.open('', '_blank', 'width=320,height=480');
  if (!w) return;

  w.document.write(`<!doctype html>
  <html lang="id">
    <head>
      <title>Struk ${tx.id}</title>
      <style>
        body { font-family: monospace; width: 260px; margin: 0 auto; padding: 12px; font-size: 12px; color: #111; }
        .center { text-align: center; }
        .line { border-top: 1px dashed #333; margin: 8px 0; }
        .row { display: flex; justify-content: space-between; margin: 4px 0; }
        .bold { font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="center">
        <div class="bold" style="font-size:15px;letter-spacing:0.06em;">TREZVA</div>
        <div style="font-size:10px;margin-bottom:2px;">TREASURY &amp; CASH MANAGEMENT</div>
        <div>${branchName}</div>
        <div>${tx.tanggal} ${tx.waktu}</div>
      </div>
      <div class="line"></div>
      <div class="row"><span>ID Trx</span><span>${tx.id}</span></div>
      <div class="row"><span>Jenis</span><span>${tx.jenis}</span></div>
      ${tx.nomor ? `<div class="row"><span>Tujuan</span><span>${tx.nomor}</span></div>` : ''}
      <div class="row"><span>Nominal</span><span>${formatRp(nom)}</span></div>
      ${tx.kategori === 'brilink' ? `<div class="row"><span>Biaya Admin</span><span>${formatRp(adminFee)}</span></div>` : ''}
      <div class="line"></div>
      <div class="row bold"><span>Total</span><span>${formatRp(totalBayar)}</span></div>
      <div class="line"></div>
      <div class="center" style="margin-top:10px;">
        <div>Terima Kasih</div>
        <div>Simpan struk ini sebagai bukti sah</div>
      </div>
      <script>window.onload = function(){ window.print(); window.close(); }</script>
    </body>
  </html>`);
  w.document.close();
}

export function formatSimpleMarkdown(md: string): string {
  return String(md || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^\s*[-*]\s+(.*)$/gm, '<li class="ml-4 list-disc">$1</li>')
    .replace(/\n/g, '<br />');
}
