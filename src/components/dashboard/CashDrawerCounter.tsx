import { useState } from 'react';
import { Calculator, CheckCircle2, Copy, RotateCcw, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { BranchSummary } from '../../types/database';
import { formatRp, parseRp } from '../../utils/format';

const DENOMINATIONS = [
  { key: '100000', label: 'Rp 100.000', value: 100000 },
  { key: '50000', label: 'Rp 50.000', value: 50000 },
  { key: '20000', label: 'Rp 20.000', value: 20000 },
  { key: '10000', label: 'Rp 10.000', value: 10000 },
  { key: '5000', label: 'Rp 5.000', value: 5000 },
  { key: '2000', label: 'Rp 2.000', value: 2000 },
  { key: '1000', label: 'Rp 1.000', value: 1000 },
] as const;

interface CashDrawerCounterProps {
  branches: BranchSummary[];
  lockedBranchId?: string | null;
}

export function CashDrawerCounter({ branches, lockedBranchId }: CashDrawerCounterProps) {
  const { currentUser, state, showToast } = useAuth();
  const [selectedBranchId, setSelectedBranchId] = useState(
    lockedBranchId ?? branches[0]?.id ?? ''
  );
  const [counts, setCounts] = useState<Record<string, string>>({});
  const [coinsText, setCoinsText] = useState('');

  const activeBranch =
    branches.find((b) => b.id === (lockedBranchId ?? selectedBranchId)) ?? branches[0];

  const notesTotal = DENOMINATIONS.reduce((sum, d) => {
    const qty = parseInt(counts[d.key] || '0', 10) || 0;
    return sum + qty * d.value;
  }, 0);

  const coinsValue = parseRp(coinsText);
  const physicalTotal = notesTotal + coinsValue;
  const systemCash = activeBranch?.cashAkhir ?? 0;
  const diff = physicalTotal - systemCash;
  const hasInput = physicalTotal > 0;

  const handleReset = () => {
    setCounts({});
    setCoinsText('');
  };

  const handleCopySummary = async () => {
    if (!activeBranch) return;
    const statusText =
      diff === 0
        ? 'COCOK (Rp 0)'
        : diff > 0
          ? `LEBIH +${formatRp(diff)}`
          : `SELISIH KURANG ${formatRp(diff)}`;

    const denomLines = DENOMINATIONS.map((d) => {
      const qty = parseInt(counts[d.key] || '0', 10) || 0;
      return qty > 0 ? `- ${d.label} x ${qty} = ${formatRp(qty * d.value)}` : null;
    }).filter(Boolean);

    if (coinsValue > 0) {
      denomLines.push(`- Koin / Receh = ${formatRp(coinsValue)}`);
    }

    const report = [
      `*CEK FISIK LACI — BRILink-Treasury*`,
      `Tanggal: ${state.tanggalOperasional}`,
      `Cabang: ${activeBranch.name}`,
      `Petugas: ${currentUser?.name ?? '-'}`,
      `---------------------------`,
      ...denomLines,
      `---------------------------`,
      `Total Fisik Laci: ${formatRp(physicalTotal)}`,
      `Catatan Sistem: ${formatRp(systemCash)}`,
      `Status: *${statusText}*`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(report);
      showToast('Ringkasan cek laci disalin — siap tempel ke WhatsApp!', 'success');
    } catch {
      showToast('Gagal menyalin otomatis. Browser membatasi akses clipboard.', 'error');
    }
  };

  if (!activeBranch) return null;

  return (
    <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-4 no-print">
      <div className="space-y-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
              <Calculator className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-snug">
                Kalkulator Cek Fisik Laci
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed mt-0.5">
                Rekonsiliasi shift — cocokkan lembar uang fisik dengan sistem
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!lockedBranchId && branches.length > 1 && (
              <select
                value={activeBranch.id}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="hidden sm:block px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={handleReset}
              title="Reset hitungan"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-600 text-[11px] font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {!lockedBranchId && branches.length > 1 && (
          <select
            value={activeBranch.id}
            onChange={(e) => setSelectedBranchId(e.target.value)}
            className="sm:hidden w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50 text-slate-700"
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                Cabang: {b.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-num">
        {/* Denomination Inputs */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {DENOMINATIONS.map((d) => {
            const qty = parseInt(counts[d.key] || '0', 10) || 0;
            return (
              <div
                key={d.key}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800">{d.label}</p>
                  <p className="text-[10px] text-slate-500">{formatRp(qty * d.value)}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder="0"
                    value={counts[d.key] ?? ''}
                    onChange={(e) =>
                      setCounts((prev) => ({
                        ...prev,
                        [d.key]: e.target.value.replace(/[^0-9]/g, ''),
                      }))
                    }
                    className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-extrabold text-right"
                  />
                  <span className="text-[10px] text-slate-400 font-semibold">lbr</span>
                </div>
              </div>
            );
          })}

          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div>
              <p className="text-xs font-bold text-slate-800">Koin / Receh</p>
              <p className="text-[10px] text-slate-500">Total nominal (Rp)</p>
            </div>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={coinsText}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^0-9]/g, '');
                setCoinsText(raw === '' ? '' : parseInt(raw, 10).toLocaleString('id-ID'));
              }}
              className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-extrabold text-right"
            />
          </div>
        </div>

        {/* Reconciliation Result Panel */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4">
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Cabang:</span>
              <strong className="text-slate-800">{activeBranch.name}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Catatan Sistem:</span>
              <strong className="text-bri-blue">{formatRp(systemCash)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Fisik Laci:</span>
              <strong className="text-slate-900">{formatRp(physicalTotal)}</strong>
            </div>

            <div
              className={`mt-2 p-3 rounded-xl border flex items-start gap-2 ${
                !hasInput
                  ? 'bg-white border-slate-200 text-slate-500'
                  : diff === 0
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : diff > 0
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {diff === 0 && hasInput ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-extrabold text-xs">
                  {!hasInput
                    ? 'Masukkan lembar uang fisik'
                    : diff === 0
                      ? 'Laci COCOK 100%!'
                      : diff > 0
                        ? `Lebih ${formatRp(diff)}`
                        : `Selisih Kurang ${formatRp(Math.abs(diff))}`}
                </p>
                <p className="text-[10px] opacity-80 mt-0.5">
                  {!hasInput
                    ? 'Bandingkan uang tunai di laci dengan saldo sistem.'
                    : diff === 0
                      ? 'Siap serah terima shift atau tutup buku.'
                      : 'Cek ulang transaksi atau mutasi kas hari ini.'}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!hasInput}
            onClick={() => void handleCopySummary()}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-bri-blue hover:bg-bri-dark disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Salin Laporan Shift (WA)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
