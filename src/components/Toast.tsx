import { createContext, useCallback, useContext, useState, ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

type ToastKind = 'success' | 'error' | 'info';
interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

interface ToastApi {
  success: (m: string) => void;
  error: (m: string) => void;
  info: (m: string) => void;
}

const ToastContext = createContext<ToastApi | undefined>(undefined);

const styles: Record<ToastKind, { ring: string; icon: ReactNode }> = {
  success: { ring: 'border-l-green-500', icon: <CheckCircle2 className="h-5 w-5 text-green-600" /> },
  error: { ring: 'border-l-red-500', icon: <AlertCircle className="h-5 w-5 text-red-600" /> },
  info: { ring: 'border-l-brand-500', icon: <Info className="h-5 w-5 text-brand-600" /> },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const push = useCallback(
    (kind: ToastKind, message: string) => {
      const id = Date.now() + Math.random();
      setToasts((t) => [...t, { id, kind, message }]);
      setTimeout(() => remove(id), 3500);
    },
    [remove]
  );

  const api: ToastApi = {
    success: (m) => push('success', m),
    error: (m) => push('error', m),
    info: (m) => push('info', m),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex animate-toast-in items-start gap-3 rounded-lg border border-l-4 border-gray-200 bg-white p-3 shadow-pop ${styles[t.kind].ring}`}
          >
            <span className="mt-0.5 shrink-0">{styles[t.kind].icon}</span>
            <p className="flex-1 text-sm text-gray-800">{t.message}</p>
            <button onClick={() => remove(t.id)} className="text-gray-400 hover:text-gray-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
