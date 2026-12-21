import { AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function ConfirmModal() {
  const { confirmDialog, closeConfirm } = useAuth();

  if (!confirmDialog.open) return null;

  const handleConfirm = () => {
    confirmDialog.onConfirm?.();
    closeConfirm();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 no-print">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200/90 space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-200/80 text-bri-orange flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">{confirmDialog.title}</h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{confirmDialog.message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={closeConfirm}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 rounded-xl bg-bri-blue hover:bg-bri-dark text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            Ya, Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
}
