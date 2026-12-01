import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { LogRecord } from '@walklogger/shared';

import { WalkStage } from './walk-stage';

const store = vi.hoisted(() => ({
  logs: [] as LogRecord[],
  toast: vi.fn(),
  createLog: vi.fn(),
  updateLog: vi.fn(),
  deleteLog: vi.fn(),
  addWalkComment: vi.fn(),
}));

vi.mock('@/providers/household-provider', () => ({
  useHousehold: () => ({
    household: {
      id: 'h1',
      name: 'משפחת כהן',
      ownerUid: 'u1',
      dogName: 'ג׳ואי',
      dogBreed: null,
      dogBirthDate: null,
    },
    members: [{ uid: 'u1', displayName: 'אייל', role: 'owner' }],
    places: [],
    logs: store.logs,
    actor: { uid: 'u1', name: 'אייל' },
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
  addWalkComment: store.addWalkComment,
}));

const KEY = 'walklogger.walkStartedAt';

function walkEntry(overrides: Partial<LogRecord> = {}): LogRecord {
  return {
    id: 'l1',
    type: 'walk',
    status: 'active',
    occurredAt: new Date(Date.now() - 5 * 60_000),
    pee: false,
    poop: false,
    note: null,
    placeId: null,
    placeLabel: null,
    walkerUid: 'u1',
    walkerName: 'אייל',
    durationMin: null,
    comments: [],
    createdBy: 'u1',
    createdByName: 'אייל',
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
  store.addWalkComment.mockReset().mockResolvedValue({
    id: 'c1',
    text: 'פגש כלב חבר',
    createdAt: new Date(),
    authorUid: 'u1',
    authorName: 'אייל',
  });
});

describe('WalkStage', () => {
  it('offers the walk, the find, and the past entry when idle', () => {
    render(<WalkStage />);

    expect(screen.getByRole('button', { name: /יוצאים לטיול/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /מצאנו בבית/ })).toHaveAttribute(
      'href',
      '/log?type=home',
    );
    expect(screen.getByRole('link', { name: /הוספת רשומה מהעבר/ })).toHaveAttribute(
      'href',
      '/log',
    );
  });

  it('starts a shared active walk and a local timer', () => {
    render(<WalkStage />);

    fireEvent.click(screen.getByRole('button', { name: /יוצאים לטיול/ }));

    expect(store.createLog).toHaveBeenCalledTimes(1);
    const [, actor, input, options] = store.createLog.mock.calls[0];
    expect(actor).toEqual({ uid: 'u1', name: 'אייל' });
    expect(input).toMatchObject({ type: 'walk', pee: false, poop: false });
    expect(options).toEqual({ active: true });
    expect(JSON.parse(window.localStorage.getItem(KEY) ?? '{}')).toMatchObject({
      logId: 'l1',
      householdId: 'h1',
    });
    expect(screen.getByRole('timer')).toBeInTheDocument();
  });

  it('toggles a result on the running walk without losing the other', () => {
    store.logs = [walkEntry()];
    render(<WalkStage />);

    fireEvent.click(screen.getByRole('button', { name: 'פיפי' }));

    expect(store.updateLog).toHaveBeenCalledTimes(1);
    const [, id, input, options] = store.updateLog.mock.calls[0];
    expect(id).toBe('l1');
    expect(input).toMatchObject({ pee: true, poop: false });
    expect(options).toEqual({ status: 'active' });
  });

  it('sends a comment to the family from the running walk', () => {
    store.logs = [walkEntry()];
    render(<WalkStage />);

    fireEvent.change(screen.getByPlaceholderText('מה קרה בדרך?'), {
      target: { value: 'פגש כלב חבר' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'שליחה למשפחה' }));

    expect(store.addWalkComment).toHaveBeenCalledWith(
      'h1',
      'l1',
      { uid: 'u1', name: 'אייל' },
      'פגש כלב חבר',
    );
    expect(screen.getByText('נשלח למשפחה')).toBeInTheDocument();
  });

  it('discards a running walk after confirmation', () => {
    store.logs = [walkEntry()];
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const view = render(<WalkStage />);

    fireEvent.click(screen.getByRole('button', { name: 'ביטול' }));

    expect(store.deleteLog).toHaveBeenCalledWith('h1', 'l1');
    expect(window.localStorage.getItem(KEY)).toBeNull();
    // The real listener drops the deleted document; the mock store is manual.
    store.logs = [];
    view.rerender(<WalkStage />);
    expect(screen.getByRole('button', { name: /יוצאים לטיול/ })).toBeInTheDocument();
    confirm.mockRestore();
  });

  it('keeps a running walk when the discard is declined', () => {
    store.logs = [walkEntry()];
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<WalkStage />);

    fireEvent.click(screen.getByRole('button', { name: 'ביטול' }));

    expect(store.deleteLog).not.toHaveBeenCalled();
    expect(screen.getByRole('timer')).toBeInTheDocument();
    confirm.mockRestore();
  });
});
