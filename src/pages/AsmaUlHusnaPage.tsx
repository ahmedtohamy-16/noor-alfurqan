import { useState, useMemo } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowRight, Search, Heart, Share2, FileDown, Loader2, BookOpen, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Header from "@/components/Header";
import { normalizeArabic } from "@/lib/arabicNormalize";
import { asmaUlHusna, AsmaName } from "@/data/asmaUlHusna";
import { cn } from "@/lib/utils";
import { useAsmaFavorites } from "@/hooks/useAsmaFavorites";
import AsmaEvidence from "@/components/AsmaEvidence";
import AsmaShareDialog from "@/components/AsmaShareDialog";
import { exportAsmaListPdf } from "@/utils/asmaPdf";
import { toast } from "sonner";

const toArabicNum = (n: number) =>
  n.toString().split("").map((d) => "٠١٢٣٤٥٦٧٨٩"[parseInt(d)] ?? d).join("");

const AsmaUlHusnaPage = () => {
  const [search, setSearch] = useState("");
  const [showFavOnly, setShowFavOnly] = useState(false);
  const [selected, setSelected] = useState<AsmaName | null>(null);
  const [shareName, setShareName] = useState<AsmaName | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const { isFavorite, toggle, count } = useAsmaFavorites();

  const filtered = useMemo(() => {
    let list = asmaUlHusna;
    if (showFavOnly) list = list.filter((n) => isFavorite(n.favoriteId ?? n.number));
    if (search.trim()) {
      const q = normalizeArabic(search);
      list = list.filter(
        (n) =>
          normalizeArabic(n.name).includes(q) ||
          n.transliteration.toLowerCase().includes(q.toLowerCase()) ||
          normalizeArabic(n.meaning).includes(q),
      );
    }
    return list;
  }, [search, showFavOnly, isFavorite]);

  const handlePdf = async () => {
    if (filtered.length === 0) { toast.error("لا توجد أسماء للتحميل"); return; }
    setPdfBusy(true);
    try {
      await exportAsmaListPdf(filtered);
      toast.success("تم تحميل الملف");
    } catch (e) {
      console.error(e);
      toast.error("تعذّر إنشاء الملف");
    }
    setPdfBusy(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6 arabic-ui pb-28">
        {/* Top bar */}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/">
            <Button variant="ghost" size="icon" aria-label="العودة للرئيسية">
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">أسماء الله الحسنى</h1>
            <p className="text-sm text-muted-foreground">
              ولله الأسماء الحسنى فادعوه بها
            </p>
          </div>
        </div>

        <section className="border-y border-border py-4 mb-6" dir="rtl">
          <p className="text-sm leading-7 text-muted-foreground">أسماء الله توقيفية: ٨١ اسمًا من القرآن و١٨ من السنة. اضغط على أي اسم لمعرفة معناه ودليله.</p>
          {showAbout && (
            <div id="asma-about" className="mt-3 space-y-3">
              <p className="text-sm leading-7 text-muted-foreground">لا نثبت لله اسمًا إلا بما ورد في القرآن أو السنة. هذه قائمة الأسماء التي جمعها الشيخ محمد بن صالح العثيمين في «القواعد المثلى»، وليست حصرًا لجميع أسماء الله.</p>
              <p className="text-sm leading-7 text-muted-foreground">المعاني شرح مختصر، وليست اقتباسًا حرفيًا من الكتاب. وإحصاء الأسماء لا يقتصر على عدّها، بل يشمل فهمها والتعبد لله بها.</p>
              <a className="inline-flex items-center gap-2 text-sm text-primary underline underline-offset-4" href="https://download.ilmussalaf.com/Books/Qawaidul-Muthla.pdf#page=19" target="_blank" rel="noopener noreferrer"><BookOpen className="h-4 w-4" />القواعد المثلى — قائمة الأسماء، ص ١٩</a>
            </div>
          )}
          <Button variant="link" size="sm" className="mt-1 h-auto gap-1 p-0" aria-expanded={showAbout} aria-controls="asma-about" onClick={() => setShowAbout((v) => !v)}>
            {showAbout ? "عرض أقل" : "عرض المزيد"}
            <ChevronDown className={cn("h-4 w-4 transition-transform", showAbout && "rotate-180")} />
          </Button>
        </section>

        {/* Toolbar */}
        <div className="flex flex-col gap-3 mb-5">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="ابحث باسم أو معنى..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-10"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={showFavOnly ? "default" : "outline"}
              size="sm"
              className="gap-2 flex-1"
              onClick={() => setShowFavOnly((v) => !v)}
            >
              <Heart className={cn("w-4 h-4", showFavOnly && "fill-current")} />
              المفضلة {count > 0 && `(${toArabicNum(count)})`}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 flex-1"
              onClick={handlePdf}
              disabled={pdfBusy}
            >
              {pdfBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
              تحميل PDF
            </Button>
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">
            لا يوجد نتائج
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filtered.map((n) => {
              const fav = isFavorite(n.favoriteId ?? n.number);
              return (
                <div
                  key={n.number}
                  className={cn(
                    "relative p-4 rounded-2xl text-center transition-all active:scale-95",
                    "bg-gradient-to-br from-card to-muted/40",
                    "border border-border hover:border-primary/40",
                    "hover:shadow-md",
                  )}
                >
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-medium">
                    {toArabicNum(n.number)}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); toggle(n.favoriteId ?? n.number); }}
                    className="absolute top-1 left-1 w-11 h-11 rounded-full flex items-center justify-center hover:bg-muted transition-colors"
                    aria-label="مفضلة"
                  >
                    <Heart className={cn("w-4 h-4", fav ? "fill-rose-500 text-rose-500" : "text-muted-foreground")} />
                  </button>
                  <Button variant="ghost" className="w-full h-auto min-h-20 whitespace-normal flex flex-col gap-2 mt-3" onClick={() => setSelected(n)} aria-label={`معنى ${n.name}`}>
                    <span className="text-2xl font-quran text-primary">{n.name}</span>
                    <span className="text-xs text-muted-foreground">{n.source === 'quran' ? 'من القرآن' : 'من السنة'}</span>
                  </Button>
                </div>
              );
            })}
          </div>
        )}

        {/* Details Dialog */}
        <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
          <DialogContent className="arabic-ui w-[calc(100%-2rem)] max-w-md max-h-[85dvh] overflow-y-auto rounded-xl">
            {selected && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-center">
                    <div className="text-xs text-muted-foreground mb-2">
                      الاسم رقم {toArabicNum(selected.number)} من ٩٩
                    </div>
                    <div className="text-4xl font-quran text-primary py-3">
                      {selected.name}
                    </div>
                    <div className="text-sm text-muted-foreground font-normal">
                      {selected.transliteration}
                    </div>
                  </DialogTitle>
                </DialogHeader>
                <div className="mt-4 p-4 rounded-xl bg-muted/40 border border-border">
                  <div className="flex items-center gap-2 mb-2 text-primary">
                    <Heart className="w-4 h-4" />
                    <span className="text-sm font-medium">المعنى</span>
                  </div>
                  <p className="text-foreground leading-relaxed">
                    {selected.meaning}
                  </p>
                </div>
                <AsmaEvidence name={selected.name} />
                <div className="grid grid-cols-2 gap-2 mt-4">
                  <Button
                    variant={isFavorite(selected.favoriteId ?? selected.number) ? "default" : "outline"}
                    className="gap-2"
                    onClick={() => toggle(selected.favoriteId ?? selected.number)}
                  >
                    <Heart className={cn("w-4 h-4", isFavorite(selected.favoriteId ?? selected.number) && "fill-current")} />
                    {isFavorite(selected.favoriteId ?? selected.number) ? "في المفضلة" : "أضف للمفضلة"}
                  </Button>
                  <Button
                    variant="outline"
                    className="gap-2"
                    onClick={() => { setShareName(selected); }}
                  >
                    <Share2 className="w-4 h-4" />
                    تنزيل/مشاركة
                  </Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        <AsmaShareDialog
          name={shareName}
          open={!!shareName}
          onClose={() => setShareName(null)}
        />
      </main>
    </div>
  );
};

export default AsmaUlHusnaPage;
