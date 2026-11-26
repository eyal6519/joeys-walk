import { useEffect, useState } from 'react';

/**
 * Re-renders on an interval so relative times ("12 min ago") stay fresh.
 * Pauses while the page is hidden so a backgrounded tab does not wake a timer.
 */
export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let id: ReturnType<typeof setInterval> | null = null;

    function start() {
      if (id !== null) return;
      id = setInterval(() => setNow(new Date()), intervalMs);
    }

    function stop() {
      if (id === null) return;
      clearInterval(id);
      id = null;
    }

    function onVisibility() {
      if (document.visibilityState === 'visible') {
        setNow(new Date());
        start();
      } else {
        stop();
      }
    }

    if (document.visibilityState === 'visible') start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [intervalMs]);

  return now;
}
