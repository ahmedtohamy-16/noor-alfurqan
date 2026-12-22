import { describe, it, expect } from 'vitest';
import { hadithPreview, dailyHadithSeed } from './hadithDisplayRules';
describe('daily hadith and readable previews', () => {
  it('keeps a single daily selection on refresh and across screens', () => {
    expect(dailyHadithSeed('2026-12-22')).toBe(2060);
    expect(dailyHadithSeed('2026-12-23')).toBe(2061);
  });
  it('never cuts a word in half', () => {
    expect(hadithPreview('الكلمة الأولى والكلمة الثانية', 16)).toBe('الكلمة الأولى…');
    expect(hadithPreview('نص قصير', 220)).toBe('نص قصير');
  });
});
