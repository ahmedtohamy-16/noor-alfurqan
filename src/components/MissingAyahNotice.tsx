import { BookOpen, X } from "lucide-react";
import { toast } from "sonner";
import { arabicDigits, ayahCountLabel } from "@/lib/displayFormat";

type MissingAyah = { requested: string | null; surahName?: string | undefined; ayahCount?: number | undefined };

function MissingAyahNotice({ requested, surahName, ayahCount, onClose }: MissingAyah & { onClose: () => void }) {
  const number = requested && /^\d{1,4}$/.test(requested) ? arabicDigits(Number(requested)) : null;
  return (
    <div
      dir="rtl"
      role="status"
      className="arabic-ui relative flex w-[min(22rem,calc(100vw-2rem))] items-start gap-3 overflow-hidden rounded-2xl border border-primary/25 bg-card p-4 text-card-foreground shadow-xl"
    >
      <span aria-hidden className="absolute inset-y-0 right-0 w-1 bg-primary" />
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <BookOpen className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1 text-right">
        <p className="text-sm font-bold leading-6">
          {number ? <>لا توجد آية رقم <span className="arabic-digits">{number}</span></> : "رقم الآية غير صحيح"}
          {surahName ? ` في سورة ${surahName}` : ""}
        </p>
        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
          {surahName && ayahCount ? `سورة ${surahName} ${ayahCountLabel(ayahCount)}، ` : ""}فتحنا لك بداية السورة.
        </p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="إغلاق التنبيه"
        className="-m-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function showMissingAyahNotice(info: MissingAyah) {
  toast.custom((id) => <MissingAyahNotice {...info} onClose={() => toast.dismiss(id)} />, { id: "missing-ayah", duration: 6000, position: "top-center" });
}
