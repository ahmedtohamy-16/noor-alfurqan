import { describe, expect, it } from 'vitest';
import { addReadingSession, currentReadingTotals } from './readingStatsRules';
const base = { pagesRead: 30, totalReadingTime: 0, sessionsCount: 1, lastSessionDate: '2026-12-23T12:00:00', streakDays: 1, todayPagesRead: 1 };
describe('truthful reading totals', () => {
 it('clears yesterday pages without rewriting historical totals', () => { expect(currentReadingTotals(base, new Date('2026-12-24T12:00:00'))).toMatchObject({ pagesRead: 30, todayPagesRead: 0, streakDays: 1 }); });
 it('keeps real fractional minutes and extends the consecutive-day streak', () => { expect(addReadingSession(base, 1, 0.25, new Date('2026-12-24T12:00:00'))).toMatchObject({ totalReadingTime: 0.25, todayPagesRead: 1, streakDays: 2 }); });
 it('resets a broken streak, not the lifetime count', () => { expect(currentReadingTotals(base, new Date('2026-12-26T12:00:00'))).toMatchObject({ streakDays: 0, pagesRead: 30 }); });
});
