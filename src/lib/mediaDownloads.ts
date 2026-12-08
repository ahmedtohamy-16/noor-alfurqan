import { useSyncExternalStore } from 'react';
import { registerAdditionalAudioUsage, reserveMediaStorage, releaseMediaStorage } from './ayahDownloads';

export type MediaDownload = { id: string; name: string; url: string; category: 'azkar' | 'surah'; status: 'downloading' | 'completed' | 'error'; size: number; error?: string };
const KEY = 'noor-media-downloads.v1';
const CACHE = 'noor-media-downloads-v1';
const listeners = new Set<() => void>();
let rows: MediaDownload[] = [];
let hydrated = false;
const empty: MediaDownload[] = [];
function hydrate() {
  if (hydrated || typeof window === 'undefined') return;
  hydrated = true;
  try { rows = (JSON.parse(localStorage.getItem(KEY) ?? '[]') as MediaDownload[]).map(r => r.status === 'downloading' ? { ...r, status: 'error', error: 'توقف التنزيل؛ أعد المحاولة' } : r); } catch { rows = []; }
}
function publish() {
  localStorage.setItem(KEY, JSON.stringify(rows));
  listeners.forEach(fn => fn());
}
function patch(row: MediaDownload) { rows = [row, ...rows.filter(r => r.id !== row.id)]; publish(); }
export const getMediaUsedStorage = () => { hydrate(); return rows.reduce((n, r) => n + (r.status === 'completed' ? r.size : 0), 0); };
registerAdditionalAudioUsage(getMediaUsedStorage);
export function useMediaDownloads() {
  return useSyncExternalStore(fn => { hydrate(); listeners.add(fn); return () => listeners.delete(fn); }, () => { hydrate(); return rows; }, () => empty);
}
let writing: Promise<unknown> = Promise.resolve();
export function downloadMedia(input: Pick<MediaDownload, 'id' | 'name' | 'url' | 'category'>): Promise<void> {
  hydrate();
  if (rows.some(r => r.id === input.id && r.status !== 'error')) return Promise.resolve();
  patch({ ...input, status: 'downloading', size: 0 });
  const job = writing.catch(() => {}).then(async () => {
    try {
      const response = await fetch(input.url);
      if (!response.ok) throw new Error('تعذّر تحميل التسجيل');
      const blob = await response.blob();
      if (!blob.size) throw new Error('التسجيل فارغ');
      reserveMediaStorage(input.id, blob.size);
      const cache = await caches.open(CACHE);
      await cache.put(new URL(`/__noor/media/${encodeURIComponent(input.id)}`, window.location.origin).href, new Response(blob));
      patch({ ...input, status: 'completed', size: blob.size });
    } catch (e) {
      patch({ ...input, status: 'error', size: 0, error: e instanceof Error ? e.message : 'تعذّر التنزيل' });
      throw e;
    } finally {
      releaseMediaStorage(input.id);
    }
  });
  writing = job;
  return job;
}
export async function mediaBlob(id: string) {
  const cache = await caches.open(CACHE);
  return (await cache.match(new URL(`/__noor/media/${encodeURIComponent(id)}`, window.location.origin).href))?.blob();
}
export async function deleteMedia(id: string) {
  const cache = await caches.open(CACHE);
  await cache.delete(new URL(`/__noor/media/${encodeURIComponent(id)}`, window.location.origin).href);
  rows = rows.filter(r => r.id !== id); publish();
}