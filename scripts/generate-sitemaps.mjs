// Rewrites public/sitemap-*.xml. Run by hand after a content change: `node scripts/generate-sitemaps.mjs`.
// <lastmod> comes only from reviewed significant content changes. Do not derive it from
// arbitrary file commits: a loader or styling refactor is not a significant content update.
// The initial SSR + per-page metadata introduction in commit 6d4a55b (2026-12-02) was a
// genuine bulk content change for these pages. Update a page's record only after reviewing
// a subsequent significant content change; never advance records merely by running this script.
import { readFileSync, writeFileSync } from "node:fs";

const ORIGIN = "https://nooralfurqan.app";
const introduction = { date: "2026-12-02", sourceCommit: "6d4a55b" };
const entry = (path, record) => {
  const date = record?.date;
  return `  <url><loc>${ORIGIN}${path}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`;
};
const write = (name, rows) => writeFileSync(`public/${name}`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`);

const surahDates = Object.fromEntries(Array.from({ length: 114 }, (_, i) => [`/surah/${i + 1}`, introduction]));
const mushafDates = Object.fromEntries(Array.from({ length: 604 }, (_, i) => [`/mushaf/${i + 1}`, introduction]));
write("sitemap-surahs.xml", Object.entries(surahDates).map(([path, record]) => entry(path, record)));
// Single-ayah pages (/surah/{n}/{ayah}) were introduced by the same reviewed change.
// Counts are read from the app's own surah table so the sitemap never lists a missing ayah.
const ayahCounts = [...readFileSync("src/data/surahs.ts", "utf8").matchAll(/number: (\d+),.*?numberOfAyahs: (\d+)/g)].map(m => [Number(m[1]), Number(m[2])]);
const ayahPaths = ayahCounts.flatMap(([surah, count]) => Array.from({ length: count }, (_, i) => `/surah/${surah}/${i + 1}`));
if (ayahCounts.length !== 114 || ayahPaths.length !== 6236) throw new Error(`Unexpected ayah total: ${ayahCounts.length} surahs, ${ayahPaths.length} ayahs`);
write("sitemap-ayahs.xml", ayahPaths.map(path => entry(path, introduction)));
write("sitemap-mushaf.xml", Object.entries(mushafDates).map(([path, record]) => entry(path, record)));

const sections = {
  "/": introduction,
  "/quran": introduction,
  "/mushaf": introduction,
  "/hadith": introduction,
  "/azkar": introduction,
  "/tasbih": introduction,
  "/prayer-times": introduction,
  "/asma-ul-husna": introduction,
  "/prophet-stories": introduction,
  "/ruqyah": introduction,
  "/khatmah": introduction,
  "/lessons": introduction,
  "/pro": introduction,
  "/support": introduction,
  "/terms": introduction,
  "/privacy": introduction,
};
write("sitemap-sections.xml", Object.entries(sections).map(([path, record]) => entry(path, record)));
