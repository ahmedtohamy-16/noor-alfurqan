import tzLookup from 'tz-lookup';
import { localDateAt, nextDate, zonedInstant, prayerDayUrl, normalizePrayerDay } from '../../supabase/functions/_shared/prayerTimeRules.ts';
import { recommendedPrayerMethod } from '../../src/lib/prayerMethods.ts';

export function locationContext(settings) {
  const { latitude: lat, longitude: lng } = settings;
  if (typeof lat !== 'number' || typeof lng !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { latitude: lat, longitude: lng, timeZone: tzLookup(lat, lng), method: settings.prayer_method || recommendedPrayerMethod(settings.country_code), school: settings.prayer_madhab === 1 ? 1 : 0 };
}
export function settingsZone(settings) {
  const context = locationContext(settings);
  if (context) return context.timeZone;
  if (typeof settings.timezone !== 'string' || !settings.timezone) return null;
  try { new Intl.DateTimeFormat('en', { timeZone: settings.timezone }).format(); return settings.timezone; } catch { return null; }
}

export function planReminders(settings, now, prayerDays = []) {
  if (!settings.notifications_enabled) return { events: [], nextPlan: null };
  const zone = settingsZone(settings);
  if (!zone) return { events: [], nextPlan: null };
  const date = localDateAt(now, zone);
  // A local-day horizon handles DST; include tomorrow's early prayer reminders.
  const nextPlan = zonedInstant(nextDate(date), '00:11', zone);
  const events = [];
  const add = (instant, tag, title, body, url, type) => {
    if (instant > now.getTime() && instant <= nextPlan) events.push({ instant, tag, title, body, url, notification_type: type });
  };
  const fixed = [
    ['daily_wird', 'تذكير الورد اليومي', 'حان وقت وردك من القرآن الكريم', '/quran', 'wird'],
    ['azkar_morning', 'أذكار الصباح', 'حان وقت أذكار الصباح', '/azkar', 'azkar'],
    ['azkar_evening', 'أذكار المساء', 'حان وقت أذكار المساء', '/azkar', 'azkar'],
    ['azkar_sleep', 'أذكار النوم', 'حان وقت أذكار النوم', '/azkar', 'azkar'],
    ['azkar_wakeup', 'أذكار الاستيقاظ', 'حان وقت أذكار الاستيقاظ', '/azkar', 'azkar'],
  ];
  for (const day of [date, nextDate(date)]) for (const [key, title, body, url, type] of fixed) {
    const time = settings[`${key}_time`];
    if (settings[`${key}_enabled`] && typeof time === 'string' && /^([01]\d|2[0-3]):[0-5]\d/.test(time)) add(zonedInstant(day, time.slice(0, 5), zone), key, title, body, url, type);
  }
  for (const day of prayerDays) for (const p of day.events) {
    const key = p.key.toLowerCase();
    if (settings[`prayer_${key}_enabled`] !== false) {
      const minutes = Number.isFinite(settings.prayer_reminder_minutes) ? Math.max(0, Math.min(60, settings.prayer_reminder_minutes)) : 0;
      const label = minutes ? `باقي ${String(minutes).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)])} دقيقة على صلاة ${p.name}` : `حان وقت صلاة ${p.name}`;
      add(p.instant - minutes * 60000, `prayer-${key}`, `صلاة ${p.name}`, label, '/prayer-times', 'prayer');
    }
    if (settings.azkar_prayer_enabled) {
      const delay = Number.isFinite(settings.azkar_prayer_delay_minutes) ? Math.max(0, Math.min(60, settings.azkar_prayer_delay_minutes)) : 10;
      add(p.instant + delay * 60000, `prayer-azkar-${key}`, `أذكار بعد صلاة ${p.name}`, 'حان وقت أذكار ما بعد الصلاة', '/azkar', 'azkar');
    }
  }
  return { events, nextPlan };
}
export async function prayerDaysFor(settings, now, db, fetcher = fetch) {
  const context = locationContext(settings);
  if (!context) return [];
  const date = localDateAt(now, context.timeZone);
  const days = [];
  for (const day of [date, nextDate(date)]) {
    const url = prayerDayUrl(context, day);
    const cached = await db.query('select payload from public.push_prayer_cache where cache_key=$1', [url]);
    if (cached.rows[0]) { days.push(cached.rows[0].payload); continue; }
    const response = await fetcher(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('Prayer source unavailable');
    const body = await response.json();
    if (body.code !== 200 || !body.data?.timings) throw new Error('Invalid prayer day');
    const normalized = normalizePrayerDay(context, day, body.data);
    // The actual location zone is authoritative, never the server's timezone.
    if (normalized.timeZone !== context.timeZone) throw new Error('Prayer timezone mismatch');
    await db.query('insert into public.push_prayer_cache(cache_key,payload) values($1,$2) on conflict(cache_key) do nothing', [url, normalized]);
    days.push(normalized);
  }
  return days;
}
