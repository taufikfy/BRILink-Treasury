import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { askAiAssistant } from '../../lib/gemini';
import { formatRp, formatSimpleMarkdown, getBranchName } from '../../utils/format';

export function AuditPanel() {
  const { state, accounting, anomalies, verifyAnomaly } = useAuth();
  const [loading, setLoading] = useState(false);
  const [auditResult, setAuditResult] = useState<{ text: string; source: 'gemini' | 'local' } | null>(
    null
  );

  const branches = Object.values(accounting.branches);

  const runDeepAudit = async () => {
    setLoading(true);
    setAuditResult(null);
    try {
      const res = await askAiAssistant('audit', state, accounting, anomalies);
      setAuditResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Branch Security Scores */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {branches.map((b) => {
          const bFlags = anomalies.filter((f) => f.tx.branchId === b.id);
          const score = Math.max(0, 100 - bFlags.length * 25);
          const color =
            score >= 80
              ? 'text-emerald-600 bg-emerald-50 border-emerald-200'
              : score >= 50
                ? 'text-bri-orange bg-orange-50 border-orange-200'
                : 'text-red-600 bg-red-50 border-red-200';
          return (
            <div
              key={b.id}
              className={`p-4 rounded-2xl border ${color} flex items-center justify-between`}
            >
              <div>
                <p className="text-[11px] font-bold uppercase opacity-80">{b.name}</p>
                <p className="text-xs font-semibold mt-0.5">{bFlags.length} Anomali Aktif</p>
              </div>
              <div className="text-right font-num">
                <p className="text-2xl font-extrabold">{score}%</p>
                <p className="text-[10px] font-bold uppercase">Skor Aman</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Red Flags List */}
      <div className="treasury-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-800">
              Daftar Transaksi Mencurigakan (Red Flags)
            </h3>
            <p className="text-xs text-slate-500">
              Deteksi otomatis Fee Anomali, Duplikat (&lt;2 menit), Nominal &ge; Rp5jt, dan Jam
              Tidak Wajar
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={runDeepAudit}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-bri-blue to-bri-dark hover:opacity-95 disabled:opacity-60 text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            {loading ? 'Menganalisis...' : 'Deep Audit dengan Gemini AI'}
          </button>
        </div>

        <div className="space-y-2.5">
          {anomalies.length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              Semua transaksi terpantau aman! Tidak ada Red Flag aktif.
            </div>
          ) : (
            anomalies.map((f) => {
              const nom = f.tx.kategori === 'brilink' ? (f.tx.nominal ?? 0) : (f.tx.jual ?? 0);
              const badgeClass =
                f.risk === 'Tinggi'
                  ? 'bg-red-100 text-red-700 border-red-200'
                  : 'bg-orange-100 text-bri-orange border-orange-200';
              return (
                <div
                  key={f.tx.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${badgeClass}`}
                      >
                        Risiko {f.risk}
                      </span>
                      <span className="text-xs font-extrabold text-slate-800">
                        {getBranchName(state.branches, f.tx.branchId)}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        • {f.tx.waktu} • {f.tx.jenis} ({formatRp(nom)})
                      </span>
                    </div>
                    <ul className="list-disc list-inside text-xs text-slate-600">
                      {f.reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => void verifyAnomaly(f.tx.id)}
                    className="px-3 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Tandai Aman (Verified)
                  </button>
                </div>
              );
            })
          )}
        </div>

        {(loading || auditResult) && (
          <div className="mt-4 p-4 rounded-2xl bg-bri-light/60 border border-blue-200 text-xs text-slate-700 leading-relaxed space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-bri-blue uppercase tracking-wider text-[11px]">
                  Hasil Investigasi Deep Audit AI
                </span>
                {auditResult && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      auditResult.source === 'gemini'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {auditResult.source === 'gemini' ? 'Gemini AI Live' : 'Analisis Lokal'}
                  </span>
                )}
              </div>
              {!loading && (
                <button
                  type="button"
                  onClick={() => setAuditResult(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
                >
                  Tutup
                </button>
              )}
            </div>
            {loading ? (
              <p className="animate-pulse text-bri-blue font-semibold">
                Sedang memindai pola transaksi dan menyusun laporan audit...
              </p>
            ) : (
              <div
                className="space-y-1.5"
                dangerouslySetInnerHTML={{
                  __html: formatSimpleMarkdown(auditResult?.text ?? ''),
                }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
