import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { QuranAyah } from '@/data/quranAyats';

// Public scripture only: this cache never holds sessions or account records.
let corpus: Promise<QuranAyah[]> | undefined;
export const readQuranContent = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ kind: z.enum(['surah', 'page']), number: z.number().int().min(1).max(604) }))
  .handler(async ({ data }) => {
    if (!corpus) corpus = fetch('https://nooralfurqan.app/data/quranAyats.json')
      .then(async response => { if (!response.ok) throw new Error('تعذر تحميل نص القرآن'); return await response.json() as QuranAyah[]; })
      .catch(error => { corpus = undefined; throw error; });
    const rows = await corpus;
    return rows.filter(row => data.kind === 'surah' ? row.sura_id === data.number : row.page_number === data.number);
  });
