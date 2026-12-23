import { useEffect } from 'react';
import { Activity, MessageSquareText, ShieldAlert } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AiChatDrawer } from '../components/ai/AiChatDrawer';
import { AuditPanel } from '../components/ai/AuditPanel';
import { LiquidityPanel } from '../components/ai/LiquidityPanel';
import { useAuth } from '../context/AuthContext';
import type { MutasiPrefill } from '../types/database';

export type AiSubTab = 'audit' | 'likuiditas' | 'chat';

export function AiCenterPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast, ensureClosingsLoaded, anomalies } = useAuth();

  useEffect(() => {
    void ensureClosingsLoaded();
  }, [ensureClosingsLoaded]);

  const rawTab = searchParams.get('tab');
  const subTab: AiSubTab =
    rawTab === 'likuiditas' || rawTab === 'chat' ? rawTab : 'audit';

  const tabs: Array<{
    id: AiSubTab;
    label: string;
    shortLabel: string;
    icon: typeof ShieldAlert;
    badge?: number;
  }> = [
    {
      id: 'audit',
      label: 'Audit & Anti-Fraud',
      shortLabel: 'Audit',
      icon: ShieldAlert,
      badge: anomalies.length,
    },
    {
      id: 'likuiditas',
      label: 'Prediksi Likuiditas',
      shortLabel: 'Likuiditas',
      icon: Activity,
    },
    {
      id: 'chat',
      label: 'AI Asisten Laporan',
      shortLabel: 'Asisten AI',
      icon: MessageSquareText,
    },
  ];

  const handlePrefillMutasi = (prefill: MutasiPrefill) => {
    showToast('Form Mutasi Kas otomatis terisi!', 'info');
    navigate('/mutasi', { state: { prefill } });
  };

  return (
    <section className="space-y-4 sm:space-y-5">
      {/* Clean 3-Column Single-Row Segmented Control */}
      <div className="treasury-card p-1 rounded-2xl grid grid-cols-3 gap-1">
        {tabs.map((t) => {
          const active = subTab === t.id;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSearchParams(t.id === 'audit' ? {} : { tab: t.id })}
              className={`relative flex items-center justify-center gap-1.5 py-2.5 px-2 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-bri-navy to-bri-dark text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-bri-orange' : 'text-slate-400'}`} />
              <span className="sm:hidden truncate">{t.shortLabel}</span>
              <span className="hidden sm:inline truncate">{t.label}</span>
              {typeof t.badge === 'number' && t.badge > 0 && (
                <span
                  className={`min-w-4 h-4 px-1 rounded-full text-[10px] font-extrabold font-num inline-flex items-center justify-center shrink-0 ${
                    active ? 'bg-bri-orange text-white' : 'bg-red-500 text-white'
                  }`}
                >
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {subTab === 'audit' && <AuditPanel />}
      {subTab === 'likuiditas' && <LiquidityPanel onPrefillMutasi={handlePrefillMutasi} />}
      {subTab === 'chat' && <AiChatDrawer />}
    </section>
  );
}
