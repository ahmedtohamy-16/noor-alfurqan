// Rewrites public/sitemap-*.xml. Run by hand after a content change: `node scripts/generate-sitemaps.mjs`.
// <lastmod> is the last commit that changed the files a page's content comes from (its route file
// and data sources) — never the build or generation time. A page with no such commit gets no lastmod.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const ORIGIN = "https://nooralfurqan.app";
const CORPUS = ["public/data/quranAyats.json", "src/data/surahs.ts"];
const lastChange = (files) => {
  const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...files], { encoding: "utf8" }).trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
};
const entry = (path, files) => {
  const date = lastChange(files);
  return `  <url><loc>${ORIGIN}${path}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`;
};
const write = (name, rows) => writeFileSync(`public/${name}`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`);

const surahFiles = ["src/routes/surah.$surahNumber.tsx", ...CORPUS];
const mushafFiles = ["src/routes/mushaf_.$pageNumber.tsx", ...CORPUS];
write("sitemap-surahs.xml", Array.from({ length: 114 }, (_, i) => entry(`/surah/${i + 1}`, surahFiles)));
write("sitemap-mushaf.xml", Array.from({ length: 604 }, (_, i) => entry(`/mushaf/${i + 1}`, mushafFiles)));

const sections = {
  "/": ["src/routes/index.tsx"],
  "/quran": ["src/routes/quran.tsx", "src/data/surahs.ts"],
  "/mushaf": ["src/routes/mushaf.tsx", ...CORPUS],
  "/hadith": ["src/routes/hadith.tsx", "src/data/hadithBooks.ts", "src/data/hadithTopics.ts"],
  "/azkar": ["src/routes/azkar.tsx", "src/data/adhkar.json"],
  "/tasbih": ["src/routes/tasbih.tsx"],
  "/prayer-times": ["src/routes/prayer-times.tsx"],
  "/asma-ul-husna": ["src/routes/asma-ul-husna.tsx", "src/data/asmaUlHusna.ts"],
  "/prophet-stories": ["src/routes/prophet-stories.tsx", "src/data/prophetStories.ts"],
  "/ruqyah": ["src/routes/ruqyah.tsx", "src/data/ruqyah.json", "src/data/ruqyahData.ts"],
  "/khatmah": ["src/routes/khatmah.tsx"],
  "/lessons": ["src/routes/lessons.tsx"],
  "/pro": ["src/routes/pro.tsx", "src/data/proFeatures.ts"],
  "/support": ["src/routes/support.tsx"],
  "/terms": ["src/routes/terms.tsx", "src/pages/LegalPage.tsx"],
  "/privacy": ["src/routes/privacy.tsx", "src/pages/LegalPage.tsx"],
};
write("sitemap-sections.xml", Object.entries(sections).map(([path, files]) => entry(path, files)));
