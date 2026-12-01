import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { LogRecord } from '@walklogger/shared';

import { EntryCard } from './entry-card';

const store = vi.hoisted(() => ({
  toast: vi.fn(),
  deleteLog: vi.fn(),
  restoreLog: vi.fn(),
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
    logs: [],
    actor: { uid: 'u1', name: 'אייל' },
    isOwner: true,
  }),
}));

vi.mock('@/providers/toast-provider', () => ({
  useToast: () => store.toast,
}));

vi.mock('@/lib/data/logs', () => ({
  deleteLog: store.deleteLog,
  restoreLog: store.restoreLog,
}));

const walk: LogRecord = {
  id: 'l1',
  type: 'walk',
  status: 'done',
  occurredAt: new Date(2026, 0, 4, 14, 20),
  pee: true,
  poop: false,
  note: null,
  placeId: null,
  placeLabel: null,
  walkerUid: 'u2',
  walkerName: 'דנה',
  durationMin: 24,
  comments: [
    {
      id: 'c1',
      text: 'פגש כלב גדול ומיד התחרט',
      createdAt: new Date(2026, 0, 4, 14, 32),
      authorUid: 'u2',
      authorName: 'דנה',
    },
    {
      id: 'c2',
      text: 'בסוף עשה פיפי ליד השער',
      createdAt: new Date(2026, 0, 4, 14, 40),
      authorUid: 'u2',
      authorName: 'דנה',
    },
  ],
  createdBy: 'u2',
  createdByName: 'דנה',
};

const home: LogRecord = {
  ...walk,
  id: 'h1',
  type: 'home',
  status: 'done',
  pee: false,
  poop: true,
  placeLabel: 'סלון',
  walkerUid: null,
  walkerName: null,
  durationMin: null,
  comments: [],
};

beforeEach(() => {
  window.localStorage.clear();
  store.toast.mockReset();
  store.deleteLog.mockReset().mockResolvedValue(undefined);
  store.restoreLog.mockReset().mockReturnValue({ id: 'l2', done: Promise.resolve() });
});

describe('EntryCard', () => {
  it('expands a walk to its own thread of comments', () => {
    render(<EntryCard log={walk} />);

    expect(screen.queryByText('פגש כלב גדול ומיד התחרט')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /פיפי/ }));

    expect(screen.getByText('פגש כלב גדול ומיד התחרט')).toBeInTheDocument();
    expect(screen.getByText('בסוף עשה פיפי ליד השער')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /עריכה/ })).toHaveAttribute(
      'href',
      '/log/edit?id=l1',
    );
  });

  it('deletes with an undo action instead of a blocking question', () => {
    render(<EntryCard log={walk} />);
    fireEvent.click(screen.getByRole('button', { name: /פיפי/ }));
    fireEvent.click(screen.getByRole('button', { name: 'מחיקה' }));

    expect(store.deleteLog).toHaveBeenCalledWith('h1', 'l1');
    expect(store.toast).toHaveBeenCalledTimes(1);
    const [, , action] = store.toast.mock.calls[0];
    expect(action.label).toBe('ביטול');

    action.onAction();
    expect(store.restoreLog).toHaveBeenCalledWith(
      'h1',
      { uid: 'u1', name: 'אייל' },
      walk,
    );
  });

  it('renders a find at home as a row with a direct edit link', () => {
    render(<EntryCard log={home} />);

    expect(screen.getByText('קקי')).toBeInTheDocument();
    expect(screen.getByText('סלון')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /עריכת קקי בסלון/ })).toHaveAttribute(
      'href',
      '/log/edit?id=h1',
    );
  });
});
