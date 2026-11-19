import { beforeEach, describe, expect, it } from 'vitest';

import {
  clearWalkTimer,
  readWalkTimer,
  setWalkTimerLog,
  startWalkTimer,
} from './walk-timer';

const KEY = 'walklogger.walkStartedAt';

beforeEach(() => {
  clearWalkTimer();
  window.localStorage.clear();
});

describe('walk timer store', () => {
  it('has no timer before a walk starts', () => {
    expect(readWalkTimer()).toBeNull();
  });

  it('reads a timer written by an earlier build as a bare number', () => {
    window.localStorage.setItem(KEY, '1700000000000');

    expect(readWalkTimer()).toEqual({
      startedAt: 1700000000000,
      logId: null,
      householdId: null,
    });
  });

  it('keeps the start time when the walk entry is attached', () => {
    startWalkTimer();
    const startedAt = readWalkTimer()?.startedAt;

    setWalkTimerLog('log-1', 'house-1');

    expect(readWalkTimer()).toEqual({
      startedAt,
      logId: 'log-1',
      householdId: 'house-1',
    });
  });

  it('cannot attach an entry when no walk is running', () => {
    setWalkTimerLog('log-1', 'house-1');

    expect(readWalkTimer()).toBeNull();
  });

  it('clears the running walk', () => {
    startWalkTimer();

    clearWalkTimer();

    expect(readWalkTimer()).toBeNull();
  });

  it('ignores a malformed stored value', () => {
    window.localStorage.setItem(KEY, '{not json');

    expect(readWalkTimer()).toBeNull();
  });
});
