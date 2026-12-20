import { useState, useEffect, useCallback } from "react";
import { useUserSettings } from "./useUserSettings";
import { useWebPushNotifications } from "./useWebPushNotifications";

/**
 * Main notifications hook - facade for all notification functionality
 */
export const useNotifications = () => {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const { settings } = useUserSettings();
  const push = useWebPushNotifications();

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    const success = await push.enableNotifications();
    if (success) setPermission("granted");
    return success;
  }, [push]);

  const disableNotifications = useCallback(async () => {
    await push.disableNotifications();
  }, [push]);

  const sendNotification = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (permission !== "granted" || !settings.notifications_enabled) return null;
      return push.sendLocalNotification(title, options?.body || "", options);
    },
    [permission, settings.notifications_enabled, push]
  );

  const schedulePrayerReminder = useCallback((_prayerName: string, _prayerTime: string) => {}, []);
  const scheduleWirdReminder = useCallback((_wirdTime: string) => {}, []);

  return {
    permission,
    isEnabled: push.isEnabled,
    isSupported: push.isSupported,
    isLoading: push.isLoading,
    requestPermission,
    disableNotifications,
    sendNotification,
    schedulePrayerReminder,
    scheduleWirdReminder,
    testPushNotification: push.testNotification,
  };
};
