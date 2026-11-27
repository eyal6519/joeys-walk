'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useRef, useState } from 'react';

import { ChevronRightIcon } from '@/components/icons';
import { LogForm } from '@/components/log-form';
import { Card, PageHeader, Spinner } from '@/components/ui';
import { createLog } from '@/lib/data/logs';
import { clearWalkTimer } from '@/lib/walk-timer';
import { useHousehold } from '@/providers/household-provider';
import { useToast } from '@/providers/toast-provider';

function NewLog() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const { household, actor } = useHousehold();
  // A double tap on Save must not queue a second entry.
  const saving = useRef(false);

  // Computed once so the form's defaults do not shift while the user is typing.
  const [initial] = useState(() => {
    const type = params.get('type') === 'home' ? 'home' : 'walk';
    const startedAt = Number(params.get('start'));
    const now = new Date().getTime();
    const useStart =
      type === 'walk' && Number.isFinite(startedAt) && startedAt > 0 && startedAt <= now;
    return {
      type: type as 'walk' | 'home',
      occurredAt: useStart ? new Date(startedAt) : new Date(now),
      durationMin: useStart ? Math.max(1, Math.round((now - startedAt) / 60_000)) : null,
    };
  });

  return (
    <>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-1 self-start rounded-[0.6rem] px-1 text-[13.5px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ChevronRightIcon size={15} />
        חזרה הביתה
      </Link>

      <PageHeader
        title="רשומה חדשה"
        subtitle={`משהו שכבר קרה — עבור ${household.dogName}`}
      />
      <Card>
        <LogForm
          initial={initial}
          submitLabel="שמירת רשומה"
          onCancel={() => router.back()}
          onSubmit={(input) => {
            if (saving.current) return;
            saving.current = true;
            // Do not await: offline, this resolves only after reconnecting.
            createLog(household.id, actor, input).done.catch((e: Error) => {
              saving.current = false;
              toast(`לא הצלחנו לשמור: ${e.message}`, 'error');
            });
            if (input.type === 'walk') clearWalkTimer();
            toast('נשמר', 'info');
            router.replace('/');
          }}
        />
      </Card>
    </>
  );
}

export default function NewLogPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <NewLog />
    </Suspense>
  );
}
