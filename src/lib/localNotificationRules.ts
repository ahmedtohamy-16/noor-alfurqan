import { localDateAt, zonedInstant, type PrayerDay } from '../../supabase/functions/_shared/prayerTimeRules';
import type { UserSettings } from '@/hooks/useUserSettings';
export interface LocalReminder { key: string; title: string; body: string; url: string; instant: number; }
export function dueLocalReminders(settings: UserSettings, now: number, zone: string, days: PrayerDay[], hasLocation: boolean): LocalReminder[] {
  if (!settings.notifications_enabled) return [];
  const date = localDateAt(new Date(now), zone), reminders: LocalReminder[] = [];
  const add = (instant: number, tag: string, title: string, body: string, url: string) => {
    if (now >= instant && now - instant < 60000) reminders.push({ key: `${tag}:${instant}`, title, body, url, instant });
  };
  const fixed = [
    [settings.daily_wird_enabled, settings.daily_wird_time, 'wird', 'الورد اليومي', '/quran'],
    [settings.azkar_morning_enabled, settings.azkar_morning_time, 'morning', 'أذكار الصباح', '/azkar'],
    [settings.azkar_evening_enabled, settings.azkar_evening_time, 'evening', 'أذكار المساء', '/azkar'],
    [settings.azkar_sleep_enabled, settings.azkar_sleep_time, 'sleep', 'أذكار النوم', '/azkar'],
    [settings.azkar_wakeup_enabled, settings.azkar_wakeup_time, 'wakeup', 'أذكار الاستيقاظ', '/azkar'],
  ] as const;
  for (const [enabled, time, tag, title, url] of fixed) if (enabled && /^([01]\d|2[0-3]):[0-5]\d/.test(time)) add(zonedInstant(date, time.slice(0, 5), zone), tag, title, `حان وقت ${title}`, url);
  if (hasLocation) for (const day of days) for (const event of day.events) {
    const key = `prayer_${event.key.toLowerCase()}_enabled` as keyof UserSettings;
    if (settings[key]) add(event.instant - settings.prayer_reminder_minutes * 60000, `prayer-${event.key}`, `صلاة ${event.name}`, settings.prayer_reminder_minutes ? `اقترب وقت صلاة ${event.name}` : `حان وقت صلاة ${event.name}`, '/prayer-times');
    if (settings.azkar_prayer_enabled) add(event.instant + settings.azkar_prayer_delay_minutes * 60000, `after-${event.key}`, `أذكار بعد صلاة ${event.name}`, 'حان وقت أذكار ما بعد الصلاة', '/azkar');
  }
  return reminders;
}
