import React, { createContext, useContext, useState, useRef, useCallback, useEffect, ReactNode } from 'react';
import { getReciterById, getVerifiedReciters, getAyahAudioUrl, DEFAULT_RECITER_ID, type Reciter } from '@/data/reciters';
import { toast } from 'sonner';
import { surahs } from '@/data/surahs';
import { getAyahsBySurahAsync } from '@/data/quranAyats';
import { startAyahDownload, getDownloadBlob } from '@/lib/ayahDownloads';
import { useSyncedState } from './useSyncedState';
import { decideAfterAyah, type PlayMode, type RepeatMode } from '@/lib/playbackRules';
import { arabicDigits } from '@/lib/displayFormat';

export type { PlayMode, RepeatMode };

interface AyahInfo { number: number; numberInSurah: number; text: string; }
interface SurahInfo { number: number; name: string; ayahs: AyahInfo[]; }

interface GlobalAudioState {
  isPlaying: boolean;
  isLoading: boolean;
  currentSurah: SurahInfo | null;
  currentAyahIndex: number;
  progress: number;
  duration: number;
  volume: number;
  playbackRate: number;
  setPlaybackRate: (rate: number) => void;
  isMuted: boolean;
  selectedReciter: Reciter;
  isExpanded: boolean;
  isVisible: boolean;
  repeatMode: RepeatMode;
  repeatCount: number;
  currentRepeat: number;
  rangeStart: number;
  rangeEnd: number;
  playMode: PlayMode;
  error: string | null;
}

interface GlobalAudioContextType extends GlobalAudioState {
  playSurah: (surah: SurahInfo, startIndex?: number) => void;
  playAyah: (surah: SurahInfo, ayahIndex: number) => void;
  togglePlayPause: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
  seek: (value: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  setReciter: (reciter: Reciter) => void;
  setLinkReciter: (reciter: Reciter) => void;
  setExpanded: (expanded: boolean) => void;
  close: () => void;
  setRepeatMode: (mode: RepeatMode) => void;
  setRepeatCount: (count: number) => void;
  setRangeStart: (start: number) => void;
  setRangeEnd: (end: number) => void;
  setPlayMode: (mode: PlayMode) => void;
  cycleRepeatMode: () => void;
  downloadAyah: (ayahNumber: number, surahName: string, ayahNumberInSurah: number) => void;
}

const GlobalAudioContext = createContext<GlobalAudioContextType | null>(null);

export const useGlobalAudio = () => {
  const context = useContext(GlobalAudioContext);
  if (!context) throw new Error('useGlobalAudio must be used within GlobalAudioProvider');
  return context;
};

const RECITER_KEY = 'selectedReciter';
const PLAYMODE_KEY = 'audioPlayMode';

const getInitialReciter = (): Reciter => {
  const list = getVerifiedReciters();
  try {
    const stored = localStorage.getItem(RECITER_KEY);
    const found = stored && list.find((r) => r.id === stored);
    if (found) return found;
  } catch { /* ignore */ }
  return list.find((r) => r.id === DEFAULT_RECITER_ID) ?? list[0];
};

const getInitialPlayMode = (): PlayMode => {
  try {
    const v = localStorage.getItem(PLAYMODE_KEY);
    if (v === 'single' || v === 'surah' || v === 'juz' || v === 'quran') return v;
  } catch { /* ignore */ }
  return 'surah';
};

export const GlobalAudioProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentSurah, setCurrentSurah] = useState<SurahInfo | null>(null);
  const [currentAyahIndex, setCurrentAyahIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(80);
  const [playbackRate, setPlaybackRateState] = useState<number>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedReciter, setSelectedReciter] = useState<Reciter>(() => getReciterById(DEFAULT_RECITER_ID) ?? getVerifiedReciters()[0]);
  useEffect(() => {
    setSelectedReciter(getInitialReciter());
    const rate = Number(localStorage.getItem('quranPlaybackRate') || 1);
    if ([0.75, 1, 1.25, 1.5, 2].includes(rate)) setPlaybackRateState(rate);
  }, []);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [repeatMode, setRepeatModeState] = useState<RepeatMode>('none');
  const [repeatCount, setRepeatCount] = useState(3);
  const [currentRepeat, setCurrentRepeat] = useState(0);
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(1);
  const [playMode, setPlayModeState] = useState<PlayMode>(getInitialPlayMode);
  const [error, setError] = useState<string | null>(null);
  const [preferences, savePreferences] = useSyncedState('audio_preferences', 'player', { reciterId: DEFAULT_RECITER_ID, playMode: 'surah' as PlayMode, playbackRate: 1, volume: 80 }, 'noor:audioPreferences');
  useEffect(() => {
    const reciter = getVerifiedReciters().find(r => r.id === preferences.reciterId);
    if (reciter) { setSelectedReciter(reciter); live.current.selectedReciter = reciter; }
    setPlayModeState(preferences.playMode); setPlaybackRateState(preferences.playbackRate); setVolumeState(preferences.volume);
  }, [preferences.reciterId, preferences.playMode, preferences.playbackRate, preferences.volume]);
  const offlineUrl = useRef<string | null>(null);


  // Single audio element for the whole app (keeps playing in background tabs).
  const audioRef = useRef<HTMLAudioElement | null>(null);
  if (!audioRef.current && typeof Audio !== 'undefined') {
    audioRef.current = new Audio();
    audioRef.current.preload = 'auto';
  }

  // Live mirror of state for event handlers (avoids stale closures).
  const live = useRef({
    currentSurah, currentAyahIndex, repeatMode, repeatCount, currentRepeat,
    rangeStart, rangeEnd, playMode, selectedReciter,
  });
  live.current = {
    currentSurah, currentAyahIndex, repeatMode, repeatCount, currentRepeat,
    rangeStart, rangeEnd, playMode, selectedReciter,
  };
  const playTokenRef = useRef(0);
  const retryRef = useRef(0);

  const preload = useCallback((surah: SurahInfo, fromIndex: number, reciter: Reciter) => {
    for (let i = fromIndex; i < Math.min(fromIndex + 2, surah.ayahs.length); i++) {
      const a = new Audio();
      a.preload = 'auto';
      a.src = getAyahAudioUrl(reciter, surah.ayahs[i].number);
    }
  }, []);

  /** Core: play the ayah at `index` of `surah`. Everything goes through here. */
  const startAyah = useCallback(async (surah: SurahInfo, index: number, reciter?: Reciter) => {
    const audio = audioRef.current;
    const ayah = surah.ayahs[index];
    if (!audio || !ayah) return;
    const r = reciter ?? live.current.selectedReciter;
    const token = ++playTokenRef.current;
    live.current.currentSurah = surah;
    live.current.currentAyahIndex = index;
    setCurrentSurah(surah);
    setCurrentAyahIndex(index);
    setIsVisible(true);
    setError(null);
    setIsLoading(true);
    setProgress(0);
    const downloaded = await getDownloadBlob(`${r.id}:${ayah.number}`).catch(() => undefined);
    if (token !== playTokenRef.current) return;
    if (offlineUrl.current) URL.revokeObjectURL(offlineUrl.current);
    offlineUrl.current = downloaded ? URL.createObjectURL(downloaded) : null;
    audio.src = offlineUrl.current || getAyahAudioUrl(r, ayah.number);
    try {
      await audio.play();
      if (token !== playTokenRef.current) return;
      retryRef.current = 0;
      setIsPlaying(true);
      preload(surah, index + 1, r);
    } catch (e) {
      if (token !== playTokenRef.current) return;
      if ((e as DOMException)?.name === 'AbortError') return;
      console.error('Audio play failed', e);
      setIsPlaying(false);
      setIsLoading(false);
    }
  }, [preload]);

  const loadSurah = useCallback(async (n: number): Promise<SurahInfo | null> => {
    const meta = surahs.find((s) => s.number === n);
    if (!meta) return null;
    const raw = await getAyahsBySurahAsync(n);
    return {
      number: meta.number,
      name: meta.name,
      ayahs: raw.map((a) => ({ number: a.id, numberInSurah: a.ayat_number_in_sura, text: a.text_uthmani })),
    };
  }, []);

  const handleEnded = useCallback(async () => {
    const s = live.current;
    if (!s.currentSurah) return;
    const decision = decideAfterAyah({
      surahNumber: s.currentSurah.number,
      ayahCount: s.currentSurah.ayahs.length,
      index: s.currentAyahIndex,
      globalAyah: s.currentSurah.ayahs[s.currentAyahIndex].number,
      playMode: s.playMode,
      repeatMode: s.repeatMode,
      repeatCount: s.repeatCount,
      currentRepeat: s.currentRepeat,
      rangeStart: s.rangeStart,
      rangeEnd: s.rangeEnd,
    });
    setCurrentRepeat(decision.nextRepeat);
    live.current.currentRepeat = decision.nextRepeat;

    if (decision.action === 'play') {
      startAyah(s.currentSurah, decision.index);
    } else if (decision.action === 'nextSurah') {
      setIsLoading(true);
      const next = await loadSurah(decision.surah);
      if (next) startAyah(next, 0);
      else { setIsPlaying(false); setIsLoading(false); }
    } else {
      // Stop and stay on the last played ayah (no jumping back to the start).
      setIsPlaying(false);
      setIsLoading(false);
      setProgress(0);
      toast.success(decision.message);
    }
  }, [startAyah, loadSurah]);

  // Attach audio listeners once; handlers read live refs.
  const endedRef = useRef(handleEnded);
  endedRef.current = handleEnded;
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => { setProgress(audio.currentTime); setDuration(audio.duration || 0); };
    const onEnded = () => endedRef.current();
    const onWaiting = () => setIsLoading(true);
    const onPlaying = () => { setIsLoading(false); setIsPlaying(true); };
    const onPause = () => { if (!audio.ended) setIsPlaying(false); };
    const onError = () => {
      if (!audio.src || audio.src === window.location.href) return;
      const s = live.current;
      if (retryRef.current < 2 && s.currentSurah) {
        retryRef.current += 1;
        setTimeout(() => s.currentSurah && startAyah(s.currentSurah, s.currentAyahIndex), 800);
        return;
      }
      retryRef.current = 0;
      setIsLoading(false);
      setIsPlaying(false);
      setError('تعذّر تشغيل الآية. تحقق من اتصال الإنترنت ثم اضغط تشغيل.');
      toast.error('تعذّر تشغيل الآية. تحقق من اتصال الإنترنت.');
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onTime);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onTime);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
  }, [startAyah]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = isMuted ? 0 : volume / 100;
  }, [volume, isMuted]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const apply = () => { a.defaultPlaybackRate = playbackRate; a.playbackRate = playbackRate; };
    apply();
    a.addEventListener('loadedmetadata', apply);
    a.addEventListener('play', apply);
    return () => { a.removeEventListener('loadedmetadata', apply); a.removeEventListener('play', apply); };
  }, [playbackRate]);
  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
    localStorage.setItem('quranPlaybackRate', String(rate));
    savePreferences(previous => ({ ...previous, playbackRate: rate }));
  }, [savePreferences]);

  const resetForNewSession = (surah: SurahInfo, index: number) => {
    setCurrentRepeat(0);
    live.current.currentRepeat = 0;
    if (live.current.repeatMode === 'range') {
      const n = surah.ayahs[index]?.numberInSurah ?? 1;
      setRangeStart(n); setRangeEnd(Math.min(n + 2, surah.ayahs.length));
      live.current.rangeStart = n; live.current.rangeEnd = Math.min(n + 2, surah.ayahs.length);
    }
  };

  const playSurah = useCallback((surah: SurahInfo, startIndex = 0) => {
    resetForNewSession(surah, startIndex);
    startAyah(surah, startIndex);
  }, [startAyah]);

  const playAyah = useCallback((surah: SurahInfo, ayahIndex: number) => {
    resetForNewSession(surah, ayahIndex);
    startAyah(surah, ayahIndex);
  }, [startAyah]);

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    const s = live.current;
    if (!audio || !s.currentSurah) return;
    if (!audio.paused) { audio.pause(); setIsPlaying(false); return; }
    if (error || !audio.src || audio.src === window.location.href || audio.ended || audio.currentTime === 0) {
      startAyah(s.currentSurah, s.currentAyahIndex);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(console.error);
    }
  }, [startAyah, error]);

  const stop = useCallback(() => {
    playTokenRef.current++;
    const audio = audioRef.current;
    if (audio) { audio.pause(); audio.currentTime = 0; }
    setIsPlaying(false); setIsLoading(false); setProgress(0);
  }, []);

  const next = useCallback(() => {
    const s = live.current;
    if (!s.currentSurah) return;
    setCurrentRepeat(0);
    if (s.currentAyahIndex < s.currentSurah.ayahs.length - 1) startAyah(s.currentSurah, s.currentAyahIndex + 1);
  }, [startAyah]);

  const previous = useCallback(() => {
    const s = live.current;
    if (!s.currentSurah) return;
    setCurrentRepeat(0);
    if (s.currentAyahIndex > 0) startAyah(s.currentSurah, s.currentAyahIndex - 1);
  }, [startAyah]);

  const seek = useCallback((value: number) => {
    if (audioRef.current) { audioRef.current.currentTime = value; setProgress(value); }
  }, []);

  const setVolume = useCallback((value: number) => { setVolumeState(value); setIsMuted(false); savePreferences(previous => ({ ...previous, volume: value })); }, [savePreferences]);
  const toggleMute = useCallback(() => setIsMuted((p) => !p), []);

  const setLinkReciter = useCallback((reciter: Reciter) => { setSelectedReciter(reciter); live.current.selectedReciter = reciter; }, []);

  const setReciter = useCallback((reciter: Reciter) => {
    try { localStorage.setItem(RECITER_KEY, reciter.id); } catch { /* ignore */ }
    setSelectedReciter(reciter);
    savePreferences(previous => ({ ...previous, reciterId: reciter.id }));
    live.current.selectedReciter = reciter;
    const audio = audioRef.current;
    const s = live.current;
    // If something is playing, continue the same ayah with the new reciter.
    if (audio && !audio.paused && s.currentSurah) startAyah(s.currentSurah, s.currentAyahIndex, reciter);
  }, [startAyah, savePreferences]);

  const setPlayMode = useCallback((mode: PlayMode) => {
    try { localStorage.setItem(PLAYMODE_KEY, mode); } catch { /* ignore */ }
    setPlayModeState(mode);
    savePreferences(previous => ({ ...previous, playMode: mode }));
    // Range repeat has its own end; picking a play mode switches range off.
    if (live.current.repeatMode === 'range') setRepeatModeState('none');
  }, [savePreferences]);

  const setRepeatMode = useCallback((mode: RepeatMode) => {
    setRepeatModeState(mode);
    setCurrentRepeat(0);
  }, []);

  const cycleRepeatMode = useCallback(() => {
    const s = live.current;
    setCurrentRepeat(0);
    if (s.repeatMode === 'none') setRepeatModeState('single');
    else if (s.repeatMode === 'single') {
      setRepeatModeState('range');
      if (s.currentSurah) {
        const n = s.currentSurah.ayahs[s.currentAyahIndex]?.numberInSurah || 1;
        setRangeStart(n);
        setRangeEnd(Math.min(n + 2, s.currentSurah.ayahs.length));
      }
    } else setRepeatModeState('none');
  }, []);

  const downloadAyah = useCallback((ayahNumber: number, surahName: string, _ayahNumberInSurah: number) => {
    startAyahDownload(live.current.selectedReciter, ayahNumber, surahName);
    toast.success('بدأ تنزيل الآية', {
      action: { label: 'عرض التنزيلات', onClick: () => { window.location.assign('/downloads'); } },
    });
  }, []);

  const close = useCallback(() => {
    stop();
    setIsVisible(false); setCurrentSurah(null); setCurrentAyahIndex(0); setIsExpanded(false);
  }, [stop]);

  // Lock-screen / notification controls so playback keeps going outside the app.
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentSurah) return;
    const ayah = currentSurah.ayahs[currentAyahIndex];
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `سورة ${currentSurah.name} · آية ${arabicDigits(ayah?.numberInSurah ?? '')}`,
        artist: selectedReciter.nameArabic,
        album: 'نور الفرقان',
        artwork: [{ src: '/icons/app-192.png', sizes: '64x64' }],
      });
      navigator.mediaSession.setActionHandler('play', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('pause', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('nexttrack', () => next());
      navigator.mediaSession.setActionHandler('previoustrack', () => previous());
    } catch { /* unsupported */ }
  }, [currentSurah, currentAyahIndex, selectedReciter, togglePlayPause, next, previous]);

  const value: GlobalAudioContextType = {
    isPlaying, isLoading, currentSurah, currentAyahIndex, progress, duration, volume, isMuted, playbackRate, setPlaybackRate,
    selectedReciter, isExpanded, isVisible, repeatMode, repeatCount, currentRepeat, rangeStart,
    rangeEnd, playMode, error, playSurah, playAyah, togglePlayPause, stop, next, previous, seek,
    setVolume, toggleMute, setReciter, setLinkReciter, setExpanded: setIsExpanded, close, setRepeatMode,
    setRepeatCount, setRangeStart, setRangeEnd, setPlayMode, cycleRepeatMode, downloadAyah,
  };

  return <GlobalAudioContext.Provider value={value}>{children}</GlobalAudioContext.Provider>;
};
