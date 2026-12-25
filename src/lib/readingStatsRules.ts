export interface ReadingTotals {
  pagesRead: number; totalReadingTime: number; sessionsCount: number; lastSessionDate: string; streakDays: number; todayPagesRead: number;
}
const day = (date: Date) => date.toDateString();
export function currentReadingTotals(stats: ReadingTotals, now = new Date()): ReadingTotals {
  const last = stats.lastSessionDate ? new Date(stats.lastSessionDate) : null;
  const yesterday = new Date(now); yesterday.setDate(yesterday.getDate() - 1);
  return { ...stats, todayPagesRead: last && day(last) === day(now) ? stats.todayPagesRead : 0,
    streakDays: last && (day(last) === day(now) || day(last) === day(yesterday)) ? stats.streakDays : 0 };
}
export function addReadingSession(prev: ReadingTotals, pages: number, minutes: number, now = new Date()): ReadingTotals {
  const current = currentReadingTotals(prev, now);
  const sameDay = prev.lastSessionDate && day(new Date(prev.lastSessionDate)) === day(now);
  return { ...current, pagesRead: prev.pagesRead + Math.max(0, pages), totalReadingTime: prev.totalReadingTime + Math.max(0, minutes),
    sessionsCount: prev.sessionsCount + (sameDay ? 0 : 1), lastSessionDate: now.toISOString(),
    streakDays: sameDay ? Math.max(1, current.streakDays) : current.streakDays + 1,
    todayPagesRead: current.todayPagesRead + Math.max(0, pages) };
}
