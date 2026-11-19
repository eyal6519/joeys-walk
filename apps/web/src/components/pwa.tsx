'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { PawIcon } from './icons';
import { Button, Card } from './ui';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * Registers the service worker in production and surfaces the browser's
 * "add to home screen" prompt. The worker is skipped in development so a
 * stale cache never shadows `next dev`.
 */
export function Pwa() {
  const pathname = usePathname();
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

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

  // The logging screens are a focused task; the prompt would sit over the form.
  if (!installEvent || dismissed || pathname.startsWith('/log')) return null;

  async function install() {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice.catch(() => undefined);
    setInstallEvent(null);
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-40 flex justify-center px-4">
      <Card className="pointer-events-auto flex w-full max-w-md flex-col gap-3 shadow-pop sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-[0.7rem] bg-brand-soft text-brand-strong"
          >
            <PawIcon size={22} />
          </span>
          <p className="flex-1 text-sm">
            Add Joey&rsquo;s Log to your home screen for quick offline logging.
          </p>
        </div>
        <div className="flex items-center gap-1 sm:shrink-0">
          <Button className="flex-1 text-sm sm:flex-none" onClick={() => void install()}>
            Install
          </Button>
          <Button variant="ghost" className="text-sm" onClick={() => setDismissed(true)}>
            Not now
          </Button>
        </div>
      </Card>
    </div>
  );
}
