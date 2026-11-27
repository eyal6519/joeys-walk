import {
  arrayUnion,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';

import {
  commentInputSchema,
  logInputSchema,
  type LogInput,
  type LogRecord,
  type WalkComment,
} from '@walklogger/shared';

import { logFromDoc } from '@/lib/firebase/converters';
import { isPreview } from '@/lib/preview';
import {
  previewAddComment,
  previewCreateLog,
  previewDeleteComment,
  previewDeleteLog,
  previewUpdateComment,
  previewUpdateLog,
} from '@/lib/preview/store';

import { logsCol, type Actor } from './refs';

function logPayload(input: LogInput) {
  return {
    type: input.type,
    occurredAt: Timestamp.fromDate(input.occurredAt),
    pee: input.pee,
    poop: input.poop,
    note: input.note,
    placeId: input.type === 'home' ? input.placeId : null,
    placeLabel: input.type === 'home' ? input.placeLabel : null,
    walkerUid: input.type === 'walk' ? input.walkerUid : null,
    walkerName: input.type === 'walk' ? input.walkerName : null,
    durationMin: input.type === 'walk' ? input.durationMin : null,
  };
}

function commentPayload(comment: WalkComment) {
  return {
    id: comment.id,
    text: comment.text,
    createdAt: Timestamp.fromDate(comment.createdAt),
    authorUid: comment.authorUid,
    authorName: comment.authorName,
  };
}

/** A created entry: its id is available at once, the write settles later. */
export type CreatedLog = { id: string; done: Promise<void> };

export type CreateLogOptions = {
  /** A walk that just started: visible as running to every caregiver. */
  active?: boolean;
  /** Used when an undo restores a deleted walk together with its comments. */
  comments?: readonly WalkComment[];
};

/**
 * The id is returned synchronously so a caller can point at the entry while the
 * write is still queued. Do NOT block the UI on `done`: with offline
 * persistence it only settles once the server acknowledges, which may be much
 * later in a park with no signal. Validation errors throw synchronously.
 */
export function createLog(
  hid: string,
  actor: Actor,
  raw: LogInput,
  options: CreateLogOptions = {},
): CreatedLog {
  const input = logInputSchema.parse(raw);
  if (isPreview()) {
    return {
      id: previewCreateLog(input, actor, options.active, options.comments),
      done: Promise.resolve(),
    };
  }
  const ref = doc(logsCol(hid));
  return {
    id: ref.id,
    done: setDoc(ref, {
      ...logPayload(input),
      status: options.active ? 'active' : 'done',
      comments: options.comments?.map(commentPayload) ?? [],
      createdBy: actor.uid,
      createdByName: actor.name,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  };
}

export function updateLog(
  hid: string,
  id: string,
  raw: LogInput,
  options: { status?: 'active' | 'done' } = {},
): Promise<void> {
  const input = logInputSchema.parse(raw);
  if (isPreview()) {
    previewUpdateLog(id, input);
    return Promise.resolve();
  }
  return updateDoc(doc(logsCol(hid), id), {
    ...logPayload(input),
    ...(options.status ? { status: options.status } : {}),
    updatedAt: serverTimestamp(),
  });
}

export function deleteLog(hid: string, id: string): Promise<void> {
  if (isPreview()) {
    previewDeleteLog(id);
    return Promise.resolve();
  }
  return deleteDoc(doc(logsCol(hid), id));
}

/**
 * Re-creates a deleted entry from the record the toast still holds. The new
 * entry gets a fresh id and server timestamps, which is what the create rule
 * requires; the visible content (what, when, where, who) is preserved.
 */
export function restoreLog(hid: string, actor: Actor, log: LogRecord): CreatedLog {
  const input: LogInput =
    log.type === 'walk'
      ? {
          type: 'walk',
          occurredAt: log.occurredAt,
          pee: log.pee,
          poop: log.poop,
          walkerUid: log.walkerUid,
          walkerName: log.walkerName?.trim() || 'מישהו',
          durationMin: log.durationMin,
          note: log.note,
        }
      : {
          type: 'home',
          occurredAt: log.occurredAt,
          pee: log.pee,
          poop: log.poop,
          placeId: log.placeId,
          placeLabel: log.placeLabel?.trim() || 'בבית',
          note: log.note,
        };
  return createLog(hid, actor, input, { comments: log.comments });
}

function newCommentId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `c-${Math.random().toString(36).slice(2, 10)}${new Date().getTime().toString(36)}`;
}

/** Appends one comment to a walk. Fire-and-forget, like every other write. */
export function addWalkComment(
  hid: string,
  logId: string,
  actor: Actor,
  rawText: string,
): Promise<WalkComment> {
  const { text } = commentInputSchema.parse({ text: rawText });
  const comment: WalkComment = {
    id: newCommentId(),
    text,
    createdAt: new Date(),
    authorUid: actor.uid,
    authorName: actor.name,
  };
  if (isPreview()) {
    previewAddComment(logId, comment);
    return Promise.resolve(comment);
  }
  return updateDoc(doc(logsCol(hid), logId), {
    comments: arrayUnion(commentPayload(comment)),
    updatedAt: serverTimestamp(),
  }).then(() => comment);
}

/** Edits the text of one comment. The caller passes the walk's current list. */
export function updateWalkComment(
  hid: string,
  logId: string,
  comments: readonly WalkComment[],
  commentId: string,
  rawText: string,
): Promise<void> {
  const { text } = commentInputSchema.parse({ text: rawText });
  if (isPreview()) {
    previewUpdateComment(logId, commentId, text);
    return Promise.resolve();
  }
  return updateDoc(doc(logsCol(hid), logId), {
    comments: comments.map((comment) =>
      comment.id === commentId
        ? commentPayload({ ...comment, text })
        : commentPayload(comment),
    ),
    updatedAt: serverTimestamp(),
  });
}

/** Removes one comment. The caller passes the walk's current list. */
export function deleteWalkComment(
  hid: string,
  logId: string,
  comments: readonly WalkComment[],
  commentId: string,
): Promise<void> {
  if (isPreview()) {
    previewDeleteComment(logId, commentId);
    return Promise.resolve();
  }
  return updateDoc(doc(logsCol(hid), logId), {
    comments: comments.filter((comment) => comment.id !== commentId).map(commentPayload),
    updatedAt: serverTimestamp(),
  });
}

/** Puts a deleted comment back exactly as it was, for the undo toast. */
export function restoreWalkComment(
  hid: string,
  logId: string,
  comment: WalkComment,
): Promise<void> {
  if (isPreview()) {
    previewAddComment(logId, comment);
    return Promise.resolve();
  }
  return updateDoc(doc(logsCol(hid), logId), {
    comments: arrayUnion(commentPayload(comment)),
    updatedAt: serverTimestamp(),
  });
}

export function watchLogs(
  hid: string,
  onChange: (logs: LogRecord[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    // ~4 years at 1 event/hour; keeps the live listener bounded for a single dog.
    query(logsCol(hid), orderBy('occurredAt', 'desc'), limit(1500)),
    (snap) => onChange(snap.docs.map(logFromDoc)),
    onError,
  );
}
