import { describe, expect, it } from 'vitest';
import { asmaUlHusna } from '@/data/asmaUlHusna';
import { asmaAyahRefs, asmaHadiths } from '@/data/asmaEvidence';
import { surahs } from '@/data/surahs';
const plain = (name: string) => name.replace(/[\u064B-\u065F\u0670\u0640]/g, '');
describe('Qawaid al-Muthla printed page 19 list', () => {
  it('contains the 81 Quran names and 18 Sunnah names in the supplied reference', () => {
    expect(asmaUlHusna).toHaveLength(99);
    expect(asmaUlHusna.filter(n => n.source === 'quran')).toHaveLength(81);
    expect(asmaUlHusna.filter(n => n.source === 'sunnah')).toHaveLength(18);
    expect(asmaUlHusna.slice(81).map(n => plain(n.name))).toEqual(['الجميل','الجواد','الحكم','الحيي','الرب','الرفيق','السبوح','السيد','الشافي','الطيب','القابض','الباسط','المقدم','المؤخر','المحسن','المعطي','المنان','الوتر']);
  });
  it('keeps existing favorites attached to the same name despite reordering', () => {
    expect(asmaUlHusna.find(n => plain(n.name) === 'الرحمن')?.favoriteId).toBe(1);
    expect(asmaUlHusna.find(n => plain(n.name) === 'القابض')?.favoriteId).toBe(20);
    expect(new Set(asmaUlHusna.map(n => n.favoriteId)).size).toBe(99);
    expect(asmaUlHusna.every(n => n.meaning.length > 0)).toBe(true);
  });
  it('gives every Quran name a real verse and every Sunnah name a hadith', () => {
    for (const n of asmaUlHusna) {
      const key = plain(n.name);
      if (n.source === 'quran') {
        const refs = asmaAyahRefs[key] ?? [];
        expect(refs.length, key).toBeGreaterThan(0);
        for (const [surah, ayah] of refs) expect(ayah, key).toBeLessThanOrEqual(surahs[surah - 1]?.numberOfAyahs ?? 0);
      } else expect(asmaHadiths[key]?.text, key).toBeTruthy();
    }
  });
});
