/** Parse YYYY-MM-DD as a local calendar date (avoids UTC day shift). */
export function parseLocalDate(isoDate) {
  if (!isoDate) return null;
  const [y, m, d] = String(isoDate).split('-').map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

export function startOfLocalDay(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Whole local calendar days from today until the turn-in date. Negative if past. */
export function remainingTurnInDays(turnInDate, now = new Date()) {
  const target = parseLocalDate(turnInDate);
  if (!target) return null;
  const today = startOfLocalDay(now);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((target.getTime() - today.getTime()) / msPerDay);
}

export function turnInBarMax(remainingDays) {
  if (remainingDays == null || remainingDays < 0) return null;
  return remainingDays > 30 ? 60 : 30;
}

export function getTurnInCountdown(turnInDate, now = new Date()) {
  const remainingDays = remainingTurnInDays(turnInDate, now);
  if (remainingDays == null || remainingDays < 0 || remainingDays >= 60) {
    return { visible: false, remainingDays, barMax: null };
  }
  return {
    visible: true,
    remainingDays,
    barMax: turnInBarMax(remainingDays),
  };
}

export function msUntilNextLocalMidnight(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.max(0, next.getTime() - now.getTime());
}
