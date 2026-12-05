import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuranAyah } from '@/data/quranAyats';
import { readQuranContent } from './content.functions';
import { getAyahsBySurahAsync, getAyahsByPageAsync } from '@/data/quranAyats';
import { loadQuranContent } from './quranContentLoader';
vi.mock('./content.functions', () => ({ readQuranContent: vi.fn() }));
vi.mock('@/data/quranAyats', () => ({ getAyahsBySurahAsync: vi.fn(), getAyahsByPageAsync: vi.fn() }));
const row: QuranAyah = { id: 1, sura_id: 1, ayat_number_in_sura: 1, text_uthmani: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', juz_number: 1, page_number: 1, hizb_number: 1 };
beforeEach(() => vi.resetAllMocks());
describe('offline Quran navigation', () => {
  it('reads the server online', async () => {
    vi.mocked(readQuranContent).mockResolvedValue([row]);
    expect(await loadQuranContent('surah', 1)).toEqual([row]);
    expect(getAyahsBySurahAsync).not.toHaveBeenCalled();
  });
  it('reads the on-device surah when the server cannot be reached', async () => {
    vi.mocked(readQuranContent).mockRejectedValue(new Error('offline'));
    vi.mocked(getAyahsBySurahAsync).mockResolvedValue([row]);
    expect(await loadQuranContent('surah', 1)).toEqual([row]);
    expect(getAyahsBySurahAsync).toHaveBeenCalledWith(1);
  });
  it('reads on-device mushaf pages when offline', async () => {
    vi.mocked(readQuranContent).mockRejectedValue(new Error('offline'));
    vi.mocked(getAyahsByPageAsync).mockResolvedValue([row]);
    expect(await loadQuranContent('page', 1)).toEqual([row]);
    expect(getAyahsByPageAsync).toHaveBeenCalledWith(1);
  });
  it('does not silently render an empty Quran page', async () => {
    vi.mocked(readQuranContent).mockRejectedValue(new Error('offline'));
    vi.mocked(getAyahsByPageAsync).mockResolvedValue([]);
    await expect(loadQuranContent('page', 1)).rejects.toThrow('offline');
  });
});
