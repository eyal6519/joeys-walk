'use client';

import { memo } from 'react';

import type { LogRecord } from '@walklogger/shared';

import { LogItem } from './log-item';
import { EmptyState, SectionHeading } from './ui';

/** Today's entries. Memoized on the log array so the 30s clock does not re-render it. */
export const TodayList = memo(function TodayList({
  logs,
}: {
  logs: readonly LogRecord[];
}) {
  return (
    <section aria-labelledby="today-heading" className="flex flex-col gap-3">
      <SectionHeading
        id="today-heading"
        action={
          <span className="text-xs font-semibold tabular-nums text-ink-muted">
            {logs.length} {logs.length === 1 ? 'entry' : 'entries'}
          </span>
        }
      >
        Today
      </SectionHeading>
      {logs.length === 0 ? (
        <EmptyState
          title="Nothing logged today"
          hint="Anything you log today will show up here."
        />
      ) : (
        <ul className="flex flex-col gap-2.5">
          {logs.map((log) => (
            <LogItem key={log.id} log={log} />
          ))}
        </ul>
      )}
    </section>
  );
});
