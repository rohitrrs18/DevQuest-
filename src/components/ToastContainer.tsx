import React from 'react';
import { Award, Info, Sparkles, X, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

export const ToastContainer: React.FC = () => {
  const { toastQueue, dismissToast } = useAppStore();

  if (toastQueue.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex max-w-sm flex-col gap-2">
      {toastQueue.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur ${
            t.kind === 'achievement'
              ? 'border-amber-500/60 bg-amber-950/90 text-amber-100'
              : t.kind === 'xp'
                ? 'border-emerald-500/60 bg-emerald-950/90 text-emerald-100'
                : t.kind === 'error'
                  ? 'border-rose-500/60 bg-rose-950/90 text-rose-100'
                  : 'border-cyan-500/50 bg-slate-900/95 text-slate-100'
          }`}
        >
          {t.kind === 'achievement' ? (
            <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          ) : t.kind === 'xp' ? (
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          ) : t.kind === 'error' ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
          )}
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold">{t.title}</div>
            {t.subtitle && <div className="mt-0.5 text-[11px] opacity-90">{t.subtitle}</div>}
          </div>
          <button onClick={() => dismissToast(t.id)} className="text-slate-400 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
