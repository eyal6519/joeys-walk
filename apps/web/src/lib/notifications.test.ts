import { describe, expect, it } from 'vitest';

import {
  DEFAULT_NOTIFY_PREFS,
  isQuietNow,
  shouldNotify,
  type NotifyPrefs,
} from './notifications';

const at = (hours: number, minutes = 0) => new Date(2026, 0, 4, hours, minutes);

const quiet: NotifyPrefs = {
  ...DEFAULT_NOTIFY_PREFS,
  quietEnabled: true,
  quietStart: '22:00',
  quietEnd: '07:00',
};

describe('isQuietNow', () => {
  it('is false when quiet hours are off', () => {
    expect(isQuietNow({ ...DEFAULT_NOTIFY_PREFS, quietEnabled: false }, at(23))).toBe(
      false,
    );
  });

  it('handles a window that wraps midnight', () => {
    expect(isQuietNow(quiet, at(23))).toBe(true);
    expect(isQuietNow(quiet, at(6, 59))).toBe(true);
    expect(isQuietNow(quiet, at(7))).toBe(false);
    expect(isQuietNow(quiet, at(12))).toBe(false);
  });

  it('handles a same-day window', () => {
    const afternoon = { ...quiet, quietStart: '13:00', quietEnd: '15:00' };
    expect(isQuietNow(afternoon, at(14))).toBe(true);
    expect(isQuietNow(afternoon, at(16))).toBe(false);
  });

  it('ignores an invalid or empty window', () => {
    expect(isQuietNow({ ...quiet, quietStart: 'nope' }, at(23))).toBe(false);
    expect(isQuietNow({ ...quiet, quietStart: '09:00', quietEnd: '09:00' }, at(9))).toBe(
      false,
    );
  });
});

describe('shouldNotify', () => {
  it('respects the per-event toggles', () => {
    const prefs = { ...DEFAULT_NOTIFY_PREFS, walkStarted: false };
    expect(shouldNotify(prefs, 'walkStarted', at(12))).toBe(false);
    expect(shouldNotify(prefs, 'find', at(12))).toBe(true);
  });

  it('silences comments at night but lets a find through', () => {
    expect(shouldNotify(quiet, 'comment', at(23))).toBe(false);
    expect(shouldNotify(quiet, 'finished', at(23))).toBe(false);
    expect(shouldNotify(quiet, 'find', at(23))).toBe(true);
    expect(shouldNotify({ ...quiet, quietAllowFinds: false }, 'find', at(23))).toBe(
      false,
    );
  });

  it('does not silence anything outside quiet hours', () => {
    expect(shouldNotify(quiet, 'comment', at(12))).toBe(true);
  });
});
