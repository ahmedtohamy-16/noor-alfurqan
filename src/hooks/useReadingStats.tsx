import { useCallback, useEffect, useState } from "react";
import { useSyncedState } from "./useSyncedState";
import { queueUserState, getUserRow } from "@/lib/userStateStore";
import { useAuth } from "./useAuth";


import { addReadingSession, currentReadingTotals } from "@/lib/readingStatsRules";

interface ReadingStats {
  pagesRead: number;
  totalReadingTime: number; // in minutes
  sessionsCount: number;
  lastSessionDate: string;
  streakDays: number;
  todayPagesRead: number;
}

const LOCAL_STORAGE_KEY = "readingStats";

export const useReadingStats = () => {
  const { user } = useAuth();
  const [stats, setStats, status] = useSyncedState<ReadingStats>("reading_stats", user?.uid || "guest", {
    pagesRead: 0,
    totalReadingTime: 0,
    sessionsCount: 0,
    lastSessionDate: "",
    streakDays: 0,
    todayPagesRead: 0,
  }, LOCAL_STORAGE_KEY);

  const [hydrated, setHydrated] = useState(false);
  const [now, setNow] = useState(new Date(0));
  useEffect(() => { setHydrated(true); const update = () => setNow(new Date()); update(); const id = setInterval(update, 60000); return () => clearInterval(id); }, []);

  const updateStats = useCallback((pagesReadInSession: number, readingTimeMinutes: number) => {
    setStats((prev) => {
      const newStats = addReadingSession(prev, pagesReadInSession, readingTimeMinutes);

      if (user) {
        const date = new Date().toLocaleDateString("en-CA");
        const record = getUserRow(user.uid, "reading_sessions", date) || {};
        queueUserState(user.uid, "reading_sessions", date, {
          ...record, user_id: user.uid, session_date: date, created_at: newStats.lastSessionDate,
          pages_read: Number(record.pages_read || 0) + pagesReadInSession,
          duration_minutes: Number(record.duration_minutes || 0) + readingTimeMinutes,
        });
      }
      return newStats;
    });
  }, [setStats, user?.uid]);

  const incrementPage = useCallback(() => {
    updateStats(1, 0);
  }, [updateStats]);

  const addReadingTime = useCallback((minutes: number) => {
    updateStats(0, minutes);
  }, [updateStats]);

  return {
    stats: hydrated ? currentReadingTotals(stats, now) : stats,
    isLoading: status.isLoading,
    updateStats,
    incrementPage,
    addReadingTime,
  };
};
