import { describe,it,expect } from 'vitest';
import { trackedPage } from './analyticsRules';
describe('aggregate public-page tracking',()=>{
 it('includes actual public Quran and section pages',()=>{expect(trackedPage('/surah/18/10')).toBe(true);expect(trackedPage('/mushaf/604')).toBe(true);expect(trackedPage('/prayer-times')).toBe(true);});
 it('never records private pages or query searches',()=>{for(const p of ['/admin','/profile','/support','/settings','/search?q=test','/surah/18?user=test'])expect(trackedPage(p)).toBe(false);});
 it('does not record missing surahs, verses or pages',()=>{for(const p of ['/surah/115','/surah/18/111','/surah/18/0','/mushaf/605','/mushaf/0'])expect(trackedPage(p)).toBe(false);});
});
