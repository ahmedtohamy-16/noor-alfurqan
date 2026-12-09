import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/untypedClient";
import { useSyncedState } from "./useSyncedState";
import { toast } from "sonner";
import { asmaUlHusna } from '@/data/asmaUlHusna';

const GUEST_KEY = "noor:asmaFavs";

export const useAsmaFavorites = () => {
  const [saved, setSaved, status] = useSyncedState<number[]>("asma_favorites", "names", [], GUEST_KEY);
  const ids = new Set(saved);
  const toggle = async (n: number) => {
    if (!asmaUlHusna.some(name => name.favoriteId === n)) return;
    setSaved(previous => previous.includes(n) ? previous.filter(id => id !== n) : [...previous, n]);
    toast.success(ids.has(n) ? "تمت الإزالة من المفضلة" : "تمت الإضافة للمفضلة");
  };
  return { isFavorite: (n: number) => ids.has(n), toggle, loading: status.isLoading, count: asmaUlHusna.filter(name => ids.has(name.favoriteId ?? name.number)).length };
};
