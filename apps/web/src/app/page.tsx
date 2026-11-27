'use client';

import { useMemo } from 'react';

import { startOfDay } from '@walklogger/shared';

import { JoeyMark } from '@/components/joey';
import { WalkBook } from '@/components/walk-book';
import { WalkStage } from '@/components/walk-stage';
import { useNow } from '@/lib/hooks/use-now';
import { useHousehold } from '@/providers/household-provider';

function Dashboard() {
  const { household, logs } = useHousehold();
  const now = useNow(60_000);
  const startMs = startOfDay(now).getTime();
  const today = useMemo(
    () =>
      logs.filter(
        (log) => log.occurredAt.getTime() >= startMs && log.status !== 'active',
      ),
    [logs, startMs],
  );

  return (
    <>
      <header className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-12 place-items-center rounded-[1.1rem] bg-brand-soft shadow-sticker"
        >
          <JoeyMark size={38} />
        </span>
        <div className="flex flex-col">
          <h1 className="font-display text-[23px] font-extrabold leading-none">
            היומן של ג&rsquo;ואי
          </h1>
          <p className="text-[13px] font-medium text-ink-muted">{household.name}</p>
        </div>
      </header>

      <div className="flex flex-col gap-7 lg:grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start lg:gap-8">
        <div className="lg:sticky lg:top-7">
          <WalkStage />
        </div>
        <WalkBook logs={today} />
      </div>
    </>
  );
}

export default function HomePage() {
  return <Dashboard />;
}
