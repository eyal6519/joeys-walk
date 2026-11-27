'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { CommentComposer } from '@/components/comment-composer';
import { ChevronRightIcon, TrashIcon } from '@/components/icons';
import { LogForm } from '@/components/log-form';
import { Button, Card, EmptyState, PageHeader, Spinner } from '@/components/ui';
import { WalkComments } from '@/components/walk-comments';
import {
  addWalkComment,
  deleteLog,
  deleteWalkComment,
  restoreLog,
  restoreWalkComment,
  updateLog,
  updateWalkComment,
} from '@/lib/data/logs';
import { finishDurationMin } from '@/lib/walk-log';
import { clearWalkTimer, readWalkTimer } from '@/lib/walk-timer';
import { formatTime } from '@/lib/utils/datetime';
import { useHousehold } from '@/providers/household-provider';
import { useToast } from '@/providers/toast-provider';

function EditLog() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get('id');
  const toast = useToast();
  const { household, logs, actor, isOwner } = useHousehold();

  const log = logs.find((entry) => entry.id === id);
  if (!log) {
    return (
      <EmptyState
        title="הרשומה לא נמצאה"
        hint="אולי היא נמחקה, או שהיא ישנה יותר מההיסטוריה שנטענה."
        action={<Button onClick={() => router.replace('/history')}>ליומן</Button>}
      />
    );
  }
  const entry = log;
  const canDelete = entry.createdBy === actor.uid || isOwner;

  // Reached from the running walk's "סיום ושמירה": the walk already exists as
  // active, so finishing adds the duration and closes it.
  const finishing = params.get('end') === '1' && entry.type === 'walk';

  function sendComment(text: string) {
    addWalkComment(household.id, entry.id, actor, text).catch((e: Error) =>
      toast(`לא הצלחנו לשלוח: ${e.message}`, 'error'),
    );
  }

  function editComment(commentId: string, text: string) {
    updateWalkComment(household.id, entry.id, entry.comments, commentId, text).catch(
      (e: Error) => toast(`לא הצלחנו לשמור: ${e.message}`, 'error'),
    );
  }

  function removeComment(comment: (typeof entry.comments)[number]) {
    deleteWalkComment(household.id, entry.id, entry.comments, comment.id).catch(
      (e: Error) => toast(`לא הצלחנו למחוק: ${e.message}`, 'error'),
    );
    toast('העדכון נמחק', 'info', {
      label: 'ביטול',
      onAction: () => {
        restoreWalkComment(household.id, entry.id, comment).catch((e: Error) =>
          toast(`לא הצלחנו לשחזר: ${e.message}`, 'error'),
        );
      },
    });
  }

  function removeLog() {
    deleteLog(household.id, entry.id).catch((e: Error) =>
      toast(`לא הצלחנו למחוק: ${e.message}`, 'error'),
    );
    if (readWalkTimer()?.logId === entry.id) clearWalkTimer();
    toast('הרשומה נמחקה', 'info', {
      label: 'ביטול',
      onAction: () => {
        restoreLog(household.id, actor, entry).done.catch((e: Error) =>
          toast(`לא הצלחנו לשחזר: ${e.message}`, 'error'),
        );
      },
    });
    router.replace('/history');
  }

  return (
    <>
      <Link
        href={finishing ? '/' : '/history'}
        className="inline-flex min-h-11 items-center gap-1 self-start rounded-[0.6rem] px-1 text-[13.5px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ChevronRightIcon size={15} />
        {finishing ? 'חזרה לטיול' : 'חזרה ליומן'}
      </Link>

      <PageHeader
        title={finishing ? 'סיום טיול' : 'עריכת רשומה'}
        subtitle={
          finishing
            ? `התחיל ב־${formatTime(entry.occurredAt)}`
            : `נרשם על ידי ${entry.createdByName}`
        }
      />

      {entry.type === 'walk' ? (
        <Card id="comments" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-[16px] font-extrabold">מה קרה בדרך</h2>
            <p className="text-[13px] font-medium text-ink-muted">
              העדכונים האלה הם הסיפור של הטיול — גם מי שקורא אחר כך.
            </p>
          </div>
          <WalkComments
            comments={entry.comments}
            legacyNote={entry.note}
            editable
            onUpdate={editComment}
            onDelete={removeComment}
          />
          <div className="border-t border-line pt-3">
            <CommentComposer
              onSend={sendComment}
              label="הוספת עדכון לטיול"
              placeholder="עוד משהו שקרה?"
            />
          </div>
        </Card>
      ) : null}

      <Card>
        <LogForm
          initial={{
            type: entry.type,
            occurredAt: entry.occurredAt,
            durationMin: finishing
              ? finishDurationMin(
                  entry.durationMin,
                  entry.occurredAt.getTime(),
                  new Date().getTime(),
                )
              : entry.durationMin,
            existing: log,
          }}
          submitLabel={finishing ? 'סיום ושמירה' : 'שמירת שינויים'}
          onCancel={() => router.back()}
          onSubmit={(input) => {
            updateLog(
              household.id,
              entry.id,
              input,
              finishing ? { status: 'done' } : {},
            ).catch((e: Error) => toast(`לא הצלחנו לשמור: ${e.message}`, 'error'));
            if (finishing) clearWalkTimer();
            toast(finishing ? 'הטיול נשמר' : 'נשמר', 'info');
            router.replace(finishing ? '/' : '/history');
          }}
        />
      </Card>

      {canDelete ? (
        <Button variant="danger" onClick={removeLog}>
          <TrashIcon size={18} />
          מחיקת הרשומה
        </Button>
      ) : null}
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
