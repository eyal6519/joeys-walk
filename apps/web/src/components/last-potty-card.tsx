'use client';

import { useMemo } from 'react';

import { formatAgo, type LogRecord } from '@walklogger/shared';

import { WalkIcon } from './icons';
import {
  describeLast,
  lastPottyLog,
  POTTY_ICON,
  POTTY_ICON_COLOR,
  pottyKey,
} from './potty';
import { formatDayHeading, formatTime } from '@/lib/utils/datetime';

/** "2h 14m" — compact enough for the hero, honest past a day. */
function compactGap(ms: number): string {
  const totalMin = Math.max(0, Math.round(ms / 60_000));
  if (totalMin < 60) return `${totalMin}m`;
  const hours = Math.floor(totalMin / 60);
  const minutes = totalMin % 60;
  if (hours < 24) return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  return rest === 0 ? `${days}d` : `${days}d ${rest}h`;
}

function LastWalkNote({ log, now }: { log: LogRecord; now: Date }) {
  return (
    <p className="flex items-center gap-1.5 text-[13px] font-medium text-ink-muted">
      <WalkIcon size={15} className="shrink-0" />
      Last walk {formatAgo(log.occurredAt, now)} · nothing this time
    </p>
  );
}

/**
 * The answer the product exists for: how long since Joey last peed or pooped,
 * what it was and where, and — when a newer walk logged nothing — the line that
 * explains why the newest entry and the hero do not disagree.
 */
export function LastPottyCard({
  logs,
  now,
  dogName,
}: {
  logs: readonly LogRecord[];
  now: Date;
  dogName: string;
}) {
  const last = useMemo(() => lastPottyLog(logs), [logs]);
  const newerEmptyWalk = useMemo(
    () =>
      logs.find(
        (log) =>
          log.type === 'walk' &&
          !log.pee &&
          !log.poop &&
          (!last || log.occurredAt > last.occurredAt),
      ) ?? null,
    [logs, last],
  );

  if (!last) {
    const hasEntries = logs.length > 0;
    return (
      <section
        aria-labelledby="last-potty-heading"
        className="flex flex-col gap-2 rounded-card border border-line bg-surface-raised p-5 shadow-card"
      >
        <h2
          id="last-potty-heading"
          className="font-display text-[26px] font-extrabold leading-tight"
        >
          {hasEntries ? 'No pee or poop yet' : 'Nothing logged yet'}
        </h2>
        <p className="text-sm font-medium text-ink-soft">
          {hasEntries
            ? 'Walks are in the log; the next pee or poop will show here.'
            : 'Start a walk or log what you found — it fills in from here.'}
        </p>
        {newerEmptyWalk ? <LastWalkNote log={newerEmptyWalk} now={now} /> : null}
      </section>
    );
  }

  const key = pottyKey(last);
  const ResultIcon = POTTY_ICON[key];
  const resultTone = key === 'neither' ? 'text-ink-muted' : POTTY_ICON_COLOR[key];
  const day = formatDayHeading(last.occurredAt, now);

  return (
    <section
      aria-labelledby="last-potty-heading"
      className="flex flex-col gap-3.5 rounded-card border border-line bg-surface-raised p-5 shadow-card"
    >
      <h2
        id="last-potty-heading"
        className="font-display text-[16px] font-bold leading-snug text-ink-soft"
      >
        {dogName} last went
        <span className="mt-0.5 block text-[52px] font-extrabold leading-[0.95] tracking-[-0.03em] text-ink tabular-nums">
          {compactGap(now.getTime() - last.occurredAt.getTime())}{' '}
          <span className="text-[26px] font-bold text-ink-muted">ago</span>
        </span>
      </h2>

      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-semibold text-ink-soft">
        <ResultIcon size={18} className={resultTone} />
        <span>{describeLast(last)}</span>
        <span aria-hidden="true" className="text-ink-muted">
          ·
        </span>
        <time
          dateTime={last.occurredAt.toISOString()}
          className="font-semibold tabular-nums"
        >
          {day === 'Today'
            ? formatTime(last.occurredAt)
            : `${day}, ${formatTime(last.occurredAt)}`}
        </time>
      </p>

      {newerEmptyWalk ? <LastWalkNote log={newerEmptyWalk} now={now} /> : null}
    </section>
  );
}
