import type { QuranAyah } from '@/data/quranAyats';
import { readQuranContent } from './content.functions';

/** Route loader for Quran text: the server copy when reachable, the on-device corpus when offline. */
export async function loadQuranContent(kind: 'surah' | 'page', number: number): Promise<QuranAyah[]> {
  try {
    return await readQuranContent({ data: { kind, number } });
  } catch (error) {
    if (typeof window === 'undefined') throw error;
    const { getAyahsBySurahAsync, getAyahsByPageAsync } = await import('@/data/quranAyats');
    const rows = await (kind === 'surah' ? getAyahsBySurahAsync(number) : getAyahsByPageAsync(number));
    if (!rows.length) throw error;
    return rows;
  }
}
