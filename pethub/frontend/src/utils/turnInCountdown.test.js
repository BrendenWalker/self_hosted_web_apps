import { describe, it, expect } from 'vitest';
import {
  getTurnInCountdown,
  parseLocalDate,
  remainingTurnInDays,
  turnInBarMax,
} from './turnInCountdown';

function localIso(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addLocalDays(base, days) {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
}

describe('turnInCountdown', () => {
  const now = new Date(2026, 11, 26, 15, 30, 0);

  it('hides when there is no turn-in date', () => {
    expect(getTurnInCountdown(null, now)).toEqual({
      visible: false,
      remainingDays: null,
      barMax: null,
    });
  });

  it('hides at 60 days remaining', () => {
    const turnIn = localIso(addLocalDays(now, 60));
    expect(getTurnInCountdown(turnIn, now)).toMatchObject({
      visible: false,
      remainingDays: 60,
      barMax: null,
    });
  });

  it('shows a 60-day bar at 59 and 31 days remaining', () => {
    expect(getTurnInCountdown(localIso(addLocalDays(now, 59)), now)).toEqual({
      visible: true,
      remainingDays: 59,
      barMax: 60,
    });
    expect(getTurnInCountdown(localIso(addLocalDays(now, 31)), now)).toEqual({
      visible: true,
      remainingDays: 31,
      barMax: 60,
    });
  });

  it('switches to a 30-day bar at 30 days remaining', () => {
    expect(getTurnInCountdown(localIso(addLocalDays(now, 30)), now)).toEqual({
      visible: true,
      remainingDays: 30,
      barMax: 30,
    });
    expect(turnInBarMax(30)).toBe(30);
    expect(turnInBarMax(31)).toBe(60);
  });

  it('shows 0 on the turn-in date', () => {
    expect(getTurnInCountdown(localIso(now), now)).toEqual({
      visible: true,
      remainingDays: 0,
      barMax: 30,
    });
  });

  it('hides after the turn-in date', () => {
    expect(getTurnInCountdown(localIso(addLocalDays(now, -1)), now)).toMatchObject({
      visible: false,
      remainingDays: -1,
    });
  });

  it('parses YYYY-MM-DD as a local date without a UTC day shift', () => {
    const parsed = parseLocalDate('2026-12-26');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(26);
    expect(remainingTurnInDays('2026-12-26', new Date(2026, 11, 26, 23, 0, 0))).toBe(0);
  });
});
