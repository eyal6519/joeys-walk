'use client';

import { useMemo } from 'react';

import type { LogRecord } from '@walklogger/shared';

import { formatTime } from '@/lib/utils/datetime';

import { POTTY_ICON, POTTY_ICON_COLOR, pottyKey } from './potty';

/** "2ש׳ 14ד׳" — compact enough for the glance, honest past a day. */
function compactGap(ms: number): string {
  const totalMin = Math.max(0, Math.round(ms / 60_000));
  if (totalMin < 60) return `${totalMin}ד׳`;
  const hours = Math.floor(totalMin / 60);
  const minutes = totalMin % 60;
  if (hours < 24) return minutes === 0 ? `${hours}ש׳` : `${hours}ש׳ ${minutes}ד׳`;
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  const dayLabel = days === 1 ? 'יום' : days === 2 ? 'יומיים' : `${days} ימים`;
  return rest === 0 ? dayLabel : `${dayLabel} ${rest}ש׳`;
}

/**
 * The one question the product exists for: how long since Joey last went.
 *
 * It is deliberately flat — no card, no border, no raised surface — so it reads
 * as the stage's own voice rather than as another widget stacked above the walk.
 */
export function Glance({
  logs,
  now,
  dogName,
}: {
  logs: readonly LogRecord[];
  now: Date;
  dogName: string;
}) {
  const last = useMemo(() => {
    let latest: LogRecord | null = null;
    for (const log of logs) {
      if (!(log.pee || log.poop)) continue;
      if (!latest || log.occurredAt > latest.occurredAt) latest = log;
    }
    return latest;
  }, [logs]);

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
      <div className="flex flex-col gap-1 px-1">
        <p className="text-[13px] font-bold text-ink-muted">הפעם האחרונה</p>
        <p className="font-display text-[22px] font-extrabold leading-tight text-ink">
          {hasEntries ? 'עוד לא רשמנו פיפי או קקי' : 'עוד לא רשמנו כלום'}
        </p>
        <p className="text-[13px] font-medium text-ink-muted">
          {hasEntries
            ? 'הטיולים ברשומה. הפיפי או הקקי הבא יופיע כאן.'
            : 'טיול או מציאה — והתמונה מתחילה להיבנות.'}
        </p>
        {newerEmptyWalk ? (
          <EmptyWalkNote walk={newerEmptyWalk} dogName={dogName} />
        ) : null}
      </div>
    );
  }

  const key = pottyKey(last);
  const ResultIcon = POTTY_ICON[key];
  const tone = key === 'neither' ? 'text-ink-muted' : POTTY_ICON_COLOR[key];
  const latestComment = newerEmptyWalk?.comments.at(-1) ?? null;

  return (
    <div className="flex flex-col gap-1.5 px-1">
      <p className="text-[13px] font-bold text-ink-muted">הפעם האחרונה</p>
      <p className="font-display text-[clamp(2rem,8vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink">
        לפני{' '}
        <span className="num">
          {compactGap(now.getTime() - last.occurredAt.getTime())}
        </span>
      </p>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13.5px] font-semibold text-ink-soft">
        <ResultIcon size={16} className={tone} />
        <span>
          {key === 'neither' ? 'כלום' : POTTY_ICON_LABEL[key]}
          {last.type === 'walk'
            ? ` · טיול עם ${last.walkerName ?? 'מישהו'}`
            : ` · ${last.placeLabel ?? 'בבית'}`}
        </span>
        <span aria-hidden="true" className="text-ink-muted">
          ·
        </span>
        <time
          dateTime={last.occurredAt.toISOString()}
          className="num font-semibold text-ink-muted"
        >
          {formatTime(last.occurredAt)}
        </time>
      </p>

      {newerEmptyWalk ? (
        <EmptyWalkNote
          walk={newerEmptyWalk}
          dogName={dogName}
          latestComment={latestComment?.text ?? null}
        />
      ) : null}
    </div>
  );
}

function EmptyWalkNote({
  walk,
  dogName,
  latestComment,
}: {
  walk: LogRecord;
  dogName: string;
  latestComment?: string | null;
}) {
  const comment = latestComment ?? walk.comments.at(-1)?.text ?? null;
  return (
    <div className="mt-0.5 flex items-start gap-2 rounded-control bg-surface-sunken/70 px-3 py-2 text-[13px]">
      <span aria-hidden="true" className="mt-px shrink-0 text-ink-muted">
        ↳
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="font-bold text-ink-muted">
          {dogName} לא עשה כלום בטיול האחרון
        </span>
        <span className="font-medium text-ink-soft">
          {comment ? `״${comment}״` : 'בלי פיפי ובלי קקי — גם זה מידע.'}
        </span>
      </span>
    </div>
  );
}

const POTTY_ICON_LABEL = {
  pee: 'פיפי',
  poop: 'קקי',
  both: 'פיפי וקקי',
  neither: 'כלום',
} as const;
