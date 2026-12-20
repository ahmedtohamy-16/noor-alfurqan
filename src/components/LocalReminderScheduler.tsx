import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUserSettings } from '@/hooks/useUserSettings';
import { usePrayerSchedule } from '@/hooks/usePrayerSchedule';
import { dueLocalReminders } from '@/lib/localNotificationRules';
import { PUSH_SCOPE, registerMessagingWorker, retireLegacyMessagingWorker } from '@/lib/messagingWorker';
export default function LocalReminderScheduler() {
  const { user } = useAuth(), { settings } = useUserSettings();
  const { days, context, hasLocation } = usePrayerSchedule();
  useEffect(() => {
    if ('serviceWorker' in navigator) void retireLegacyMessagingWorker().catch(() => {});
  }, []);
  useEffect(() => {
    if (!user || !settings.notifications_enabled || !('Notification' in window) || Notification.permission !== 'granted') return;
    let cancelled = false, checking = false;
    const check = async () => {
      if (checking || cancelled) return;
      checking = true;
      try {
        const reg = await navigator.serviceWorker.getRegistration(PUSH_SCOPE);
        if (await reg?.pushManager.getSubscription()) return; // Avoid duplicating a Node.js reminder.
        const now = Date.now(), cacheKey = `noor:local-reminders:${user.uid}`;
        let fired: Record<string, number> = {};
        try { fired = JSON.parse(localStorage.getItem(cacheKey) || '{}'); } catch { /* damaged cache */ }
        for (const reminder of dueLocalReminders(settings, now, context.timeZone, days, hasLocation)) {
          if (fired[reminder.key] || cancelled) continue;
          const worker = reg || await registerMessagingWorker();
          await worker.showNotification(reminder.title, { body: reminder.body, icon: '/icons/app-192.png', dir: 'rtl', lang: 'ar', tag: reminder.key, data: { url: reminder.url } });
          fired[reminder.key] = now;
        }
        fired = Object.fromEntries(Object.entries(fired).filter(([, instant]) => now - instant < 172800000));
        localStorage.setItem(cacheKey, JSON.stringify(fired));
      } catch { /* browser restrictions never trigger false success */ }
      finally { checking = false; }
    };
    void check(); const timer = setInterval(() => void check(), 15000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [user?.uid, settings, days, context.timeZone, hasLocation]);
  return null;
}
