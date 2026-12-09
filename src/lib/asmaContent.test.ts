import { describe, expect, it } from 'vitest';
import { asmaUlHusna } from '@/data/asmaUlHusna';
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
});