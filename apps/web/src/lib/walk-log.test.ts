import { describe, expect, it } from 'vitest';

import { buildWalkTapInput, finishDurationMin } from './walk-log';

const actor = { uid: 'u1', name: 'Eyal' };
const startedAt = new Date(2026, 0, 4, 14, 0).getTime();

describe('buildWalkTapInput', () => {
  it('records the first thing that happens on the walk', () => {
    const input = buildWalkTapInput({ startedAt, actor, existing: null, tap: 'pee' });

    expect(input).toEqual({
      type: 'walk',
      occurredAt: new Date(startedAt),
      pee: true,
      poop: false,
      walkerUid: 'u1',
      walkerName: 'Eyal',
      durationMin: null,
      note: null,
    });
  });

  it('adds a second result instead of replacing the first', () => {
    const input = buildWalkTapInput({
      startedAt,
      actor,
      existing: {
        pee: true,
        poop: false,
        walkerUid: 'u1',
        walkerName: 'Eyal',
        durationMin: null,
        note: null,
      },
      tap: 'poop',
    });

    expect(input.pee).toBe(true);
    expect(input.poop).toBe(true);
  });

  it('keeps the walker, note and duration already on the entry', () => {
    const input = buildWalkTapInput({
      startedAt,
      actor,
      existing: {
        pee: false,
        poop: false,
        walkerUid: 'u2',
        walkerName: 'Dana',
        durationMin: 12,
        note: 'Round the block',
      },
      tap: 'poop',
    });

    expect(input).toMatchObject({
      walkerUid: 'u2',
      walkerName: 'Dana',
      durationMin: 12,
      note: 'Round the block',
    });
  });
});

describe('finishDurationMin', () => {
  it('keeps a duration that is already recorded', () => {
    expect(finishDurationMin(24, startedAt, startedAt + 60 * 60_000)).toBe(24);
  });

  it('rounds the elapsed time when the walk ends', () => {
    expect(finishDurationMin(null, startedAt, startedAt + 31 * 60_000)).toBe(31);
  });

  it('never reports a zero-minute walk', () => {
    expect(finishDurationMin(null, startedAt, startedAt + 20_000)).toBe(1);
    expect(finishDurationMin(null, startedAt, startedAt)).toBe(1);
  });
});
