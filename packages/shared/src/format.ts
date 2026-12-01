/** "12 דק׳", "1 ש׳ 05 דק׳", "2 ימים 3 ש׳". Input in milliseconds. */
export function formatSpan(ms: number): string {
  const totalMin = Math.max(0, Math.round(ms / 60_000));
  if (totalMin < 60) return `${totalMin} דק׳`;
  const hours = Math.floor(totalMin / 60);
  const minutes = totalMin % 60;
  if (hours < 24)
    return minutes === 0
      ? `${hours} ש׳`
      : `${hours} ש׳ ${String(minutes).padStart(2, '0')} דק׳`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  const dayLabel = days === 1 ? 'יום' : days === 2 ? 'יומיים' : `${days} ימים`;
  return remHours === 0 ? dayLabel : `${dayLabel} ${remHours} ש׳`;
}

/** "עכשיו", "לפני 12 דק׳", "לפני 3 ש׳ 05 דק׳". */
export function formatAgo(then: Date, now: Date): string {
  const diff = now.getTime() - then.getTime();
  if (diff < 60_000) return 'עכשיו';
  return `לפני ${formatSpan(diff)}`;
}

/** A stopwatch label: "07:42" or "1:07:42". */
export function formatStopwatch(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
