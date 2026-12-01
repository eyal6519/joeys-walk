'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';

import {
  dailyBuckets,
  formatSpan,
  longestGapMs,
  placeBreakdown,
  summarize,
  walkerBreakdown,
} from '@walklogger/shared';

import { ChevronRightIcon } from '@/components/icons';
import { Card, EmptyState, PageHeader, Segmented, Spinner } from '@/components/ui';
import { useHousehold } from '@/providers/household-provider';

// Recharts is heavy and only needed here, so it is loaded on demand.
const DailyPottyChart = dynamic(
  () => import('@/components/stats-charts').then((m) => m.DailyPottyChart),
  { ssr: false, loading: () => <Spinner label="טוענים גרף" /> },
);

const RANGES = [7, 30, 90] as const;

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-card border border-line bg-surface-raised p-4 shadow-card">
      <span className="font-display text-[26px] font-extrabold leading-none num">
        {value}
      </span>
      <span className="text-[12px] font-semibold text-ink-muted">{label}</span>
    </div>
  );
}

/** The two figures a vet asks for; longer values need a full row, not a cell. */
function DerivedRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-t border-line py-2.5 first:border-t-0 first:pt-0">
      <span className="text-sm font-semibold">{label}</span>
      <span className="whitespace-nowrap font-display text-[24px] font-extrabold leading-none num">
        {value}
      </span>
    </div>
  );
}

function Breakdown({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: string }[];
}) {
  return (
    <Card>
      <h2 className="mb-3 text-[12.5px] font-bold text-ink-muted">{title}</h2>
      <ul className="flex flex-col">
        {rows.map((row) => (
          <li
            key={row.label}
            className="flex items-baseline justify-between border-t border-line py-2.5 first:border-t-0 first:pt-0"
          >
            <span className="font-semibold">{row.label}</span>
            <span className="text-sm font-medium text-ink-muted num">{row.value}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Stats() {
  const { logs, household } = useHousehold();
  const [days, setDays] = useState<(typeof RANGES)[number]>(7);

  const data = useMemo(() => {
    const now = new Date();
    const since = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
    const inRange = logs.filter((l) => l.occurredAt >= since);
    const gap = longestGapMs(inRange);
    return {
      summary: summarize(inRange),
      buckets: dailyBuckets(inRange, days, now),
      walkers: walkerBreakdown(inRange),
      places: placeBreakdown(inRange),
      gap: gap === null ? '–' : formatSpan(gap),
      count: inRange.length,
    };
  }, [logs, days]);

  return (
    <>
      <Link
        href="/settings"
        className="inline-flex min-h-11 items-center gap-1 self-start rounded-[0.6rem] px-1 text-[13.5px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ChevronRightIcon size={15} />
        חזרה להגדרות
      </Link>

      <PageHeader
        title="נתונים"
        subtitle={`לתמונה הגדולה של ${household.dogName} — וגם לוויטרינר`}
      />

      <Segmented
        label="תקופה"
        value={String(days)}
        onChange={(v) => setDays(Number(v) as (typeof RANGES)[number])}
        options={RANGES.map((range) => ({
          value: String(range),
          label: `${range} ימים`,
        }))}
      />

      {data.count === 0 ? (
        <EmptyState
          title="אין נתונים בתקופה הזו"
          hint="רשמו טיול או מציאה והם יופיעו כאן."
          pose="sheepish"
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Tile label="טיולים" value={String(data.summary.walks)} />
            <Tile label="מציאות בבית" value={String(data.summary.homeFinds)} />
            <Tile label="פיפי" value={String(data.summary.pee)} />
            <Tile label="קקי" value={String(data.summary.poop)} />
          </div>

          <Card className="flex flex-col">
            <DerivedRow
              label="קקי בממוצע ליום"
              value={(data.summary.poop / days).toFixed(1)}
            />
            <DerivedRow label="הפער הארוך ביותר" value={data.gap} />
          </Card>

          <Card>
            <h2 className="mb-3 text-[12.5px] font-bold text-ink-muted">
              פיפי וקקי לפי יום
            </h2>
            <DailyPottyChart buckets={data.buckets} />
          </Card>

          {data.walkers.length > 0 && (
            <Breakdown
              title={`מי מטייל עם ${household.dogName}`}
              rows={data.walkers.map((w) => ({
                label: w.name,
                value: `${w.walks} ${w.walks === 1 ? 'טיול' : 'טיולים'}${
                  w.totalMin > 0 ? ` · ${formatSpan(w.totalMin * 60_000)}` : ''
                }`,
              }))}
            />
          )}

          {data.places.length > 0 && (
            <Breakdown
              title="איפה בבית"
              rows={data.places.map((p) => ({ label: p.label, value: String(p.count) }))}
            />
          )}
        </>
      )}
    </>
  );
}

export default function StatsPage() {
  return <Stats />;
}
