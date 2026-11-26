import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { LogRecord } from '@walklogger/shared';

import { QuickLog } from './quick-log';

const store = vi.hoisted(() => ({
  logs: [] as LogRecord[],
  toast: vi.fn(),
  createLog: vi.fn(),
  updateLog: vi.fn(),
  deleteLog: vi.fn(),
}));

vi.mock('@/providers/household-provider', () => ({
  useHousehold: () => ({
    household: {
      id: 'h1',
      name: 'Home',
      ownerUid: 'u1',
      dogName: 'Joey',
      dogBreed: null,
      dogBirthDate: null,
    },
    members: [{ uid: 'u1', displayName: 'Eyal', role: 'owner' }],
    places: [],
    logs: store.logs,
    actor: { uid: 'u1', name: 'Eyal' },
    isOwner: true,
  }),
}));

vi.mock('@/providers/toast-provider', () => ({
  useToast: () => store.toast,
}));

vi.mock('@/lib/data/logs', () => ({
  createLog: store.createLog,
  updateLog: store.updateLog,
  deleteLog: store.deleteLog,
}));

const KEY = 'walklogger.walkStartedAt';
const startedAt = new Date(2026, 0, 4, 14, 0).getTime();

function storeTimer(logId: string | null) {
  window.localStorage.setItem(
    KEY,
    JSON.stringify({ startedAt, logId, householdId: logId ? 'h1' : null }),
  );
}

function walkEntry(overrides: Partial<LogRecord> = {}): LogRecord {
  return {
    id: 'l1',
    type: 'walk',
    occurredAt: new Date(startedAt),
    pee: true,
    poop: false,
    note: null,
    placeId: null,
    placeLabel: null,
    walkerUid: 'u1',
    walkerName: 'Eyal',
    durationMin: null,
    createdBy: 'u1',
    createdByName: 'Eyal',
    ...overrides,
  };
}

beforeEach(() => {
  window.localStorage.clear();
  store.logs = [];
  store.toast.mockReset();
  store.createLog.mockReset().mockReturnValue({ id: 'l1', done: Promise.resolve() });
  store.updateLog.mockReset().mockResolvedValue(undefined);
  store.deleteLog.mockReset().mockResolvedValue(undefined);
});

describe('QuickLog', () => {
  it('points the home row at the home form and the quiet link at a past entry', () => {
    render(<QuickLog />);

    expect(screen.getByRole('link', { name: /Found at home/i })).toHaveAttribute(
      'href',
      '/log?type=home',
    );
    expect(screen.getByRole('link', { name: /Add a past entry/i })).toHaveAttribute(
      'href',
      '/log',
    );
  });

  it('offers to start a walk when no timer is running', () => {
    render(<QuickLog />);

    fireEvent.click(screen.getByRole('button', { name: /Start a walk/i }));

    expect(screen.getByRole('timer')).toBeInTheDocument();
    expect(window.localStorage.getItem(KEY)).toContain('startedAt');
  });

  it('writes the walk entry on the first result, timed from the walk start', () => {
    storeTimer(null);
    render(<QuickLog />);

    fireEvent.click(screen.getByRole('button', { name: 'Log pee' }));

    expect(store.createLog).toHaveBeenCalledTimes(1);
    const [, actor, input] = store.createLog.mock.calls[0];
    expect(actor).toEqual({ uid: 'u1', name: 'Eyal' });
    expect(input).toMatchObject({
      type: 'walk',
      occurredAt: new Date(startedAt),
      pee: true,
      poop: false,
      walkerUid: 'u1',
      durationMin: null,
    });
    expect(JSON.parse(window.localStorage.getItem(KEY) ?? '{}')).toMatchObject({
      startedAt,
      logId: 'l1',
      householdId: 'h1',
    });
    expect(store.toast).toHaveBeenCalledWith('Pee added to this walk', 'info');
  });

  it('adds a second result to the same entry without losing the first', () => {
    storeTimer('l1');
    store.logs = [walkEntry()];
    render(<QuickLog />);

    fireEvent.click(screen.getByRole('button', { name: 'Log poop' }));

    expect(store.createLog).not.toHaveBeenCalled();
    expect(store.updateLog).toHaveBeenCalledTimes(1);
    const [, id, input] = store.updateLog.mock.calls[0];
    expect(id).toBe('l1');
    expect(input).toMatchObject({ pee: true, poop: true });
    expect(store.toast).toHaveBeenCalledWith('Poop added to this walk', 'info');
  });

  it('updates the entry it just wrote when the log list has not caught up', () => {
    storeTimer(null);
    render(<QuickLog />);

    fireEvent.click(screen.getByRole('button', { name: 'Log pee' }));
    fireEvent.click(screen.getByRole('button', { name: 'Log poop' }));

    expect(store.createLog).toHaveBeenCalledTimes(1);
    expect(store.updateLog).toHaveBeenCalledTimes(1);
    const [, id, input] = store.updateLog.mock.calls[0];
    expect(id).toBe('l1');
    expect(input).toMatchObject({ pee: true, poop: true });
  });

  it('finishes through the entry it just wrote when the list has not caught up', () => {
    storeTimer(null);
    render(<QuickLog />);

    fireEvent.click(screen.getByRole('button', { name: 'Log pee' }));

    expect(screen.getByRole('link', { name: /Finish/i })).toHaveAttribute(
      'href',
      '/log/edit?id=l1&end=1',
    );
  });

  it('finishes through the edit screen once the walk has an entry', () => {
    storeTimer('l1');
    store.logs = [walkEntry()];
    render(<QuickLog />);

    expect(screen.getByRole('link', { name: /Finish/i })).toHaveAttribute(
      'href',
      '/log/edit?id=l1&end=1',
    );
  });

  it('falls back to the walk form when finishing before any result', () => {
    storeTimer(null);
    render(<QuickLog />);

    expect(screen.getByRole('link', { name: /Finish/i })).toHaveAttribute(
      'href',
      `/log?type=walk&start=${startedAt}`,
    );
  });

  it('discards the walk and deletes the entry it wrote', () => {
    storeTimer('l1');
    store.logs = [walkEntry()];
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<QuickLog />);

    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));

    expect(store.deleteLog).toHaveBeenCalledWith('h1', 'l1');
    expect(window.localStorage.getItem(KEY)).toBeNull();
    expect(screen.getByRole('button', { name: /Start a walk/i })).toBeInTheDocument();
    confirm.mockRestore();
  });

  it('keeps the walk when the discard confirmation is declined', () => {
    storeTimer('l1');
    store.logs = [walkEntry()];
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<QuickLog />);

    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));

    expect(store.deleteLog).not.toHaveBeenCalled();
    expect(screen.getByRole('timer')).toBeInTheDocument();
    confirm.mockRestore();
  });
});
