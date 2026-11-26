'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { PawIcon, XIcon } from './icons';
import { Button } from './ui';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'walklogger.installPromptDismissedAt';
const DISMISS_MS = 30 * 24 * 60 * 60 * 1000;
const SHOW_AFTER_MS = 8_000;
const HIDDEN_PREFIXES = ['/log', '/onboarding', '/sign-in', '/join', '/offline'];

function readDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const at = Number(raw);
    return Number.isFinite(at) && new Date().getTime() - at < DISMISS_MS;
  } catch {
    return false;
  }
}

/**
 * Registers the service worker in production and surfaces the browser's
 * "add to home screen" prompt after the first calm moment. A dismissal is kept
 * for 30 days, so the prompt never nags a caregiver who has said no.
 */
export function Pwa() {
  const pathname = usePathname();
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(readDismissed);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  }, []);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setReady(true), SHOW_AFTER_MS);
    return () => clearTimeout(id);
  }, []);

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, String(new Date().getTime()));
    } catch {
      // Private mode can refuse storage; dismissing still works for this session.
    }
    setDismissed(true);
  }

  async function install() {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice.catch(() => undefined);
    setInstallEvent(null);
    dismiss();
  }

  const hidden = HIDDEN_PREFIXES.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
  if (!ready || !installEvent || dismissed || hidden) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem_+_env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
      <div className="pointer-events-auto flex w-full max-w-md items-center gap-2.5 rounded-full border border-line bg-surface-raised py-1.5 pl-4 pr-1.5 shadow-pop">
        <PawIcon size={18} className="shrink-0 text-brand-strong" />
        <p className="min-w-0 flex-1 text-[13px] font-medium leading-tight">
          Install for offline logging
        </p>
        <Button className="text-sm" onClick={() => void install()}>
          Install
        </Button>
        <button
          type="button"
          aria-label="Dismiss install prompt"
          onClick={dismiss}
          className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-brand-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong"
        >
          <XIcon size={18} />
        </button>
      </div>
    </div>
  );
}
