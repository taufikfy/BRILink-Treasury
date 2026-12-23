import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Landmark,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { askAiAssistant } from '../../lib/gemini';
import type { MutasiPrefill } from '../../types/database';
import { formatRp, formatSimpleMarkdown } from '../../utils/format';

interface LiquidityPanelProps {
  onPrefillMutasi: (prefill: MutasiPrefill) => void;
}

export function LiquidityPanel({ onPrefillMutasi }: LiquidityPanelProps) {
  const { state, accounting, anomalies } = useAuth();
  const [loading, setLoading] = useState(false);
  const [liqResult, setLiqResult] = useState<{ text: string; source: 'gemini' | 'local' } | null>(
    null
  );

  const isPerBranch = accounting.treasuryMode === 'per_branch';
  const digitalBalance = isPerBranch ? accounting.totalDigitalAll : accounting.saldoPusat;
  const targetPusat = 30000000;
  const pct = Math.min(100, Math.max(0, Math.round((digitalBalance / targetPusat) * 100)));

  const statusMeta =
    digitalBalance >= 20000000
      ? {
          label: 'Aman',
          badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          bar: 'bg-emerald-500',
        }
      : digitalBalance >= 10000000
        ? {
            label: 'Waspada',
            badge: 'bg-orange-50 text-bri-orange border-orange-200',
            bar: 'bg-bri-orange',
          }
        : {
            label: 'Kritis',
            badge: 'bg-red-50 text-red-700 border-red-200',
            bar: 'bg-red-500',
          };

  const runLiquidityAI = async () => {
    setLoading(true);
    setLiqResult(null);
    try {
      const res = await askAiAssistant('liquidity', state, accounting, anomalies);
      setLiqResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Central Account Liquidity Card */}
      <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-4 font-num">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
              <Landmark className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-[13px] sm:text-sm text-slate-900 leading-tight truncate">
                {isPerBranch ? 'Kesehatan Saldo Digital Loket' : 'Kesehatan Rekening Pusat'}
              </h3>
              <p className="text-[11px] text-slate-500 leading-tight truncate mt-0.5">
                Target cadangan: Rp 30.000.000
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border shrink-0 ${statusMeta.badge}`}
          >
            {statusMeta.label}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-lg sm:text-xl font-bold font-money text-bri-blue">
              {formatRp(digitalBalance)}
            </span>
            <span className="text-[11px] font-bold text-slate-500">{pct}% dari target</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${statusMeta.bar}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Branches Liquidity Section */}
      <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-snug">
                Status Laci Cash &amp; Rekomendasi
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                Pantau kebutuhan Drop Cash atau Setor Tunai tiap cabang
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={runLiquidityAI}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-bri-navy to-bri-dark hover:opacity-95 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-all shrink-0 cursor-pointer"
          >
            <Sparkles className={`w-3.5 h-3.5 text-bri-orange ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Menghitung...' : 'Prediksi Strategi AI'}</span>
          </button>
        </div>

        {/* AI Liquidity Strategy Result */}
        {(loading || liqResult) && (
          <div className="p-4 rounded-2xl bg-bri-light/70 border border-blue-200/80 text-xs text-slate-700 leading-relaxed space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-bri-blue uppercase tracking-wider text-[11px]">
                  <Sparkles className="w-3.5 h-3.5 text-bri-orange" />
                  Strategi Likuiditas AI
                </span>
                {liqResult && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      liqResult.source === 'gemini'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {liqResult.source === 'gemini' ? 'Gemini AI Live' : 'Analisis Lokal'}
                  </span>
                )}
              </div>
              {!loading && (
                <button
                  type="button"
                  onClick={() => setLiqResult(null)}
                  aria-label="Tutup strategi likuiditas"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/70 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {loading ? (
              <p className="animate-pulse text-bri-blue font-semibold">
                Menganalisis rasio Tarik Tunai, Transfer, dan likuiditas cabang...
              </p>
            ) : (
              <div
                className="space-y-1.5 text-xs leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: formatSimpleMarkdown(liqResult?.text ?? ''),
                }}
              />
            )}
          </div>
        )}

        {/* Branch Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {Object.values(accounting.branches).map((b) => {
            const isLow = b.cashAkhir < 3000000;
            const isOver = b.cashAkhir > 15000000;
            const recDrop = Math.max(3000000, 7000000 - b.cashAkhir);
            const recSetor = b.cashAkhir - 8000000;

            const statusLabel = isLow ? 'Butuh Drop' : isOver ? 'Over Cash' : 'Ideal';
            const badgeCls = isLow
              ? 'bg-red-50 text-red-700 border-red-200'
              : isOver
                ? 'bg-orange-50 text-bri-orange border-orange-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200';

            return (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 flex flex-col justify-between gap-3 font-num"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                      {b.name}
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${badgeCls}`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Cash Akhir Laci
                    </p>
                    <p className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
                      {formatRp(b.cashAkhir)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded-xl bg-white border border-slate-200/70">
                      <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                        <ArrowDownLeft className="w-3 h-3 text-emerald-500" />
                        Masuk
                      </p>
                      <p className="text-[11px] font-bold text-emerald-700 mt-0.5 truncate">
                        {formatRp(b.cashMasuk)}
                      </p>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-slate-200/70">
                      <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                        <ArrowUpRight className="w-3 h-3 text-red-500" />
                        Keluar
                      </p>
                      <p className="text-[11px] font-bold text-red-600 mt-0.5 truncate">
                        {formatRp(b.cashKeluar)}
                      </p>
                    </div>
                  </div>
                </div>

                {isLow ? (
                  <button
                    type="button"
                    onClick={() =>
                      onPrefillMutasi({
                        jenis: 'drop_ke_cabang',
                        branchId: b.id,
                        nominal: recDrop,
                        keterangan: 'Drop Cash rekomendasi AI',
                      })
                    }
                    className="w-full py-2.5 rounded-xl bg-bri-blue hover:bg-bri-dark text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Drop {formatRp(recDrop)}
                  </button>
                ) : isOver ? (
                  <button
                    type="button"
                    onClick={() =>
                      onPrefillMutasi({
                        jenis: 'setor_ke_pusat',
                        branchId: b.id,
                        nominal: recSetor,
                        keterangan: 'Setor Tunai Over Cash rekomendasi AI',
                      })
                    }
                    className="w-full py-2.5 rounded-xl bg-bri-orange hover:bg-bri-orangeHover text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Setor {formatRp(recSetor)}
                  </button>
                ) : (
                  <div className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[11px] text-emerald-700 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Likuiditas laci ideal</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
