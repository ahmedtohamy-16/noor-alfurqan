import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { csvRows } from "../_shared/hadithStream.ts";
import { mapHadithRows, HADITH_CONTENT_VERSION } from "../_shared/hadithRows.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/halimbahae/Hadith/main';

// Correct file mappings based on actual GitHub repo
const bookMappings: Record<string, { folder: string; fileWithDiacritics: string; fileWithoutDiacritics: string }> = {
  bukhari: {
    folder: 'Sahih_Al-Bukhari',
    fileWithDiacritics: 'sahih_al-bukhari_ahadith_mushakkala_mufassala.utf8.csv',
    fileWithoutDiacritics: 'sahih_al-bukhari_ahadith.utf8.csv'
  },
  muslim: {
    folder: 'Sahih_Muslim',
    fileWithDiacritics: 'sahih_muslim_ahadith_mushakkala_mufassala.utf8.csv',
    fileWithoutDiacritics: 'sahih_muslim_ahadith.utf8.csv'
  },
  abudawud: {
    folder: 'Sunan_Abu-Dawud',
    fileWithDiacritics: 'sunan_abu-dawud_ahadith_mushakkala_mufassala.utf8.csv',
    fileWithoutDiacritics: 'sunan_abu-dawud_ahadith.utf8.csv'
  },
  tirmidhi: {
    folder: 'Sunan_Al-Tirmidhi',
    fileWithDiacritics: 'sunan_al-tirmidhi_ahadith_mushakkala_mufassala.utf8.csv',
    fileWithoutDiacritics: 'sunan_al-tirmidhi_ahadith.utf8.csv'
  },
  nasai: {
    folder: 'Sunan_Al-Nasai',
    fileWithDiacritics: 'sunan_al-nasai_ahadith_mushakkala_mufassala.utf8.csv',
    fileWithoutDiacritics: 'sunan_al-nasai_ahadith.utf8.csv'
  },
  ibnmajah: {
    folder: 'Sunan_Ibn-Maja',
    fileWithDiacritics: 'sunan_ibn-maja_ahadith_mushakkala_mufassala.utf8.csv',
    fileWithoutDiacritics: 'sunan_ibn-maja_ahadith.utf8.csv'
  },
  malik: {
    folder: 'Maliks_Muwataa',
    fileWithDiacritics: 'maliks_muwataa_ahadith_mushakkala_mufassala.utf8.csv',
    fileWithoutDiacritics: 'maliks_muwataa_ahadith.utf8.csv'
  },
  ahmad: {
    folder: 'Musnad_Ahmad_Ibn-Hanbal',
    fileWithDiacritics: 'musnad_ahmad_ibn-hanbal_ahadith_mushakkala.utf8.csv',
    fileWithoutDiacritics: 'musnad_ahmad_ibn-hanbal_ahadith.utf8.csv'
  },
  darimi: {
    folder: 'Sunan_Al-Darimi',
    fileWithDiacritics: 'sunan_al-darimi_ahadith_mushakkala_mufassala.utf8.csv',
    fileWithoutDiacritics: 'sunan_al-darimi_ahadith.utf8.csv'
  }
};

// Scan incrementally; only the requested page or matching rows are mapped and retained.
async function* loadRows(bookId: string) {
  const mapping = bookMappings[bookId];
  if (!mapping) throw new Error(`Unknown book: ${bookId}`);
  const response = await fetch(`${GITHUB_RAW_BASE}/${mapping.folder}/${mapping.fileWithDiacritics}`, { headers: { Accept: "text/csv" } });
  if (!response.ok || !response.body) throw new Error(`Failed to fetch: ${response.status}`);
  for await (const row of csvRows(response.body)) {
    const number = Number(row[0]?.replace(/^\uFEFF/, "").trim());
    if (Number.isSafeInteger(number) && number > 0 && row[1]?.trim()) yield row;
  }
}
async function fetchHadiths(bookId: string, start: number, limit: number) {
  let total = 0; const hadiths = [];
  for await (const row of loadRows(bookId)) {
    if (total >= start && total < start + limit) hadiths.push(...mapHadithRows([row], bookId));
    total++;
  }
  return { hadiths, total, page: Math.floor(start / limit) + 1, hasMore: start + limit < total, contentVersion: HADITH_CONTENT_VERSION };
}
const normalizeSearch = (value: string) => value.replace(/[\u064B-\u065F\u0670\u200f]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim().toLowerCase();
async function searchHadiths(bookId: string, query: string, limit: number) {
  const terms = normalizeSearch(query).split(" ").filter(Boolean); const results = [];
  for await (const row of loadRows(bookId)) {
    if (terms.every(term => normalizeSearch(row[1] || '').includes(term))) results.push(...mapHadithRows([row], bookId));
    if (results.length >= limit) break;
  }
  return { results, total: results.length, query, contentVersion: HADITH_CONTENT_VERSION };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const action = url.searchParams.get('action') || 'list';
    const bookId = url.searchParams.get('book') || 'bukhari';
    const start = Math.max(0, parseInt(url.searchParams.get('start') || '0') || 0);
    const limit = Math.max(1, Math.min(500, parseInt(url.searchParams.get('limit') || '50') || 50));
    const query = url.searchParams.get('q') || '';

    console.log(`Action: ${action}, Book: ${bookId}, Start: ${start}, Limit: ${limit}`);

    let data: any;

    switch (action) {
      case 'fetch':
        data = await fetchHadiths(bookId, start, limit);
        break;
      
      case 'search':
        if (!query) {
          throw new Error('Search query is required');
        }
        data = await searchHadiths(bookId, query, limit);
        break;
      
      case 'lookup': {
        const numbers = new Set((url.searchParams.get('numbers') || '').split(',').map(Number));
        const hadiths = [];
        for await (const row of loadRows(bookId)) {
          if (numbers.has(Number(row[0]))) hadiths.push(...mapHadithRows([row], bookId));
          if (hadiths.length >= numbers.size) break;
        }
        data = { hadiths, contentVersion: HADITH_CONTENT_VERSION };
        break;
      }

      case 'books':
        data = Object.keys(bookMappings).map(id => ({
          id,
          ...bookMappings[id]
        }));
        break;
      
      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600, s-maxage=86400' },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error:', errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
