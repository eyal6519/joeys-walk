import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { LogRecord } from '@walklogger/shared';

import { LastPottyCard } from './last-potty-card';

const now = new Date(2026, 0, 4, 15, 0);

function makeLog(overrides: Partial<LogRecord>): LogRecord {
  return {
    id: 'x',
    type: 'home',
    occurredAt: now,
    pee: true,
    poop: false,
    note: null,
    placeId: null,
    placeLabel: null,
    walkerUid: null,
    walkerName: null,
    durationMin: null,
    createdBy: 'u1',
    createdByName: 'Eyal',
    ...overrides,
  };
}

const home = makeLog({
  id: 'h',
  type: 'home',
  pee: true,
  poop: false,
  placeLabel: 'Living room',
  occurredAt: new Date(2026, 0, 4, 12, 46),
});

const emptyWalk = makeLog({
  id: 'w',
  type: 'walk',
  pee: false,
  poop: false,
  walkerName: 'Eyal',
  durationMin: 24,
  occurredAt: new Date(2026, 0, 4, 14, 20),
});

describe('LastPottyCard', () => {
  it('answers how long since the last potty, with its result and place', () => {
    render(<LastPottyCard logs={[home]} now={now} dogName="Joey" />);

    expect(screen.getByRole('heading', { name: /Joey last went/i })).toHaveTextContent(
      '2h 14m',
    );
    expect(screen.getByText('Pee · Living room')).toBeInTheDocument();
    expect(screen.getByText(/12:46/)).toBeInTheDocument();
  });

  it('explains a newer walk that logged nothing instead of contradicting the hero', () => {
    render(<LastPottyCard logs={[emptyWalk, home]} now={now} dogName="Joey" />);

    expect(screen.getByText(/Last walk 40 min ago/)).toBeInTheDocument();
    expect(screen.getByText(/nothing this time/)).toBeInTheDocument();
  });

  it('shows a calm empty state when nothing is logged', () => {
    render(<LastPottyCard logs={[]} now={now} dogName="Joey" />);

    expect(
      screen.getByRole('heading', { name: /Nothing logged yet/i }),
    ).toBeInTheDocument();
  });

  it('names the missing result when only an empty walk exists', () => {
    render(<LastPottyCard logs={[emptyWalk]} now={now} dogName="Joey" />);

    expect(
      screen.getByRole('heading', { name: /No pee or poop yet/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Last walk 40 min ago/)).toBeInTheDocument();
  });
});
