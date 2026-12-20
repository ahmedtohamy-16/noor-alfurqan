import { useEffect } from "react";
import { useUserSettings } from "@/hooks/useUserSettings";
import { PUSH_SCOPE } from "@/lib/messagingWorker";
import { localDateKey, shouldFireWirdReminder } from "@/lib/wirdReminderRules";

const KEY = "wirdReminderLastFired";

/** Shows the daily wird notification while the app is open. */
const WirdReminderScheduler = () => {
  const { settings } = useUserSettings();
  useEffect(() => {
    if (!settings.daily_wird_enabled || typeof window === "undefined" || !("Notification" in window)) return;
    const check = async () => {
      const push = await navigator.serviceWorker?.getRegistration(PUSH_SCOPE);
      // A subscribed device receives the account's scheduled reminder from Node.js, not twice.
      if (settings.notifications_enabled && await push?.pushManager.getSubscription()) return;
      const now = new Date();
      if (!shouldFireWirdReminder({
        enabled: settings.daily_wird_enabled,
        permission: Notification.permission,
        time: settings.daily_wird_time || "06:00",
        now,
        lastFiredDate: localStorage.getItem(KEY),
      })) return;
      localStorage.setItem(KEY, localDateKey(now));
      const title = "تذكير الورد اليومي";
      const options = { body: "حان وقت وردك من القرآن الكريم", icon: "/icons/app-192.png", tag: "daily-wird", data: { url: "/quran" } };
      try {
        const reg = push || await navigator.serviceWorker?.getRegistration();
        if (reg) await reg.showNotification(title, options);
        else new Notification(title, options);
      } catch {
        try { new Notification(title, options); } catch { /* unsupported */ }
      }
    };
    void check();
    const id = window.setInterval(check, 30_000);
    return () => window.clearInterval(id);
  }, [settings.daily_wird_enabled, settings.daily_wird_time, settings.notifications_enabled]);
  return null;
};
export default WirdReminderScheduler;
