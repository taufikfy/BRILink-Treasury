import { useState } from 'react';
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

  const targetPusat = 30000000;
  const pct = Math.min(100, Math.max(0, Math.round((accounting.saldoPusat / targetPusat) * 100)));

  const statusMeta =
    accounting.saldoPusat >= 20000000
      ? {
          label: 'Aman',
          badge: 'bg-emerald-100 text-emerald-700',
          bar: 'bg-emerald-500',
        }
      : accounting.saldoPusat >= 10000000
        ? {
            label: 'Waspada',
            badge: 'bg-orange-100 text-bri-orange',
            bar: 'bg-bri-orange',
          }
        : {
            label: 'Kritis',
            badge: 'bg-red-100 text-red-700',
            bar: 'bg-red-600',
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
    <div className="space-y-5">
      {/* Central Account Liquidity Card */}
      <div className="treasury-card rounded-2xl p-5 space-y-3 font-num">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-slate-800">Kesehatan Saldo Rekening Pusat</h3>
            <p className="text-xs text-slate-500">
              Target cadangan aman operasional multi-cabang: Rp 30.000.000
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${statusMeta.badge}`}>
            {statusMeta.label}
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-extrabold text-bri-blue">
            {formatRp(accounting.saldoPusat)}
          </span>
          <span className="text-xs font-bold text-slate-500">{pct}% dari target</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${statusMeta.bar}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Branches Liquidity & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold text-sm text-slate-800">
          Status Laci Cash &amp; Rekomendasi Drop / Setor
        </h3>
        <button
          type="button"
          disabled={loading}
          onClick={runLiquidityAI}
          className="px-4 py-2.5 rounded-xl bg-bri-orange hover:bg-bri-orangeHover disabled:opacity-60 text-white text-xs font-bold shadow-sm cursor-pointer"
        >
          {loading ? 'Menghitung Strategi...' : 'Generate Prediksi & Strategi Kas AI'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.values(accounting.branches).map((b) => {
          const isLow = b.cashAkhir < 3000000;
          const isOver = b.cashAkhir > 15000000;
          const recDrop = Math.max(3000000, 7000000 - b.cashAkhir);
          const recSetor = b.cashAkhir - 8000000;

          const statusLabel = isLow
            ? 'Butuh Drop Cash'
            : isOver
              ? 'Over Cash (Segera Setor)'
              : 'Normal';
          const badgeCls = isLow
            ? 'bg-red-100 text-red-700'
            : isOver
              ? 'bg-orange-100 text-bri-orange'
              : 'bg-emerald-100 text-emerald-700';

          return (
            <div
              key={b.id}
              className="treasury-card rounded-2xl p-4 flex flex-col justify-between font-num"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h4 className="font-bold text-sm text-slate-800">{b.name}</h4>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${badgeCls}`}>
                    {statusLabel}
                  </span>
                </div>
                <p className="text-xl font-extrabold text-slate-900">{formatRp(b.cashAkhir)}</p>
                <div className="mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
                  <span>Masuk: {formatRp(b.cashMasuk)}</span>
                  <span>Keluar: {formatRp(b.cashKeluar)}</span>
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
                  className="w-full mt-3 py-2 rounded-xl bg-bri-blue hover:bg-bri-dark text-white text-xs font-bold cursor-pointer"
                >
                  Eksekusi Drop {formatRp(recDrop)}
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
                  className="w-full mt-3 py-2 rounded-xl bg-bri-orange hover:bg-bri-orangeHover text-white text-xs font-bold cursor-pointer"
                >
                  Eksekusi Setor {formatRp(recSetor)}
                </button>
              ) : (
                <p className="mt-3 text-[11px] text-emerald-600 font-semibold text-center py-1.5 bg-emerald-50 rounded-xl">
                  Likuiditas laci cash ideal
                </p>
              )}
            </div>
          );
        })}
      </div>

      {(loading || liqResult) && (
        <div className="p-4 rounded-2xl bg-orange-50/80 border border-orange-200 text-xs text-slate-700 leading-relaxed space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-bri-orange uppercase tracking-wider text-[11px]">
                Prediksi &amp; Strategi Likuiditas AI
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
                className="text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
              >
                Tutup
              </button>
            )}
          </div>
          {loading ? (
            <p className="animate-pulse text-bri-orange font-semibold">
              Sedang menganalisis rasio Tarik Tunai, Transfer, dan likuiditas cabang...
            </p>
          ) : (
            <div
              className="space-y-1.5"
              dangerouslySetInnerHTML={{
                __html: formatSimpleMarkdown(liqResult?.text ?? ''),
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
