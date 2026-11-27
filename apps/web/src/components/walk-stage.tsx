'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { formatStopwatch, type WalkLogInput } from '@walklogger/shared';

import { addWalkComment, createLog, deleteLog, updateLog } from '@/lib/data/logs';
import { useNow } from '@/lib/hooks/use-now';
import { walkInputFromRecord } from '@/lib/walk-log';
import {
  clearWalkTimer,
  setWalkTimerLog,
  startWalkTimer,
  useWalkTimer,
} from '@/lib/walk-timer';
import { useHousehold } from '@/providers/household-provider';
import { useToast } from '@/providers/toast-provider';

import { CommentComposer } from './comment-composer';
import { Glance } from './glance';
import { CheckIcon, PinIcon, PlusIcon, TimerIcon, WalkIcon } from './icons';
import { Joey } from './joey';
import { POTTY_ICON, POTTY_ICON_COLOR } from './potty';
import { Button, buttonClass, cx } from './ui';
import { formatTime } from '@/lib/utils/datetime';

type PendingWalk = { id: string; startedAt: number; input: WalkLogInput };

/**
 * The stage: the one thing the app is for.
 *
 * Idle, it answers "when did he last go" flatly and offers the two actions that
 * start everything — a walk or a find at home. Running, the same stage becomes
 * the live walk: timer, one-tap results that toggle, the family comment field,
 * and the way out (finish or discard). Joey's pose is the state.
 */
export function WalkStage() {
  const { household, logs, actor, isOwner } = useHousehold();
  const toast = useToast();
  const timer = useWalkTimer();
  const [pending, setPending] = useState<PendingWalk | null>(null);

  const activeWalk = useMemo(
    () => logs.find((log) => log.type === 'walk' && log.status === 'active') ?? null,
    [logs],
  );

  // A local timer covers the frame between the write and the listener; the
  // shared `active` walk wins as soon as it arrives, on every device.
  const localRunning = !activeWalk && timer !== null;
  const startedAt = activeWalk?.occurredAt.getTime() ?? timer?.startedAt ?? null;
  // A second-resolution clock only while a walk is on screen.
  const now = useNow(startedAt !== null ? 1000 : 30_000);

  // A local timer whose walk is gone (discarded on another phone, or finished
  // elsewhere) must not leave a phantom walk on this screen.
  useEffect(() => {
    if (!timer?.logId) return;
    const linked = logs.find((log) => log.id === timer.logId);
    if (linked?.status === 'active') return;
    if (new Date().getTime() - timer.startedAt < 10_000) return;
    clearWalkTimer();
  }, [logs, timer]);
  const runningLog = activeWalk;
  const currentPending = localRunning ? pending : null;
  const runningId = runningLog?.id ?? currentPending?.id ?? null;
  const walkerName =
    runningLog?.walkerName ?? currentPending?.input.walkerName ?? actor.name;
  const canDiscard = runningLog === null || runningLog.createdBy === actor.uid || isOwner;

  function start() {
    const startedAtMs = new Date().getTime();
    const input: WalkLogInput = {
      type: 'walk',
      occurredAt: new Date(startedAtMs),
      pee: false,
      poop: false,
      walkerUid: actor.uid,
      walkerName: actor.name,
      durationMin: null,
      note: null,
    };
    const created = createLog(household.id, actor, input, { active: true });
    startWalkTimer(startedAtMs);
    setWalkTimerLog(created.id, household.id);
    setPending({ id: created.id, startedAt: startedAtMs, input });
    created.done.catch((e: Error) => {
      clearWalkTimer();
      toast(`לא הצלחנו לפתוח טיול: ${e.message}`, 'error');
    });
  }

  function toggle(tap: 'pee' | 'poop') {
    if (!runningId) return;
    const base: WalkLogInput | null = runningLog
      ? walkInputFromRecord(runningLog)
      : currentPending?.input
        ? currentPending.input
        : null;
    if (!base) return;
    const input: WalkLogInput = {
      ...base,
      pee: tap === 'pee' ? !base.pee : base.pee,
      poop: tap === 'poop' ? !base.poop : base.poop,
    };
    if (currentPending) {
      setPending((value) => (value ? { ...value, input } : value));
    }
    updateLog(household.id, runningId, input, { status: 'active' }).catch((e: Error) =>
      toast(`לא הצלחנו לעדכן: ${e.message}`, 'error'),
    );
  }

  function discard() {
    if (!window.confirm('לבטל את הטיול? כל מה שנרשם במהלכו יימחק.')) return;
    if (runningId) {
      deleteLog(household.id, runningId).catch((e: Error) =>
        toast(`לא הצלחנו לבטל: ${e.message}`, 'error'),
      );
    }
    setPending(null);
    clearWalkTimer();
    toast('הטיול בוטל', 'info');
  }

  if (startedAt !== null && (runningLog || localRunning)) {
    const result = runningLog;
    const pendingInput = currentPending?.input;
    const pee = result?.pee ?? pendingInput?.pee ?? false;
    const poop = result?.poop ?? pendingInput?.poop ?? false;

    return (
      <section
        id="walk-stage"
        aria-labelledby="walk-stage-heading"
        className="animate-rise flex flex-col gap-4 rounded-card border border-line bg-surface-raised p-4 shadow-card"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-live">
              <TimerIcon size={14} />
              {walkerName === actor.name ? 'בטיול עכשיו' : `${walkerName} בטיול`}
            </span>
            <h2
              id="walk-stage-heading"
              className="text-[19px] font-extrabold leading-tight"
            >
              {household.dogName} בחוץ
            </h2>
            <p className="text-[12px] font-medium text-ink-muted">
              יצאו ב־<span className="num">{formatTime(new Date(startedAt))}</span>
            </p>
          </div>
          <p
            className="font-display text-[2rem] font-extrabold leading-none text-ink num"
            role="timer"
            aria-label={`זמן בטיול ${formatStopwatch(now.getTime() - startedAt)}`}
          >
            {formatStopwatch(now.getTime() - startedAt)}
          </p>
        </div>

        <Joey pose="walking" size={124} className="mx-auto" />

        <div className="grid grid-cols-2 gap-2.5">
          {(['pee', 'poop'] as const).map((tap) => {
            const Icon = POTTY_ICON[tap];
            const on = tap === 'pee' ? pee : poop;
            return (
              <button
                key={tap}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(tap)}
                className={cx(
                  'flex min-h-16 items-center justify-center gap-2 rounded-control border text-[16px] font-bold transition-[background-color,border-color,transform] duration-150 active:scale-[0.98]',
                  on
                    ? 'border-brand-strong bg-brand-soft text-ink shadow-sticker'
                    : 'border-line bg-surface-raised text-ink-soft hover:border-line-strong',
                )}
              >
                <Icon
                  size={20}
                  className={on ? POTTY_ICON_COLOR[tap] : 'text-ink-muted'}
                />
                {tap === 'pee' ? 'פיפי' : 'קקי'}
                {on ? <CheckIcon size={16} className="text-brand-strong" /> : null}
              </button>
            );
          })}
        </div>

        <p className="-mt-1 px-1 text-[12px] font-medium text-ink-muted">
          {pee || poop
            ? 'נשמר בטיול. הקישו שוב כדי להסיר.'
            : 'עוד לא סימנתם כלום — זה בסדר, אפשר גם בלי.'}
        </p>

        <CommentComposer
          onSend={(text) => {
            if (!runningId) return;
            addWalkComment(household.id, runningId, actor, text).catch((e: Error) =>
              toast(`לא הצלחנו לשלוח: ${e.message}`, 'error'),
            );
          }}
        />

        <div className="flex gap-2.5">
          <Link
            href={
              runningId
                ? `/log/edit?id=${runningId}&end=1`
                : `/log?type=walk&start=${startedAt}`
            }
            className={buttonClass('primary', 'flex-1')}
          >
            סיום ושמירה
          </Link>
          {canDiscard ? (
            <Button variant="ghost" onClick={discard}>
              ביטול
            </Button>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section
      id="walk-stage"
      aria-labelledby="walk-stage-heading"
      className="flex flex-col gap-4 rounded-card border border-line bg-surface-raised p-4 shadow-card"
    >
      <Glance logs={logs} now={now} dogName={household.dogName} />

      <Joey pose="idle" size={136} className="mx-auto -my-1" />

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={start}
          className="flex min-h-[76px] items-center gap-3 rounded-card border border-brand-strong bg-brand-strong px-5 text-start text-on-brand shadow-card transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.99]"
        >
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15"
          >
            <WalkIcon size={24} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[19px] font-extrabold leading-tight">יוצאים לטיול</span>
            <span className="text-[12.5px] font-medium text-on-brand/80">
              השעון יתחיל לרוץ, וגם המשפחה תדע
            </span>
          </span>
        </button>

        <Link
          href="/log?type=home"
          className="flex min-h-[68px] items-center gap-3 rounded-card border border-line-strong bg-surface-raised px-5 text-start text-ink shadow-sticker transition-colors duration-150 hover:bg-brand-soft/50 active:scale-[0.99]"
        >
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--color-peach)_65%,var(--color-surface-raised))] text-brand-strong"
          >
            <PinIcon size={22} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[17px] font-extrabold leading-tight">מצאנו בבית</span>
            <span className="text-[12.5px] font-medium text-ink-muted">
              פיפי, קקי, ואיפה זה היה
            </span>
          </span>
        </Link>
      </div>

      <Link
        href="/log"
        className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-[0.6rem] px-1 text-[13.5px] font-semibold text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong"
      >
        <PlusIcon size={16} />
        הוספת רשומה מהעבר
      </Link>
    </section>
  );
}
