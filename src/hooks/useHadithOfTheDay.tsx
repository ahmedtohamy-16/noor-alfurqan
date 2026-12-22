import { useEffect, useState } from "react";
import { useHadith } from "./useHadith";
import { hadithBooks, type Hadith } from "@/data/hadithBooks";
import { hasVerifiedHadithContent } from "@/lib/hadithContent";

const STORAGE_KEY = "hadith_of_the_day_v2";
import { dailyHadithSeed } from "@/lib/hadithDisplayRules";
import { usePinnedHadith } from "./usePinnedHadith";

// Deterministic hadith of the day based on the calendar date (YYYY-MM-DD).
export const useHadithOfTheDay = () => {
  const { fetchHadiths } = useHadith();
  const { pinnedHadith, isLoading: pinLoading } = usePinnedHadith();
  const [hadith, setHadith] = useState<Hadith | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const todayKey = new Date().toISOString().slice(0, 10);

    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.date === todayKey && hasVerifiedHadithContent(parsed?.hadith)) {
          setHadith(parsed.hadith);
          setLoading(false);
          return;
        }
      }
    } catch {}

    let cancelled = false;
    setLoading(true);
    setError(false);
    (async () => {
      try {
        const seed = dailyHadithSeed(todayKey);
        const book = hadithBooks[seed % hadithBooks.length];
        const totalSafe = Math.max(1, Math.min(book.totalHadiths, 5000));
        const targetIndex = seed % totalSafe;
        const page = Math.floor(targetIndex / 20) + 1;
        const data = await fetchHadiths(book.id, page, 20);
        const list = data?.hadiths || [];
        const picked = list.length
          ? list[targetIndex % list.length]
          : null;
        if (cancelled) return;
        if (picked) {
          setHadith(picked);
          try {
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({ date: todayKey, hadith: picked })
            );
          } catch {}
        }
      } catch (e) {
        console.error("Hadith of the day failed", e);
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchHadiths, attempt]);

  return { hadith: pinnedHadith || hadith, loading: loading || pinLoading, error, retry: () => setAttempt((a) => a + 1) };
};
