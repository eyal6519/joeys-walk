'use client';

import Link from 'next/link';

import { startWalkTimer, useWalkTimer } from '@/lib/walk-timer';

import { ChevronRightIcon, PinIcon, PlusIcon, WalkIcon } from './icons';
import { WalkTimerPanel } from './walk-timer';

const ROW =
  'flex min-h-[74px] w-full items-center gap-3.5 px-4 py-3.5 text-left ' +
  'transition-colors duration-150 hover:bg-brand-soft/60 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-strong';

function IconBadge({
  icon: Icon,
  tone,
}: {
  icon: typeof PinIcon;
  tone: 'brand' | 'live';
}) {
  return (
    <span
      aria-hidden="true"
      className={
        tone === 'live'
          ? 'grid size-11 shrink-0 place-items-center rounded-[0.8rem] bg-[color-mix(in_oklab,var(--color-live)_14%,transparent)] text-live'
          : 'grid size-11 shrink-0 place-items-center rounded-[0.8rem] bg-brand-soft text-brand-strong'
      }
    >
      <Icon size={22} />
    </span>
  );
}

/**
 * The two things a caregiver does from the home screen, in one control: log a
 * find at home, or start a walk (which becomes the live timer in place). The
 * quiet link below is the path for anything that already happened.
 */
export function QuickLog() {
  const timer = useWalkTimer();

  return (
    <section aria-label="Log an entry" className="flex flex-col gap-2.5">
      <div className="overflow-hidden rounded-card border border-line bg-surface-raised shadow-card">
        <Link href="/log?type=home" className={ROW}>
          <IconBadge icon={PinIcon} tone="brand" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[16px] font-bold leading-tight">Found at home</span>
            <span className="text-[13px] font-medium text-ink-muted">
              Pee, poop, and where
            </span>
          </span>
          <ChevronRightIcon size={18} className="shrink-0 text-ink-muted" />
        </Link>

        <div aria-hidden="true" className="mx-4 h-px bg-line" />

        {timer ? (
          <WalkTimerPanel timer={timer} />
        ) : (
          <button type="button" onClick={startWalkTimer} className={ROW}>
            <IconBadge icon={WalkIcon} tone="live" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[16px] font-bold leading-tight">Start a walk</span>
              <span className="text-[13px] font-medium text-ink-muted">
                The timer runs while you&rsquo;re out
              </span>
            </span>
            <ChevronRightIcon size={18} className="shrink-0 text-ink-muted" />
          </button>
        )}
      </div>

      <Link
        href="/log"
        className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-[0.5rem] px-1 text-sm font-semibold text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong"
      >
        <PlusIcon size={16} />
        Add a past entry
      </Link>
    </section>
  );
}
