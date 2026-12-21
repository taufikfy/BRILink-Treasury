import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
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
    <div className="space-y-4 sm:space-y-5">
      {/* Branch Security Scores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {branches.map((b) => {
          const bFlags = anomalies.filter((f) => f.tx.branchId === b.id);
          const score = Math.max(0, 100 - bFlags.length * 25);
          const tone =
            score >= 80
              ? {
                  badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                  bar: 'bg-emerald-500',
                  text: 'text-emerald-600',
                  label: 'Aman',
                }
              : score >= 50
                ? {
                    badge: 'bg-orange-50 text-bri-orange border-orange-200',
                    bar: 'bg-bri-orange',
                    text: 'text-bri-orange',
                    label: 'Waspada',
                  }
                : {
                    badge: 'bg-red-50 text-red-600 border-red-200',
                    bar: 'bg-red-500',
                    text: 'text-red-600',
                    label: 'Perlu Cek',
                  };

          return (
            <div key={b.id} className="treasury-card rounded-2xl p-4 space-y-2.5 font-num">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-900 truncate">{b.name}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {bFlags.length === 0 ? 'Tidak ada anomali' : `${bFlags.length} anomali aktif`}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${tone.badge}`}
                >
                  {tone.label}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${tone.bar}`}
                    style={{ width: `${score}%` }}
                  />
                </div>
                <span className={`text-sm font-extrabold shrink-0 ${tone.text}`}>{score}%</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Red Flags & Deep Audit Card */}
      <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-snug">
                Deteksi Transaksi Mencurigakan
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed mt-0.5">
                Pantau otomatis fee anomali, duplikat (&lt;2 mnt), nominal &ge; Rp 5jt, &amp; jam
                tidak wajar
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={runDeepAudit}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-bri-navy to-bri-dark hover:opacity-95 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-all shrink-0 cursor-pointer"
          >
            <Sparkles className={`w-3.5 h-3.5 text-bri-orange ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Menganalisis...' : 'Deep Audit AI'}</span>
          </button>
        </div>

        {/* AI Deep Audit Result */}
        {(loading || auditResult) && (
          <div className="p-4 rounded-2xl bg-bri-light/70 border border-blue-200/80 text-xs text-slate-700 leading-relaxed space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-bri-blue uppercase tracking-wider text-[10.5px]">
                  <Sparkles className="w-3.5 h-3.5 text-bri-orange" />
                  Investigasi Deep Audit AI
                </span>
                {auditResult && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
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
                  aria-label="Tutup hasil audit"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/70 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {loading ? (
              <p className="animate-pulse text-bri-blue font-semibold">
                Memindai pola transaksi dan menyusun laporan audit...
              </p>
            ) : (
              <div
                className="space-y-1.5 text-[12px] leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: formatSimpleMarkdown(auditResult?.text ?? ''),
                }}
              />
            )}
          </div>
        )}

        {/* Anomalies List */}
        <div className="space-y-2.5">
          {anomalies.length === 0 ? (
            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-center justify-center gap-2 text-emerald-700 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Semua transaksi terpantau aman — tidak ada Red Flag aktif.</span>
            </div>
          ) : (
            anomalies.map((f) => {
              const nom = f.tx.kategori === 'brilink' ? (f.tx.nominal ?? 0) : (f.tx.jual ?? 0);
              const isHigh = f.risk === 'Tinggi';
              return (
                <div
                  key={f.tx.id}
                  className="p-3.5 rounded-2xl border border-slate-200/90 bg-slate-50/60 space-y-2.5 font-num"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          isHigh
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-orange-50 text-bri-orange border-orange-200'
                        }`}
                      >
                        <AlertTriangle className="w-3 h-3" />
                        Risiko {f.risk}
                      </span>
                      <span className="text-xs font-extrabold text-slate-900">
                        {getBranchName(state.branches, f.tx.branchId)}
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-slate-900 shrink-0">
                      {formatRp(nom)}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    {f.tx.waktu} • {f.tx.jenis}
                    {f.tx.nomor ? ` • ${f.tx.nomor}` : ''}
                  </p>

                  <ul className="space-y-1 text-[11.5px] text-slate-700 pl-3.5 list-disc">
                    {f.reasons.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>

                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => void verifyAnomaly(f.tx.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Tandai Aman</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
