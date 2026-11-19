'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { LogForm } from '@/components/log-form';
import { Button, Card, EmptyState, PageHeader, Spinner } from '@/components/ui';
import { deleteLog, updateLog } from '@/lib/data/logs';
import { finishDurationMin } from '@/lib/walk-log';
import { clearWalkTimer, readWalkTimer } from '@/lib/walk-timer';
import { useHousehold } from '@/providers/household-provider';
import { useToast } from '@/providers/toast-provider';

function EditLog() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get('id');
  const toast = useToast();
  const { household, logs, actor, isOwner } = useHousehold();

  const log = logs.find((l) => l.id === id);
  if (!log) {
    return (
      <EmptyState
        title="Entry not found"
        hint="It may have been deleted, or it is older than the history we keep loaded."
        action={
          <Button onClick={() => router.replace('/history')}>Back to history</Button>
        }
      />
    );
  }
  const canDelete = log.createdBy === actor.uid || isOwner;

  // Reached from the running walk's "Finish & log": the entry already exists
  // (the first pee or poop during the walk wrote it), so finishing only adds
  // how long the walk took.
  const finishing = params.get('end') === '1' && log.type === 'walk';

  return (
    <>
      <PageHeader
        title={finishing ? 'Finish walk' : 'Edit entry'}
        subtitle={
          finishing
            ? `Started at ${log.occurredAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
            : `Logged by ${log.createdByName}`
        }
      />
      <Card>
        <LogForm
          initial={{
            type: log.type,
            occurredAt: log.occurredAt,
            durationMin: finishing
              ? finishDurationMin(
                  log.durationMin,
                  log.occurredAt.getTime(),
                  new Date().getTime(),
                )
              : log.durationMin,
            existing: log,
          }}
          submitLabel={finishing ? 'Finish walk' : 'Save changes'}
          onCancel={() => router.back()}
          onSubmit={(input) => {
            updateLog(household.id, log.id, input).catch((e: Error) =>
              toast(`Could not save changes: ${e.message}`, 'error'),
            );
            if (finishing) clearWalkTimer();
            toast('Saved', 'info');
            router.replace(finishing ? '/' : '/history');
          }}
        />
      </Card>
      {canDelete && (
        <Button
          variant="danger"
          onClick={() => {
            if (!window.confirm('Delete this entry? This cannot be undone.')) return;
            deleteLog(household.id, log.id).catch((e: Error) =>
              toast(`Could not delete: ${e.message}`, 'error'),
            );
            if (readWalkTimer()?.logId === log.id) clearWalkTimer();
            toast('Deleted', 'info');
            router.replace('/history');
          }}
        >
          Delete entry
        </Button>
      )}
    </>
  );
}

export default function EditLogPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <EditLog />
    </Suspense>
  );
}
