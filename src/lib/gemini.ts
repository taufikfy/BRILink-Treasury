import type { AccountingResult, AnomalyFlag, AppState } from '../types/database';
import { formatRp, getBranchName } from '../utils/format';
import { isSupabaseConfigured, supabase } from './supabase';

export type AiMode = 'audit' | 'liquidity' | 'chat';

export function buildLiveContextJSON(
  state: AppState,
  accounting: AccountingResult,
  flags: AnomalyFlag[]
): string {
  // Ringkasan historis laba/rugi per bulan dari arsip tutup buku (maks 12 bulan terakhir)
  const monthlyMap: Record<
    string,
    { bulan: string; omzet: number; profitBrilink: number; profitPulsa: number; totalProfit: number; txCount: number }
  > = {};

  (state.closings ?? []).forEach((c) => {
    const ym = c.closingDate.slice(0, 7);
    if (!monthlyMap[ym]) {
      monthlyMap[ym] = {
        bulan: ym,
        omzet: 0,
        profitBrilink: 0,
        profitPulsa: 0,
        totalProfit: 0,
        txCount: 0,
      };
    }
    monthlyMap[ym].omzet += c.totalOmzet;
    monthlyMap[ym].profitBrilink += c.profitBrilink;
    monthlyMap[ym].profitPulsa += c.profitPulsa;
    monthlyMap[ym].totalProfit += c.totalProfit;
    monthlyMap[ym].txCount += c.txCount;
  });

  const rekapBulananArsip = Object.values(monthlyMap)
    .sort((a, b) => b.bulan.localeCompare(a.bulan))
    .slice(0, 12);

  return JSON.stringify({
    modeTreasury: state.treasuryMode,
    tanggalOperasional: state.tanggalOperasional,
    saldoRekeningPusat: accounting.saldoPusat,
    totalSaldoDigitalSemuaLoket: accounting.totalDigitalAll,
    totalCashSemuaCabang: accounting.totalCashAll,
    totalCashDiLuar: accounting.totalCashDiLuarAll,
    totalSaldoAkhir: accounting.totalSaldoAkhir,
    totalProfitHariIni: accounting.totalProfitAll,
    profitSampinganHariIni: accounting.totalProfitSampingan,
    rekapCabang: Object.values(accounting.branches),
    jumlahTransaksiHariIni: state.transactions.length,
    rekapBulananArsipTutupBuku: rekapBulananArsip,
    anomaliTerdeteksi: flags.map((f) => ({
      id: f.tx.id,
      cabang: getBranchName(state.branches, f.tx.branchId),
      waktu: f.tx.waktu,
      jenis: f.tx.jenis,
      nominal:
        f.tx.kategori === 'brilink'
          ? (f.tx.nominal ?? 0)
          : f.tx.kategori === 'pulsa'
            ? (f.tx.jual ?? 0)
            : (f.tx.feeAgen ?? f.tx.nominal ?? 0),
      risiko: f.risk,
      alasan: f.reasons,
    })),
  });
}

export function generateLocalSmartReply(
  mode: AiMode,
  state: AppState,
  accounting: AccountingResult,
  flags: AnomalyFlag[],
  question = ''
): string {
  const branches = Object.values(accounting.branches);

  if (mode === 'audit') {
    if (!flags.length) {
      return '**Hasil Audit Otomatis:** Seluruh transaksi hari ini terpantau normal tanpa anomali fee, duplikat, atau transaksi di luar jam kerja.';
    }
    const lines = flags.map(
      (f) =>
        `- **${getBranchName(state.branches, f.tx.branchId)} (${f.tx.id}, ${f.tx.waktu})**: ${f.reasons.join(' ')}`
    );
    return `**Ringkasan Investigasi Audit (${flags.length} Red Flags):**\n${lines.join('\n')}\n\n**Rekomendasi Owner:**\n- Konfirmasi langsung ke admin cabang terkait sebelum Tutup Buku.\n- Jika valid, klik tombol *Tandai Aman (Verified)* untuk membersihkan peringatan.`;
  }

  if (mode === 'liquidity') {
    const low = branches.filter((b) => b.cashAkhir < 3000000);
    const over = branches.filter((b) => b.cashAkhir > 15000000);
    const recs: string[] = [];
    low.forEach((b) => {
      const recDrop = Math.max(3000000, 7000000 - b.cashAkhir);
      recs.push(
        `- **Drop Cash ke ${b.name}**: Sisa laci hanya ${formatRp(b.cashAkhir)}. Disarankan Drop Cash minimal ${formatRp(recDrop)}.`
      );
    });
    over.forEach((b) => {
      const recSetor = b.cashAkhir - 8000000;
      recs.push(
        `- **Setor Tunai dari ${b.name}**: Laci menumpuk ${formatRp(b.cashAkhir)}. Segera setor ${formatRp(recSetor)} ke Rekening Pusat agar saldo pusat tetap segar.`
      );
    });
    if (!recs.length) {
      recs.push('- Seluruh cabang memiliki rasio uang tunai yang seimbang.');
    }
    return `**Strategi Likuiditas Multi-Cabang:**\n- **Saldo Rekening Pusat:** ${formatRp(accounting.saldoPusat)} (${accounting.saldoPusat >= 20000000 ? 'Aman' : 'Perlu Tambahan Setoran'})\n- **Total Aset Operasional:** ${formatRp(accounting.totalSaldoAkhir)}\n\n**Tindakan Prioritas:**\n${recs.join('\n')}`;
  }

  const q = question.toLowerCase();
  if (q.includes('anomali') || q.includes('curiga') || q.includes('fraud')) {
    return generateLocalSmartReply('audit', state, accounting, flags);
  }
  if (q.includes('drop') || q.includes('setor') || q.includes('likuiditas')) {
    return generateLocalSmartReply('liquidity', state, accounting, flags);
  }
  if (q.includes('profit') || q.includes('bandingkan') || q.includes('cabang')) {
    const sorted = [...branches].sort((a, b) => b.profit - a.profit);
    const list = sorted.map(
      (b, i) =>
        `- **#${i + 1} ${b.name}**: Profit ${formatRp(b.profit)} (${b.txCount} trx) | Cash Laci: ${formatRp(b.cashAkhir)}`
    );
    return `**Perbandingan Performa & Profit Cabang Hari Ini:**\n${list.join('\n')}\n\n- **Total Profit Gabungan:** ${formatRp(accounting.totalProfitAll)}`;
  }

  return `**Ringkasan Eksekutif BRILink-Treasury (${state.tanggalOperasional}):**\n- **Saldo Rekening Pusat:** ${formatRp(accounting.saldoPusat)}\n- **Total Uang CASH (${branches.length} Cabang):** ${formatRp(accounting.totalCashAll)}\n- **Total Saldo Akhir:** ${formatRp(accounting.totalSaldoAkhir)}\n- **Total Profit Bersih:** ${formatRp(accounting.totalProfitAll)}\n- **Status Audit:** ${flags.length} transaksi perlu perhatian.`;
}

export async function askAiAssistant(
  mode: AiMode,
  state: AppState,
  accounting: AccountingResult,
  flags: AnomalyFlag[],
  question = ''
): Promise<{ text: string; source: 'gemini' | 'local' }> {
  const contextJson = buildLiveContextJSON(state, accounting, flags);

  const systemPrompts: Record<AiMode, string> = {
    audit:
      'Anda adalah Auditor Keuangan Senior khusus Agen BRILink Multi-Cabang. Jawab ringkas dalam Bahasa Indonesia dengan bullet points dan format Rupiah.',
    liquidity:
      'Anda adalah Manajer Likuiditas BRILink-Treasury Multi-Cabang (1 Rekening Pusat). Berikan strategi Drop Cash / Setor Tunai yang konkret dalam Bahasa Indonesia.',
    chat:
      'Anda adalah AI Asisten Laporan Owner untuk bisnis BRILink Multi-Cabang (1 Rekening Pusat). Jawab berdasarkan data JSON live yang diberikan, gunakan Bahasa Indonesia yang rapi dan format Rupiah.',
  };

  const prompts: Record<AiMode, string> = {
    audit: `Lakukan Deep Audit terhadap data operasional BRILink berikut:\n${contextJson}`,
    liquidity: `Analisis kondisi Saldo Rekening Pusat dan Laci Cash tiap cabang berikut:\n${contextJson}`,
    chat: `Data Live Operasional:\n${contextJson}\n\nPertanyaan Owner: ${question}`,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('ai-assistant', {
        body: {
          mode,
          prompt: prompts[mode],
          systemPrompt: systemPrompts[mode],
        },
      });
      if (!error && data?.text) {
        return { text: String(data.text), source: 'gemini' };
      }
    } catch {
      // Fallback to local smart engine if Edge Function is not deployed yet
    }
  }

  return {
    text: generateLocalSmartReply(mode, state, accounting, flags, question),
    source: 'local',
  };
}
