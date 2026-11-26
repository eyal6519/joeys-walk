'use client';

import { useMemo } from 'react';

import { startOfDay } from '@walklogger/shared';

import { PawIcon } from '@/components/icons';
import { LastPottyCard } from '@/components/last-potty-card';
import { QuickLog } from '@/components/quick-log';
import { TodayList } from '@/components/today-list';
import { useNow } from '@/lib/hooks/use-now';
import { useHousehold } from '@/providers/household-provider';

function Dashboard() {
  const { household, logs } = useHousehold();
  const now = useNow(30_000);
  const startMs = startOfDay(now).getTime();
  const today = useMemo(
    () => logs.filter((log) => log.occurredAt.getTime() >= startMs),
    [logs, startMs],
  );

  return (
    <>
      <header className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-11 place-items-center rounded-[0.9rem] bg-brand-strong text-on-brand shadow-card"
        >
          <PawIcon size={24} />
        </span>
        <div className="flex flex-col">
          <h1 className="font-display text-[26px] font-extrabold leading-none">
            Joey&rsquo;s Log
          </h1>
          <p className="text-[13px] font-medium text-ink-muted">{household.name}</p>
        </div>
      </header>

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start lg:gap-8">
        <div className="flex flex-col gap-6 lg:sticky lg:top-7">
          <LastPottyCard logs={logs} now={now} dogName={household.dogName} />
          <QuickLog />
        </div>
        <TodayList logs={today} />
      </div>
    </>
  );
}

export default function HomePage() {
  return <Dashboard />;
}
