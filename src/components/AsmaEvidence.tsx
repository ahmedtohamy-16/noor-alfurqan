import { useQuery } from "@tanstack/react-query";
import { BookOpen, ChevronLeft, Loader2 } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { asmaAyahRefs, asmaHadiths, plainAsmaName, type AyahRef } from "@/data/asmaEvidence";
import { loadQuranContent } from "@/lib/quranContentLoader";
import { ayahPath } from "@/lib/linkSearch";
import { surahs } from "@/data/surahs";

const toArabicNum = (n: number) => n.toString().replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)] ?? d);

function AyahCard({ surah, ayah }: { surah: number; ayah: number }) {
  const { data, isLoading } = useQuery({
    queryKey: ["asma-ayah-surah", surah],
    queryFn: () => loadQuranContent("surah", surah),
    staleTime: Infinity,
  });
  const text = data?.find((row) => row.ayat_number_in_sura === ayah)?.text_uthmani;
  const surahName = surahs.find((s) => s.number === surah)?.name ?? "";
  return (
    <Link
      to={ayahPath(surah, ayah)}
      aria-label={`افتح الآية ${toArabicNum(ayah)} من سورة ${surahName} في المصحف`}
      className="block rounded-xl border border-primary/25 bg-primary/5 p-4 transition-colors hover:bg-primary/10 active:bg-primary/15"
    >
      {isLoading ? (
        <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
      ) : text ? (
        <p className="font-quran text-xl leading-[2.4] text-foreground text-center" dir="rtl">{text}</p>
      ) : (
        <p className="text-sm text-muted-foreground text-center">تعذّر تحميل نص الآية، اضغط لفتحها في المصحف.</p>
      )}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-primary/15 pt-3 text-sm">
        <span className="min-w-0 truncate text-muted-foreground">سورة {surahName} · الآية {toArabicNum(ayah)}</span>
        <span className="flex shrink-0 items-center gap-1 font-medium text-primary">افتح في المصحف<ChevronLeft className="h-4 w-4" /></span>
      </div>
    </Link>
  );
}

/** The proof of a name: its verses (each one opens in the mushaf) or its hadith. */
export default function AsmaEvidence({ name }: { name: string }) {
  const key = plainAsmaName(name);
  const refs: AyahRef[] = asmaAyahRefs[key] ?? [];
  const hadith = asmaHadiths[key];
  if (!refs.length && !hadith) return null;
  return (
    <section className="mt-4 space-y-3" dir="rtl">
      <div className="flex items-center gap-2 text-primary">
        <BookOpen className="h-4 w-4" />
        <h3 className="text-sm font-medium">{refs.length ? "من القرآن الكريم" : "من السنة النبوية"}</h3>
      </div>
      {refs.map(([surah, ayah]) => <AyahCard key={`${surah}:${ayah}`} surah={surah} ayah={ayah} />)}
      {hadith && (
        <div className="rounded-xl border border-border bg-muted/40 p-4">
          <p className="text-lg leading-9 text-foreground text-center">«{hadith.text}»</p>
          <p className="mt-2 text-center text-xs text-muted-foreground">{hadith.source}</p>
        </div>
      )}
    </section>
  );
}
