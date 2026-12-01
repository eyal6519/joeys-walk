'use client';

import { useState } from 'react';

import type { WalkComment } from '@walklogger/shared';

import { formatTime } from '@/lib/utils/datetime';

import { CheckIcon, PencilIcon, TrashIcon, XIcon } from './icons';
import { cx } from './ui';

function CommentRow({
  comment,
  editable,
  onUpdate,
  onDelete,
}: {
  comment: WalkComment;
  editable: boolean;
  onUpdate?: (commentId: string, text: string) => void;
  onDelete?: (comment: WalkComment) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.text);

  return (
    <li className="group flex gap-2.5 border-s-2 border-line ps-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="flex flex-wrap items-baseline gap-x-2 text-[11.5px] font-bold text-ink-muted">
          <span className="text-ink-soft">{comment.authorName}</span>
          <time dateTime={comment.createdAt.toISOString()} className="num">
            {formatTime(comment.createdAt)}
          </time>
        </p>
        {editing ? (
          <form
            className="flex items-center gap-1.5"
            onSubmit={(event) => {
              event.preventDefault();
              const text = draft.trim();
              if (!text) return;
              onUpdate?.(comment.id, text);
              setEditing(false);
            }}
          >
            <input
              aria-label="עריכת העדכון"
              className="min-h-9 min-w-0 flex-1 rounded-[0.6rem] border border-line-strong bg-surface-raised px-2.5 text-[14px]"
              maxLength={500}
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button
              type="submit"
              aria-label="שמירת העדכון"
              className="grid size-9 shrink-0 place-items-center rounded-full text-live hover:bg-mint/40"
            >
              <CheckIcon size={17} />
            </button>
            <button
              type="button"
              aria-label="ביטול"
              onClick={() => {
                setDraft(comment.text);
                setEditing(false);
              }}
              className="grid size-9 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-surface-sunken"
            >
              <XIcon size={16} />
            </button>
          </form>
        ) : (
          <p className="text-[14.5px] font-medium leading-snug break-words text-ink">
            {comment.text}
          </p>
        )}
      </div>

      {editable && !editing ? (
        <div className="flex shrink-0 items-start gap-0.5 pt-0.5">
          <button
            type="button"
            aria-label={`עריכת העדכון של ${comment.authorName}`}
            onClick={() => setEditing(true)}
            className="grid size-8 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink"
          >
            <PencilIcon size={15} />
          </button>
          <button
            type="button"
            aria-label={`מחיקת העדכון של ${comment.authorName}`}
            onClick={() => onDelete?.(comment)}
            className="grid size-8 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface-sunken hover:text-danger"
          >
            <TrashIcon size={15} />
          </button>
        </div>
      ) : null}
    </li>
  );
}

/** The walk's own thread: what happened, in whose words, at what time. */
export function WalkComments({
  comments,
  legacyNote,
  editable = false,
  onUpdate,
  onDelete,
  className,
}: {
  comments: readonly WalkComment[];
  legacyNote?: string | null;
  editable?: boolean;
  onUpdate?: (commentId: string, text: string) => void;
  onDelete?: (comment: WalkComment) => void;
  className?: string;
}) {
  if (comments.length === 0 && !legacyNote) {
    return (
      <p className={cx('text-[13px] font-medium text-ink-muted', className)}>
        עוד אין עדכונים על הטיול הזה.
      </p>
    );
  }

  return (
    <ul className={cx('flex flex-col gap-3', className)}>
      {legacyNote ? (
        <li className="flex gap-2.5 border-s-2 border-line ps-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-[11.5px] font-bold text-ink-muted">הערה</p>
            <p className="text-[14.5px] font-medium leading-snug break-words text-ink">
              {legacyNote}
            </p>
          </div>
        </li>
      ) : null}
      {comments.map((comment) => (
        <CommentRow
          key={comment.id}
          comment={comment}
          editable={editable}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
