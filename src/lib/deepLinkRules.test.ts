import { describe, expect, it } from 'vitest';
import { boundedNumber } from './seoRules';
import { ayahFromLink, cityFromLink, reciterFromLink } from './deepLinkRules';
describe('Public deep links', () => {
 it('accepts the 114 surahs and rejects 999', () => { expect(boundedNumber('١١٤',114)).toBe(114); expect(boundedNumber('999',114)).toBeNull(); });
 it('accepts 604 mushaf pages and rejects 605', () => { expect(boundedNumber('٦٠٤',604)).toBe(604); expect(boundedNumber('605',604)).toBeNull(); });
 it('accepts 30 juz and rejects 31', () => { expect(boundedNumber('٣٠',30)).toBe(30); expect(boundedNumber('31',30)).toBeNull(); });
 it('opens Ayat al-Kursi at 2:255', () => { expect(ayahFromLink(2,'٢٥٥')).toBe(255); });
 it('falls back for nonexistent Kahf 999 or Fatiha 8', () => { expect(ayahFromLink(18,'999')).toBeNull(); expect(ayahFromLink(1,'8')).toBeNull(); });
 it('falls back for zero, negative and nonnumeric verses', () => { for (const value of ['0','-1','abc']) expect(ayahFromLink(18,value)).toBeNull(); });
 it('resolves Cairo explicitly without another devices location', () => { expect(cityFromLink('cairo','EG')).toMatchObject({name:'القاهرة',latitude:30.0444,longitude:31.2357}); });
 it('ignores unknown cities', () => { expect(cityFromLink('xyz','EG')).toBeUndefined(); });
 it('selects Alafasy and falls back for unknown reciters', () => { expect(reciterFromLink('ar.alafasy')?.id).toBe('ar.alafasy'); expect(reciterFromLink('xyz')?.id).toBe('ar.husary'); });
 it('preserves the legacy Minshawy identifier', () => { expect(reciterFromLink('ar.minshawy')?.id).toBe('ar.minshawi'); });
});
