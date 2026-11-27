'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import type { LogRecord, WalkComment } from '@walklogger/shared';

import { readNotifyPrefs, shouldNotify, type NotifyKind } from '@/lib/notifications';
import { useHousehold } from '@/providers/household-provider';

import { BellIcon, XIcon } from './icons';
import { Joey, type JoeyPose } from './joey';

type Banner = {
  id: number;
  kind: NotifyKind;
  text: string;
  href: string;
  pose: JoeyPose;
};

const RECENT_MS = 10 * 60 * 1000;
const BANNER_MS = 6000;

function pottyWord(log: LogRecord): string {
  if (log.pee && log.poop) return 'פיפי וקקי';
  if (log.pee) return 'פיפי';
  if (log.poop) return 'קקי';
  return 'כלום';
}

function walkStartText(log: LogRecord): string {
  return `טיול התחיל · עם ${log.walkerName ?? 'מישהו'}`;
}

function findText(log: LogRecord): string {
  return `מצאנו ${pottyWord(log)} ${log.placeLabel ? `ב${log.placeLabel}` : 'בבית'}`;
}

function finishText(log: LogRecord): string {
  return log.durationMin !== null
    ? `הטיול הסתיים · ${log.durationMin} דק׳`
    : 'הטיול הסתיים';
}

function commentText(comment: WalkComment): string {
  const text = comment.text.length > 90 ? `${comment.text.slice(0, 88)}…` : comment.text;
  return `${comment.authorName}: ${text}`;
}

function poseFor(kind: NotifyKind): JoeyPose {
  if (kind === 'walkStarted') return 'walking';
  if (kind === 'find') return 'find';
  if (kind === 'finished') return 'happy';
  return 'idle';
}

/**
 * The live layer that replaces the family group chat's pings.
 *
 * While the app is open (or in a background tab) it watches the household log:
 * a walk starting, a find at home, a new comment, a walk finishing. It shows a
 * small Joey banner in-app and, when the tab is hidden and the person allowed
 * it, a real browser notification. Closed-app push is phase B (see BACKLOG).
 */
export function LiveNotifications() {
  const { logs, actor, household } = useHousehold();
  const router = useRouter();
  const [banners, setBanners] = useState<Banner[]>([]);
  const previous = useRef<Map<string, Set<string>>>(new Map());
  const activeIds = useRef<Set<string>>(new Set());
  const hydrated = useRef(false);
  const seq = useRef(0);

  useEffect(() => {
    const next = new Map<string, Set<string>>();
    const events: { kind: NotifyKind; log: LogRecord; comment?: WalkComment }[] = [];

    // The first snapshot is the app loading, not a burst of news.
    if (!hydrated.current) {
      for (const log of logs) {
        next.set(log.id, new Set(log.comments.map((comment) => comment.id)));
      }
      previous.current = next;
      activeIds.current = new Set(
        logs.filter((log) => log.status === 'active').map((log) => log.id),
      );
      if (logs.length > 0) hydrated.current = true;
      return;
    }

    const nowMs = new Date().getTime();
    for (const log of logs) {
      const before = previous.current.get(log.id);
      if (!before) {
        if (log.createdBy !== actor.uid && nowMs - log.occurredAt.getTime() < RECENT_MS) {
          if (log.status === 'active' && log.type === 'walk') {
            events.push({ kind: 'walkStarted', log });
          } else if (log.type === 'home') {
            events.push({ kind: 'find', log });
          }
        }
      } else {
        for (const comment of log.comments) {
          if (
            !before.has(comment.id) &&
            comment.authorUid !== actor.uid &&
            nowMs - comment.createdAt.getTime() < RECENT_MS
          ) {
            events.push({ kind: 'comment', log, comment });
          }
        }
        if (
          log.type === 'walk' &&
          log.status === 'done' &&
          activeIds.current.has(log.id) &&
          log.createdBy !== actor.uid
        ) {
          events.push({ kind: 'finished', log });
        }
      }
      next.set(log.id, new Set(log.comments.map((comment) => comment.id)));
    }

    activeIds.current = new Set(
      logs.filter((log) => log.status === 'active').map((log) => log.id),
    );
    previous.current = next;
    if (events.length === 0) return;

    const prefs = readNotifyPrefs(actor.uid);
    const now = new Date();
    const fresh: Banner[] = [];
    for (const event of events) {
      if (!shouldNotify(prefs, event.kind, now)) continue;
      const text =
        event.kind === 'walkStarted'
          ? walkStartText(event.log)
          : event.kind === 'find'
            ? findText(event.log)
            : event.kind === 'finished'
              ? finishText(event.log)
              : commentText(event.comment as WalkComment);
      seq.current += 1;
      fresh.push({
        id: seq.current,
        kind: event.kind,
        text,
        href: `/log/edit?id=${encodeURIComponent(event.log.id)}`,
        pose: poseFor(event.kind),
      });

      if (
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted' &&
        document.visibilityState === 'hidden'
      ) {
        try {
          const notification = new Notification(household.dogName, {
            body: text,
            icon: '/icons/icon-192.png',
            tag: `${event.kind}-${event.log.id}`,
          });
          notification.onclick = () => {
            window.focus();
            router.push(`/log/edit?id=${encodeURIComponent(event.log.id)}`);
          };
        } catch {
          // Some browsers refuse constructing notifications from a page; the
          // banner still tells the story when the app is visible again.
        }
      }
    }

    if (fresh.length === 0) return;
    // Deferred: the event arrived from an external snapshot, and React should
    // finish this render before the banner lands (no cascading render in the
    // effect body).
    setTimeout(() => {
      setBanners((current) => [...fresh, ...current].slice(0, 3));
    }, 0);
    for (const banner of fresh) {
      setTimeout(
        () => setBanners((current) => current.filter((b) => b.id !== banner.id)),
        BANNER_MS,
      );
    }
  }, [logs, actor.uid, household.dogName, router]);

  if (banners.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-[calc(0.75rem_+_env(safe-area-inset-top))] z-50 flex flex-col items-center gap-2 px-4"
    >
      {banners.map((banner) => (
        <div
          key={banner.id}
          className="animate-toast pointer-events-auto flex w-full max-w-md items-center gap-2.5 rounded-card border border-line bg-surface-raised p-2 shadow-pop"
        >
          <button
            type="button"
            onClick={() => {
              setBanners((current) => current.filter((b) => b.id !== banner.id));
              router.push(banner.href);
            }}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
          >
            <Joey pose={banner.pose} size={46} animated={false} className="shrink-0" />
            <span className="flex min-w-0 flex-col">
              <span className="flex items-center gap-1 text-[10.5px] font-bold text-brand-strong">
                <BellIcon size={12} />
                היומן של ג&rsquo;ואי
              </span>
              <span className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-ink">
                {banner.text}
              </span>
            </span>
          </button>
          <button
            type="button"
            aria-label="סגירת ההתראה"
            onClick={() =>
              setBanners((current) => current.filter((b) => b.id !== banner.id))
            }
            className="grid size-9 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink"
          >
            <XIcon size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
