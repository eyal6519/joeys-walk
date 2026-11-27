import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { LogRecord } from '@walklogger/shared';

import { Glance } from './glance';

const now = new Date(2026, 0, 4, 15, 0);

function makeLog(overrides: Partial<LogRecord>): LogRecord {
  return {
    id: 'x',
    type: 'home',
    status: 'done',
    occurredAt: now,
    pee: true,
    poop: false,
    note: null,
    placeId: null,
    placeLabel: null,
    walkerUid: null,
    walkerName: null,
    durationMin: null,
    comments: [],
    createdBy: 'u1',
    createdByName: 'אייל',
    ...overrides,
  };
}

const home = makeLog({
  id: 'h',
  occurredAt: new Date(2026, 0, 4, 12, 46),
  placeLabel: 'סלון',
});

const emptyWalk = makeLog({
  id: 'w',
  type: 'walk',
  occurredAt: new Date(2026, 0, 4, 14, 20),
  pee: false,
  poop: false,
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
  ],
});

describe('Glance', () => {
  it('answers how long since the last potty, flatly', () => {
    render(<Glance logs={[home]} now={now} dogName="ג׳ואי" />);

    expect(screen.getByText(/2ש׳ 14ד׳/)).toBeInTheDocument();
    expect(screen.getByText(/פיפי · סלון/)).toBeInTheDocument();
    expect(screen.getByText(/12:46/)).toBeInTheDocument();
  });

  it('explains a newer walk that logged nothing with the comment that explains it', () => {
    render(<Glance logs={[emptyWalk, home]} now={now} dogName="ג׳ואי" />);

    expect(screen.getByText(/לא עשה כלום בטיול האחרון/)).toBeInTheDocument();
    expect(screen.getByText(/פגש כלב גדול ומיד התחרט/)).toBeInTheDocument();
  });

  it('shows a calm empty state when nothing is logged', () => {
    render(<Glance logs={[]} now={now} dogName="ג׳ואי" />);

    expect(screen.getByText('עוד לא רשמנו כלום')).toBeInTheDocument();
  });

  it('names the missing result when only an empty walk exists', () => {
    render(<Glance logs={[emptyWalk]} now={now} dogName="ג׳ואי" />);

    expect(screen.getByText('עוד לא רשמנו פיפי או קקי')).toBeInTheDocument();
    expect(screen.getByText(/פגש כלב גדול ומיד התחרט/)).toBeInTheDocument();
  });
});
