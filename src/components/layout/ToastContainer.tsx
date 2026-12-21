import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function ToastContainer() {
  const { toasts } = useAuth();

  if (toasts.length === 0) return null;

  const styleMap = {
    success: {
      cls: 'bg-emerald-600 text-white border-emerald-500',
      Icon: CheckCircle2,
    },
    error: {
      cls: 'bg-red-600 text-white border-red-500',
      Icon: AlertCircle,
    },
    info: {
      cls: 'bg-bri-navy text-white border-bri-blue',
      Icon: Info,
    },
  };

  return (
    <div className="fixed inset-x-4 top-3 sm:left-auto sm:right-5 sm:top-5 z-[100] flex flex-col items-center sm:items-end gap-2 sm:max-w-sm pointer-events-none no-print">
      {toasts.map((t) => {
        const { cls, Icon } = styleMap[t.type];
        return (
          <div
            key={t.id}
            className={`pointer-events-auto inline-flex items-center gap-2 max-w-full px-3.5 py-2.5 rounded-2xl border shadow-xl text-xs font-bold transition-all ${cls}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="leading-snug">{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}
