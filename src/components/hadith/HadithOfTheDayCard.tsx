import { useState } from "react";
import { hadithPreview } from "@/lib/hadithDisplayRules";
import { arabicDigits } from "@/lib/displayFormat";
import { Share2, BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Hadith } from "@/data/hadithBooks";
import { getBookById } from "@/data/hadithBooks";

interface Props {
  hadith: Hadith | null;
  loading: boolean;
  onShare: (h: Hadith) => void;
}

const HadithOfTheDayCard = ({ hadith, loading, onShare }: Props) => {
  const [expanded, setExpanded] = useState(false);
  const book = hadith ? getBookById(hadith.bookId) : undefined;

  return (
    <div className="relative overflow-hidden rounded-2xl mx-4 mt-2 border border-primary/25 bg-card shadow-sm">
      <div className="relative p-6 text-card-foreground">
        <div className="flex items-center gap-2 mb-4 text-primary">
          <span className="w-11 h-11 shrink-0 rounded-xl bg-primary text-primary-foreground flex items-center justify-center"><BookOpen className="w-5 h-5" /></span>
          <span className="text-[11px] font-semibold tracking-wide uppercase opacity-90">
            حديث اليوم
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="w-7 h-7 animate-spin opacity-80" />
          </div>
        ) : hadith ? (
          <>
            <p
              className="text-center text-lg sm:text-xl leading-loose"
              style={{ fontFamily: "'Amiri', 'Scheherazade New', serif" }}
              dir="rtl"
            >
              «{expanded ? hadith.text : hadithPreview(hadith.text)}»
            </p>

            {hadith.text.length > 220 && <Button variant="ghost" className="min-h-11 text-primary w-full" onClick={() => setExpanded(!expanded)}>{expanded ? 'إخفاء' : 'اقرأ المزيد'}</Button>}
            <div className="mt-5 text-center text-sm">
              {hadith.narrator && (
                <p className="opacity-95 font-medium">— {hadith.narrator}</p>
              )}
              <p className="opacity-80 mt-1 text-xs">
                {book?.nameAr} · رقم {arabicDigits(hadith.hadithNumber)}
              </p>
            </div>

            <Button
              onClick={() => hadith && onShare(hadith)}
              variant="secondary"
              className="mt-5 w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold gap-2"
            >
              <Share2 className="w-4 h-4" />
              شارك حديث اليوم
            </Button>
          </>
        ) : (
          <p className="text-center opacity-90 py-8">
            لا يمكن تحميل حديث اليوم الآن
          </p>
        )}
      </div>
    </div>
  );
};

export default HadithOfTheDayCard;
