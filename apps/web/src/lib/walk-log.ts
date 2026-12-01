import type { LogRecord, WalkLogInput } from '@walklogger/shared';

import type { Actor } from '@/lib/data/refs';

/** What one tap during a walk records. */
export type PottyTap = 'pee' | 'poop';

/** The fields a mid-walk tap carries over from the entry it already wrote. */
export type WalkSnapshot = {
  pee: boolean;
  poop: boolean;
  walkerUid: string | null;
  walkerName: string | null;
  durationMin: number | null;
  note: string | null;
};

/**
 * The walk entry to write when a caregiver taps pee or poop mid-walk. It keeps
 * anything already recorded on the entry and only adds the tapped result, so a
 * second tap never wipes the first one, the walker or the note.
 */
export function buildWalkTapInput({
  startedAt,
  actor,
  existing,
  tap,
}: {
  startedAt: number;
  actor: Actor;
  existing: WalkSnapshot | null;
  tap: PottyTap;
}): WalkLogInput {
  return {
    type: 'walk',
    occurredAt: new Date(startedAt),
    pee: (existing?.pee ?? false) || tap === 'pee',
    poop: (existing?.poop ?? false) || tap === 'poop',
    walkerUid: existing?.walkerUid ?? actor.uid,
    walkerName: existing?.walkerName ?? actor.name,
    durationMin: existing?.durationMin ?? null,
    note: existing?.note ?? null,
  };
}

/**
 * Reads back what `buildWalkTapInput` just wrote, so a tap made before the log
 * list reflects the write merges onto it instead of starting from nothing.
 */
export function walkSnapshot(input: WalkLogInput): WalkSnapshot {
  return {
    pee: input.pee,
    poop: input.poop,
    walkerUid: input.walkerUid,
    walkerName: input.walkerName,
    durationMin: input.durationMin,
    note: input.note,
  };
}

/** The walk entry as an input, for a toggle or a finish that must not lose fields. */
export function walkInputFromRecord(log: LogRecord): WalkLogInput {
  return {
    type: 'walk',
    occurredAt: log.occurredAt,
    pee: log.pee,
    poop: log.poop,
    walkerUid: log.walkerUid,
    walkerName: log.walkerName?.trim() || 'מישהו',
    durationMin: log.durationMin,
    note: log.note,
  };
}

/** Tapping a result that is already on removes it, so a mis-tap is one tap away. */
export function toggleWalkResult(log: LogRecord, tap: PottyTap): WalkLogInput {
  return {
    ...walkInputFromRecord(log),
    pee: tap === 'pee' ? !log.pee : log.pee,
    poop: tap === 'poop' ? !log.poop : log.poop,
  };
}

/** Elapsed whole minutes for a walk that has no duration recorded yet. */
export function finishDurationMin(
  durationMin: number | null,
  startedAt: number,
  now: number,
): number | null {
  if (durationMin !== null) return durationMin;
  if (!Number.isFinite(startedAt) || now <= startedAt) return 1;
  return Math.max(1, Math.round((now - startedAt) / 60_000));
}
