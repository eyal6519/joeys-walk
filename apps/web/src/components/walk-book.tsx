'use client';

import Link from 'next/link';

import type { LogRecord } from '@walklogger/shared';

import { EntryCard } from './entry-card';
import { ChevronLeftIcon } from './icons';
import { EmptyState, SectionHeading } from './ui';

function countLabel(count: number): string {
  if (count === 0) return '';
  if (count === 1) return 'רשומה אחת';
  return `${count} רשומות`;
}

/** Today's finished entries under the stage: the walk book, newest first. */
export function WalkBook({ logs }: { logs: readonly LogRecord[] }) {
  return (
    <section aria-labelledby="today-heading" className="flex flex-col gap-3">
      <SectionHeading
        id="today-heading"
        action={
          <span className="text-[12px] font-semibold text-ink-muted">
            {countLabel(logs.length)}
          </span>
        }
      >
        היום
      </SectionHeading>

      {logs.length === 0 ? (
        <EmptyState
          title="עוד לא רשמנו היום"
          hint="הטיול או המציאה הראשונים יופיעו כאן, עם כל מה שסיפרתם בדרך."
          pose="idle"
        />
      ) : (
        <ul className="flex flex-col gap-2.5">
          {logs.map((log) => (
            <EntryCard key={log.id} log={log} />
          ))}
        </ul>
      )}

      <Link
        href="/history"
        className="inline-flex min-h-11 items-center gap-1 self-start rounded-[0.6rem] px-1 text-[13.5px] font-semibold text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong"
      >
        לכל ההיסטוריה
        <ChevronLeftIcon size={15} />
      </Link>
    </section>
  );
}
