import { useEffect, useRef, useState } from 'react';
import { Download, Play, Pause, Trash2, RotateCcw, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from './ui/button';
import { useMediaDownloads, downloadMedia, deleteMedia, mediaBlob } from '@/lib/mediaDownloads';
import { arabicDigits } from '@/lib/displayFormat';
import { toast } from 'sonner';

export default function MediaDownloads() {
  const items = useMediaDownloads();
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const url = useRef<string | null>(null);
  useEffect(() => () => { audio.current?.pause(); if (url.current) URL.revokeObjectURL(url.current); }, []);
  return <section className="border-b border-border py-5 mb-5" aria-label="تنزيلات التسجيلات">
    <h2 className="font-bold mb-4">تسجيلات الأذكار والسور</h2>
    {!items.length ? <p className="text-sm text-muted-foreground">لا توجد تسجيلات محمّلة</p> : <ul className="divide-y divide-border">{items.map(item => <li key={item.id} className="flex items-center gap-3 py-3">
      {item.status === 'downloading' ? <Loader2 className="h-5 w-5 shrink-0 animate-spin text-primary" /> : item.status === 'error' ? <XCircle className="h-5 w-5 shrink-0 text-destructive" /> : <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />}
      <div className="min-w-0 flex-1"><p className="font-semibold text-sm">{item.name}</p><p className="text-xs text-muted-foreground leading-5">{item.status === 'downloading' ? 'جاري التنزيل' : item.status === 'error' ? item.error : `محفوظ · ${arabicDigits(Math.ceil(item.size / 1024))} كيلوبايت`}</p></div>
      {item.status === 'error' && <Button size="icon" variant="ghost" aria-label={`إعادة تنزيل ${item.name}`} onClick={() => { void downloadMedia(item).catch(() => {}); }}><RotateCcw className="h-4 w-4" /></Button>}
      {item.status === 'completed' && <Button size="icon" variant="ghost" aria-label={`تشغيل ${item.name}`} onClick={async () => { if (playing === item.id) { audio.current?.pause(); setPlaying(null); return; } try { const blob = await mediaBlob(item.id); if (!blob) throw new Error(); audio.current?.pause(); if (url.current) URL.revokeObjectURL(url.current); url.current = URL.createObjectURL(blob); audio.current = new Audio(url.current); audio.current.onended = () => setPlaying(null); await audio.current.play(); setPlaying(item.id); } catch { toast.error('تعذّر تشغيل التسجيل'); } }}>{playing === item.id ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</Button>}
      {item.status !== 'downloading' && <Button size="icon" variant="ghost" aria-label={`حذف ${item.name}`} className="text-destructive" onClick={() => { if (playing === item.id) { audio.current?.pause(); setPlaying(null); } void deleteMedia(item.id).catch(() => toast.error('تعذّر الحذف')); }}><Trash2 className="h-4 w-4" /></Button>}
    </li>)}</ul>}
  </section>;
}