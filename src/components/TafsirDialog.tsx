import { arabicDigits } from "@/lib/displayFormat";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TafsirDialogProps {
  isOpen: boolean;
  onClose: () => void;
  surahNumber: number;
  ayahNumber: number;
  ayahText: string;
}

// Verified working tafsir editions from alquran.cloud API only (HTTPS secure)
// All editions have been tested and confirmed to have actual content
const tafsirOptions = [
  { id: "ar.muyassar", name: "التفسير الميسر", api: "alquran" },
  { id: "ar.jalalayn", name: "تفسير الجلالين", api: "alquran" },
  { id: "ar.qurtubi", name: "تفسير القرطبي", api: "alquran" },
  { id: "ar.baghawi", name: "تفسير البغوي", api: "alquran" },
];

const fetchTafsir = async (
  surahNumber: number,
  ayahNumber: number,
  edition: string
) => {
  // Use alquran.cloud API (HTTPS secure and reliable)
  const response = await fetch(
    `https://api.alquran.cloud/v1/ayah/${surahNumber}:${ayahNumber}/${edition}`
  );
  if (!response.ok) throw new Error("Tafsir not available");
  const data = await response.json();
  if (data.code !== 200 || typeof data.data?.text !== 'string' || !data.data.text.trim()) throw new Error("Tafsir not available");
  return data.data;
};

const TafsirDialog = ({
  isOpen,
  onClose,
  surahNumber,
  ayahNumber,
  ayahText,
}: TafsirDialogProps) => {
  const queryClient = useQueryClient();
  const [selectedTafsir, setSelectedTafsir] = useState(tafsirOptions[0].id);

  const { data: tafsir, isLoading, error } = useQuery({
    queryKey: ["tafsir", surahNumber, ayahNumber, selectedTafsir],
    queryFn: () => fetchTafsir(surahNumber, ayahNumber, selectedTafsir),
    enabled: isOpen,
    retry: 1,
    staleTime: 24 * 60 * 60 * 1000,
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85dvh] overflow-y-auto arabic-ui" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <BookOpen className="w-5 h-5 text-primary" />
            تفسير الآية {arabicDigits(ayahNumber)}
          </DialogTitle>
        </DialogHeader>

        {/* Ayah Text */}
        <div className="bg-primary/5 rounded-xl p-4 mb-4">
          <p className="font-quran text-lg leading-loose text-foreground text-center">
            {ayahText}
          </p>
        </div>

        {/* Tafsir Selector */}
        <div className="mb-4">
          <Select value={selectedTafsir} onValueChange={setSelectedTafsir}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="اختر التفسير" />
            </SelectTrigger>
            <SelectContent>
              {tafsirOptions.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tafsir Content */}
        <ScrollArea className="h-[350px] rounded-xl border border-border p-4">
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ) : error ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-muted-foreground">تعذّر جلب التفسير. أعد المحاولة أو اختر تفسيرًا آخر.</p>
              <Button variant="outline" onClick={() => { void queryClient.invalidateQueries({ queryKey: ["tafsir", surahNumber, ayahNumber, selectedTafsir] }); }}>إعادة المحاولة</Button>
            </div>
          ) : (
            <p className="text-foreground leading-loose text-lg md:text-xl">
              {tafsir?.text || "لا يوجد تفسير متاح لهذه الآية"}
            </p>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default TafsirDialog;
