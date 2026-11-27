import { useSyncExternalStore } from 'react';

/**
 * The running walk timer lives in localStorage, not React state, so it survives
 * a reload, a backgrounded tab, or the phone killing the browser mid-walk.
 *
 * `logId` points at the walk entry created by the first pee/poop logged during
 * the walk, so later taps and the finish form update that same entry.
 */
export type WalkTimer = {
  startedAt: number;
  logId: string | null;
  householdId: string | null;
};

const KEY = 'walklogger.walkStartedAt';
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function parse(raw: string): WalkTimer | null {
  // Earlier builds stored a bare epoch-ms number; keep those timers running.
  if (/^\d+$/.test(raw)) {
    return { startedAt: Number(raw), logId: null, householdId: null };
  }
  try {
    const value = JSON.parse(raw) as Partial<WalkTimer>;
    if (typeof value.startedAt !== 'number' || !Number.isFinite(value.startedAt)) {
      return null;
    }
    return {
      startedAt: value.startedAt,
      logId: typeof value.logId === 'string' ? value.logId : null,
      householdId: typeof value.householdId === 'string' ? value.householdId : null,
    };
  } catch {
    return null;
  }
}

// useSyncExternalStore requires a stable snapshot, so parse once per raw value.
let cachedRaw: string | null = null;
let cachedValue: WalkTimer | null = null;

export function readWalkTimer(): WalkTimer | null {
  const raw = window.localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  cachedValue = raw === null ? null : parse(raw);
  return cachedValue;
}

function write(timer: WalkTimer | null): void {
  if (timer) window.localStorage.setItem(KEY, JSON.stringify(timer));
  else window.localStorage.removeItem(KEY);
  emit();
}

export function startWalkTimer(startedAt: number = Date.now()): void {
  write({ startedAt, logId: null, householdId: null });
}

/** Point the running walk at the entry it has already written. */
export function setWalkTimerLog(logId: string, householdId: string): void {
  const timer = readWalkTimer();
  if (!timer) return;
  write({ ...timer, logId, householdId });
}

export function clearWalkTimer(): void {
  write(null);
}

/** The running walk, or null when no walk is running. */
export function useWalkTimer(): WalkTimer | null {
  return useSyncExternalStore(subscribe, readWalkTimer, () => null);
}
