'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { UndoIcon } from '@/components/icons';

export type ToastAction = { label: string; onAction: () => void };
type Tone = 'info' | 'error';
type Toast = { id: number; message: string; tone: Tone; action?: ToastAction };
type Notify = (message: string, tone?: Tone, action?: ToastAction) => void;

const ToastContext = createContext<Notify>(() => {});

export function useToast(): Notify {
  return useContext(ToastContext);
}

/**
 * Writes are fire-and-forget (they queue offline), so a rejected write has no
 * form left on screen to report to. Toasts are how those late failures surface.
 *
 * A toast may carry one action. Deletions use it for "ביטול", which restores the
 * entry instead of asking a blocking question first.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback<Notify>(
    (message, tone = 'info', action) => {
      seq.current += 1;
      const id = seq.current;
      setToasts((current) => [...current.slice(-2), { id, message, tone, action }]);
      const ttl = action ? 7000 : tone === 'error' ? 7000 : 3500;
      setTimeout(() => dismiss(id), ttl);
    },
    [dismiss],
  );

  const value = useMemo(() => notify, [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem_+_env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.tone === 'error' ? 'alert' : 'status'}
            className={
              'animate-toast pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-control px-4 py-3 text-sm font-semibold shadow-pop ' +
              (toast.tone === 'error' ? 'bg-danger text-white' : 'bg-ink text-surface')
            }
          >
            <span className="min-w-0 flex-1">{toast.message}</span>
            {toast.action ? (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onAction();
                  dismiss(toast.id);
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-bold text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <UndoIcon size={15} />
                {toast.action.label}
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
