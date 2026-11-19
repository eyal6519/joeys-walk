'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';

import { formatStopwatch, type WalkLogInput } from '@walklogger/shared';

import { createLog, deleteLog, updateLog } from '@/lib/data/logs';
import { useNow } from '@/lib/hooks/use-now';
import { buildWalkTapInput, walkSnapshot, type PottyTap } from '@/lib/walk-log';
import {
  clearWalkTimer,
  startWalkTimer,
  setWalkTimerLog,
  useWalkTimer,
} from '@/lib/walk-timer';
import { useHousehold } from '@/providers/household-provider';
import { useToast } from '@/providers/toast-provider';

import { TimerIcon, WalkIcon } from './icons';
import { POTTY_ICON, POTTY_ICON_COLOR, POTTY_LABEL } from './potty';
import { ActionTile, buttonClass, Button } from './ui';

/** What the last tap on this walk wrote, before the log list reflects it. */
type PendingTap = { startedAt: number; logId: string; input: WalkLogInput };

/**
 * Start/stop timer for a walk. The start time is persisted, so closing the app
 * does not lose it. The first pee or poop tapped during the walk writes the walk
 * entry; later taps and the finish form update that same entry.
 */
export function WalkTimerCard() {
  const timer = useWalkTimer();
  const now = useNow(1000);
  const toast = useToast();
  const { household, logs, actor } = useHousehold();
  // The entry id and what was just written are known before the log list
  // reflects them, so a fast second tap updates that entry instead of creating
  // a duplicate walk. The ref lets a tap fired before the re-render see it too.
  const [pendingTap, setPendingTap] = useState<PendingTap | null>(null);
  const pendingRef = useRef<PendingTap | null>(null);

  if (timer === null) {
    return (
      <ActionTile
        onClick={startWalkTimer}
        icon={WalkIcon}
        title="Going for a walk?"
        subtitle="Start the timer"
        tone="live"
      />
    );
  }

  const startedAt = timer.startedAt;
  const timerLogId = timer.logId;
  const hid = timer.householdId ?? household.id;
  const activePending = pendingTap?.startedAt === startedAt ? pendingTap : null;
  const logId = timerLogId ?? activePending?.logId ?? null;
  const entry = logId ? (logs.find((log) => log.id === logId) ?? null) : null;
  const current = entry ?? (activePending ? walkSnapshot(activePending.input) : null);

  function rememberTap(next: PendingTap) {
    pendingRef.current = next;
    setPendingTap(next);
  }

  function logTap(tap: PottyTap) {
    const label = POTTY_LABEL[tap];
    // Read the ref, not the render, so two taps in one frame still merge.
    const latest =
      pendingRef.current?.startedAt === startedAt ? pendingRef.current : null;
    const latestLogId = timerLogId ?? latest?.logId ?? null;
    const existing = entry ?? (latest ? walkSnapshot(latest.input) : null);
    const input = buildWalkTapInput({ startedAt, actor, existing, tap });

    if (latestLogId) {
      rememberTap({ startedAt, logId: latestLogId, input });
      updateLog(hid, latestLogId, input).catch((e: Error) =>
        toast(`Could not add ${label.toLowerCase()}: ${e.message}`, 'error'),
      );
    } else {
      // The entry's id is available now, so the timer can point at it before the
      // write reaches the server; the rest of the UI reads it from the log list.
      const created = createLog(hid, actor, input);
      rememberTap({ startedAt, logId: created.id, input });
      setWalkTimerLog(created.id, hid);
      created.done.catch((e: Error) =>
        toast(`Could not save this walk: ${e.message}`, 'error'),
      );
    }
    toast(`${label} added to this walk`, 'info');
  }

  return (
    <div className="flex flex-col gap-4 rounded-control border border-live/40 bg-[color-mix(in_oklab,var(--color-live)_10%,var(--color-surface-raised))] p-4 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.14em] text-live">
          <TimerIcon size={15} />
          Walk in progress
        </span>
        <p
          className="font-display text-3xl font-extrabold tabular-nums"
          role="timer"
          aria-label={`Elapsed ${formatStopwatch(now.getTime() - startedAt)}`}
        >
          {formatStopwatch(now.getTime() - startedAt)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {(['pee', 'poop'] as const).map((tap) => {
          const Icon = POTTY_ICON[tap];
          const already = current?.[tap] ?? false;
          return (
            <Button
              key={tap}
              variant="secondary"
              onClick={() => logTap(tap)}
              aria-label={already ? `Log ${tap} again` : `Log ${tap}`}
            >
              <Icon size={19} className={POTTY_ICON_COLOR[tap]} />
              Log {POTTY_LABEL[tap].toLowerCase()}
            </Button>
          );
        })}
      </div>

      <div className="flex gap-3">
        <Link
          href={
            logId ? `/log/edit?id=${logId}&end=1` : `/log?type=walk&start=${startedAt}`
          }
          className={buttonClass('primary', 'flex-1')}
        >
          Finish &amp; log
        </Link>
        <Button
          variant="secondary"
          onClick={() => {
            if (
              !window.confirm(
                'Discard this walk? Anything logged during it will be deleted.',
              )
            )
              return;
            if (logId) {
              deleteLog(hid, logId).catch((e: Error) =>
                toast(`Could not discard this walk: ${e.message}`, 'error'),
              );
            }
            clearWalkTimer();
          }}
        >
          Discard
        </Button>
      </div>
    </div>
  );
}
