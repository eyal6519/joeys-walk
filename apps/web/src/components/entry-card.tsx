'use client';

import Link from 'next/link';
import { useState } from 'react';

import type { LogRecord } from '@walklogger/shared';

import { deleteLog, restoreLog } from '@/lib/data/logs';
import { clearWalkTimer, readWalkTimer } from '@/lib/walk-timer';
import { formatTime } from '@/lib/utils/datetime';
import { useHousehold } from '@/providers/household-provider';
import { useToast } from '@/providers/toast-provider';

import {
  ChevronDownIcon,
  CommentIcon,
  PencilIcon,
  PinIcon,
  PlusIcon,
  TrashIcon,
  WalkIcon,
} from './icons';
import { describePotty, POTTY_ICON, POTTY_TONE, pottyKey } from './potty';
import { cx, Pill } from './ui';
import { WalkComments } from './walk-comments';

function commentCount(log: LogRecord): string {
  if (log.comments.length === 0) return '';
  if (log.comments.length === 1) return 'עדכון אחד';
  return `${log.comments.length} עדכונים`;
}

function meta(log: LogRecord): string {
  if (log.type === 'home') return log.placeLabel ?? 'בבית';
  const parts = [`עם ${log.walkerName ?? 'מישהו'}`];
  if (log.durationMin !== null) parts.push(`${log.durationMin} דק׳`);
  return parts.join(' · ');
}

/**
 * One entry in the walk book. A walk expands in place to show the comments it
 * carries — the record of why the walk went the way it went — plus the ways to
 * correct it. A find at home is a single row.
 */
export function EntryCard({
  log,
  showDate = false,
}: {
  log: LogRecord;
  showDate?: boolean;
}) {
  const { household, actor, isOwner } = useHousehold();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const key = pottyKey(log);
  const ResultIcon = POTTY_ICON[key];
  const running = log.type === 'walk' && log.status === 'active';
  const canDelete = log.createdBy === actor.uid || isOwner;
  const count = commentCount(log);
  const hasThread = log.comments.length > 0 || Boolean(log.note);

  function remove() {
    const wasRunning = readWalkTimer()?.logId === log.id;
    deleteLog(household.id, log.id).catch((e: Error) =>
      toast(`לא הצלחנו למחוק: ${e.message}`, 'error'),
    );
    if (wasRunning) clearWalkTimer();
    toast('הרשומה נמחקה', 'info', {
      label: 'ביטול',
      onAction: () => {
        restoreLog(household.id, actor, log).done.catch((e: Error) =>
          toast(`לא הצלחנו לשחזר: ${e.message}`, 'error'),
        );
      },
    });
  }

  return (
    <li className="overflow-hidden rounded-control border border-line bg-surface-raised shadow-card">
      <div className="flex items-stretch">
        <button
          type="button"
          onClick={() => (log.type === 'walk' ? setOpen((v) => !v) : undefined)}
          aria-expanded={log.type === 'walk' ? open : undefined}
          className={cx(
            'flex min-h-[68px] flex-1 items-center gap-3 p-3 text-start transition-colors',
            log.type === 'walk' && 'hover:bg-brand-soft/40',
          )}
        >
          <span
            aria-hidden="true"
            className={cx(
              'grid size-11 shrink-0 place-items-center rounded-[0.9rem]',
              running
                ? 'bg-[color-mix(in_oklab,var(--color-mint)_60%,var(--color-surface-raised))] text-live'
                : POTTY_TONE[key],
            )}
          >
            {running ? <WalkIcon size={22} /> : <ResultIcon size={22} />}
          </span>

          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex items-center gap-1.5 text-[15.5px] font-extrabold leading-tight">
              {running ? 'בטיול עכשיו' : describePotty(log)}
              {running ? null : log.type === 'walk' ? (
                <WalkIcon size={14} className="shrink-0 text-ink-muted" />
              ) : (
                <PinIcon size={14} className="shrink-0 text-ink-muted" />
              )}
            </span>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] font-medium text-ink-muted">
              <span className="truncate">{meta(log)}</span>
              {running ? (
                <Pill tone="mint">עכשיו</Pill>
              ) : count ? (
                <Pill tone="mint">
                  <CommentIcon size={12} />
                  {count}
                </Pill>
              ) : null}
              {log.type === 'walk' &&
              !running &&
              !hasThread &&
              log.durationMin === null ? (
                <span className="text-danger">בלי משך</span>
              ) : null}
            </span>
          </span>

          <span className="flex shrink-0 flex-col items-end gap-1">
            <time
              dateTime={log.occurredAt.toISOString()}
              className="text-[13px] font-semibold text-ink-soft num"
            >
              {showDate
                ? log.occurredAt.toLocaleDateString('he-IL', {
                    day: 'numeric',
                    month: 'short',
                  })
                : formatTime(log.occurredAt)}
            </time>
            {log.type === 'walk' ? (
              <ChevronDownIcon
                size={16}
                className={cx(
                  'text-ink-muted transition-transform duration-200',
                  open && 'rotate-180',
                )}
              />
            ) : null}
          </span>
        </button>

        {log.type === 'home' ? (
          <Link
            href={`/log/edit?id=${encodeURIComponent(log.id)}`}
            aria-label={`עריכת ${describePotty(log)} ב${log.placeLabel ?? 'בית'}`}
            className="grid w-11 shrink-0 place-items-center border-s border-line text-ink-muted transition-colors hover:bg-brand-soft/40 hover:text-ink"
          >
            <PencilIcon size={17} />
          </Link>
        ) : null}
      </div>

      {log.type === 'walk' && open ? (
        <div className="animate-rise flex flex-col gap-3 border-t border-line bg-surface/60 p-3">
          <WalkComments comments={log.comments} legacyNote={log.note} />
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              href={`/log/edit?id=${encodeURIComponent(log.id)}#comments`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface-raised px-3 text-[13px] font-bold text-ink-soft shadow-sticker transition-colors hover:text-ink"
            >
              <PlusIcon size={15} />
              עדכון
            </Link>
            <Link
              href={`/log/edit?id=${encodeURIComponent(log.id)}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink"
            >
              <PencilIcon size={15} />
              עריכה
            </Link>
            {canDelete ? (
              <button
                type="button"
                onClick={remove}
                className="ms-auto inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold text-ink-muted transition-colors hover:bg-surface-raised hover:text-danger"
              >
                <TrashIcon size={15} />
                מחיקה
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </li>
  );
}
