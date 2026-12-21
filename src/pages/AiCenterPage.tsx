import { useEffect } from 'react';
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
  const { showToast, ensureClosingsLoaded } = useAuth();

  useEffect(() => {
    void ensureClosingsLoaded();
  }, [ensureClosingsLoaded]);

  const rawTab = searchParams.get('tab');
  const subTab: AiSubTab =
    rawTab === 'likuiditas' || rawTab === 'chat' ? rawTab : 'audit';

  const tabs: Array<{ id: AiSubTab; label: string }> = [
    { id: 'audit', label: 'Audit & Anti-Fraud' },
    { id: 'likuiditas', label: 'Prediksi Likuiditas' },
    { id: 'chat', label: 'AI Asisten Laporan' },
  ];

  const handlePrefillMutasi = (prefill: MutasiPrefill) => {
    showToast('Form Mutasi Kas otomatis terisi!', 'info');
    navigate('/mutasi', { state: { prefill } });
  };

  return (
    <section className="space-y-5">
      <div className="treasury-card p-1.5 rounded-2xl flex flex-wrap gap-1.5">
        {tabs.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSearchParams(t.id === 'audit' ? {} : { tab: t.id })}
              className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-bri-navy to-bri-blue text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label}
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
