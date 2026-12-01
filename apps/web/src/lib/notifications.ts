/**
 * Notification preferences, per person and per device.
 *
 * The family is small and each person's phone is their own, so the preference
 * document lives in localStorage under the account uid rather than in Firestore:
 * no rules change, no extra document to sync, and quiet hours follow the phone
 * that will actually buzz.
 *
 * Phase B (true closed-app push) will move these fields to the user document and
 * register an FCM token; the shape is deliberately the one that document needs.
 */

export type NotifyKind = 'walkStarted' | 'find' | 'comment' | 'finished';

export type NotifyPrefs = {
  walkStarted: boolean;
  find: boolean;
  comment: boolean;
  finished: boolean;
  quietEnabled: boolean;
  /** "HH:MM", local time. */
  quietStart: string;
  quietEnd: string;
  /** A find at home can wake the house; a walk start usually cannot. */
  quietAllowFinds: boolean;
};

export const DEFAULT_NOTIFY_PREFS: NotifyPrefs = {
  walkStarted: true,
  find: true,
  comment: true,
  finished: true,
  quietEnabled: false,
  quietStart: '22:00',
  quietEnd: '07:00',
  quietAllowFinds: true,
};

export const NOTIFY_KIND_LABEL: Record<NotifyKind, string> = {
  walkStarted: 'טיול מתחיל',
  find: 'מציאה בבית',
  comment: 'עדכון חדש',
  finished: 'טיול מסתיים',
};

function key(uid: string): string {
  return `walklogger.notify.${uid}`;
}

export function readNotifyPrefs(uid: string): NotifyPrefs {
  if (typeof window === 'undefined') return DEFAULT_NOTIFY_PREFS;
  try {
    const raw = window.localStorage.getItem(key(uid));
    if (!raw) return DEFAULT_NOTIFY_PREFS;
    const parsed = JSON.parse(raw) as Partial<NotifyPrefs>;
    return { ...DEFAULT_NOTIFY_PREFS, ...parsed };
  } catch {
    return DEFAULT_NOTIFY_PREFS;
  }
}

export function writeNotifyPrefs(uid: string, prefs: NotifyPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key(uid), JSON.stringify(prefs));
  } catch {
    // Private mode can refuse storage; the session keeps the in-memory value.
  }
}

function minutesOf(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function isQuietNow(prefs: NotifyPrefs, now: Date): boolean {
  if (!prefs.quietEnabled) return false;
  const start = minutesOf(prefs.quietStart);
  const end = minutesOf(prefs.quietEnd);
  if (start === null || end === null || start === end) return false;
  const current = now.getHours() * 60 + now.getMinutes();
  return start < end
    ? current >= start && current < end
    : current >= start || current < end;
}

/** Whether this event may make the phone buzz right now. */
export function shouldNotify(prefs: NotifyPrefs, kind: NotifyKind, now: Date): boolean {
  if (!prefs[kind]) return false;
  if (!isQuietNow(prefs, now)) return true;
  return kind === 'find' && prefs.quietAllowFinds;
}
