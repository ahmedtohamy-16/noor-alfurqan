import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useAuth } from './useAuth';
import { useUserSettings } from './useUserSettings';
import { toast } from 'sonner';
import { getPushConfig, savePushSubscription, removePushSubscription, queuePushTest } from '@/lib/push.functions';
import { PUSH_SCOPE, registerMessagingWorker, retireLegacyMessagingWorker } from '@/lib/messagingWorker';
import { pushKeyBytes } from '@/lib/pushRules';
import { flushUserState } from '@/lib/userStateStore';

async function activeWorker() {
  const reg = await registerMessagingWorker();
  if (reg.active) return reg;
  const worker = reg.installing || reg.waiting;
  if (!worker) throw new Error('تعذّر تشغيل إشعارات الجهاز');
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => { worker.removeEventListener('statechange', check); reject(new Error('تأخر تشغيل إشعارات الجهاز')); }, 15000);
    function check() {
      if (worker?.state === 'activated') { clearTimeout(timeout); worker.removeEventListener('statechange', check); resolve(); }
      else if (worker?.state === 'redundant') { clearTimeout(timeout); worker.removeEventListener('statechange', check); reject(new Error('تعذّر تشغيل إشعارات الجهاز')); }
    }
    worker.addEventListener('statechange', check); check();
  });
  return reg;
}
export function useWebPushNotifications() {
  const { user } = useAuth();
  const { settings, updateSettings } = useUserSettings();
  const getConfig = useServerFn(getPushConfig), save = useServerFn(savePushSubscription), remove = useServerFn(removePushSubscription), test = useServerFn(queuePushTest);
  const config = useQuery({ queryKey: ['pushConfig', user?.uid], queryFn: () => getConfig(), enabled: !!user, staleTime: 60000, retry: false });
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [supported, setSupported] = useState(false), [iframe, setIframe] = useState(false), [subscribed, setSubscribed] = useState(false), [busy, setBusy] = useState(false);
  const configured = !!config.data?.ready && !!config.data.publicKey;
  useEffect(() => {
    const available = 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
    setSupported(available); setIframe(window.self !== window.top);
    if (available) {
      setPermission(Notification.permission);
      void navigator.serviceWorker.getRegistration(PUSH_SCOPE).then(reg => reg?.pushManager.getSubscription()).then(sub => setSubscribed(!!sub)).catch(() => setSubscribed(false));
    }
  }, [user?.uid]);
  const enableNotifications = useCallback(async () => {
    if (!user) { toast.error('سجّل الدخول لتفعيل إشعارات حسابك'); return false; }
    if (iframe) { toast.error('افتح التطبيق في تبويب مستقل لتفعيل الإشعارات'); return false; }
    if (!supported) { toast.error('الإشعارات غير متاحة هنا؛ على iPhone أضف التطبيق للشاشة الرئيسية أولًا'); return false; }
    setBusy(true);
    let subscription: PushSubscription | null = null;
    try {
      const granted = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      setPermission(granted);
      if (granted !== 'granted') { toast.error('اسمح بالإشعارات من إعدادات الموقع في المتصفح'); return false; }
      await retireLegacyMessagingWorker();
      const reg = await activeWorker();
      if (!configured || !config.data?.publicKey) {
        await updateSettings({ notifications_enabled: true });
        await flushUserState(user.uid);
        toast.success('تم تفعيل التنبيهات أثناء فتح التطبيق'); return true;
      }
      subscription = await reg.pushManager.getSubscription();
      if (subscription && subscription.options.applicationServerKey) {
        const expected = pushKeyBytes(config.data.publicKey), current = new Uint8Array(subscription.options.applicationServerKey);
        if (current.length !== expected.length || current.some((b, i) => b !== expected[i])) { await subscription.unsubscribe(); subscription = null; }
      }
      subscription ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pushKeyBytes(config.data.publicKey) });
      const json = subscription.toJSON();
      const p256dh = json.keys?.['p256dh'], auth = json.keys?.['auth'];
      if (!p256dh || !auth) throw new Error('تعذّر قراءة اشتراك الجهاز');
      await save({ data: { endpoint: subscription.endpoint, p256dh, auth, agent: navigator.userAgent.slice(0, 400) } });
      await updateSettings({ notifications_enabled: true });
      await flushUserState(user.uid);
      setSubscribed(true);
      toast.success('تم تفعيل إشعارات هذا الجهاز'); return true;
    } catch (error) {
      // Failed registration is never shown as enabled, nor left usable by another account.
      await subscription?.unsubscribe().catch(() => false);
      setSubscribed(false); toast.error(error instanceof Error ? error.message : 'تعذّر تفعيل الإشعارات'); return false;
    } finally { setBusy(false); }
  }, [user, iframe, supported, configured, config.data, save, updateSettings]);
  const disableNotifications = useCallback(async () => {
    setBusy(true);
    try {
      const reg = await navigator.serviceWorker.getRegistration(PUSH_SCOPE), sub = await reg?.pushManager.getSubscription();
      if (sub && user) await remove({ data: sub.endpoint });
      if (sub) await sub.unsubscribe();
      await updateSettings({ notifications_enabled: false });
      if (user) await flushUserState(user.uid);
      setSubscribed(false); toast.success('تم إيقاف إشعارات الحساب');
    } catch { toast.error('تعذّر إيقاف الإشعارات؛ أعد المحاولة'); }
    finally { setBusy(false); }
  }, [user, remove, updateSettings]);
  const testNotification = useCallback(async () => {
    if (!user) { toast.error('سجّل الدخول لاختبار الإشعارات'); return false; }
    setBusy(true);
    try {
      if (Notification.permission !== 'granted' || !settings.notifications_enabled) throw new Error('فعّل إشعارات الجهاز أولًا');
      const reg = await activeWorker(), sub = await reg.pushManager.getSubscription();
      if (!configured) {
        await reg.showNotification('نور الفرقان', { body: 'إشعار اختبار أثناء فتح التطبيق', icon: '/icons/app-192.png', dir: 'rtl', lang: 'ar', tag: 'local-test', data: { url: '/notifications' } });
        toast.success('ظهر إشعار الاختبار على هذا الجهاز'); return true;
      }
      if (!sub) throw new Error('فعّل إشعارات الجهاز أولًا');
      await test({ data: sub.endpoint });
      toast.success('تم طلب إشعار الاختبار؛ انتظر وصوله إلى جهازك'); return true;
    } catch (error) { toast.error(error instanceof Error ? error.message : 'تعذّر طلب الاختبار'); return false; }
    finally { setBusy(false); }
  }, [user, configured, test, settings.notifications_enabled]);
  const sendLocalNotification = useCallback((title: string, body: string, options?: NotificationOptions): Notification | null => {
    if (!supported || Notification.permission !== 'granted') return null;
    void (async () => {
      try { const reg = await activeWorker(); await reg.showNotification(title, { body, icon: '/icons/app-192.png', badge: '/icons/app-192.png', dir: 'rtl', lang: 'ar', ...options }); } catch { /* browser denied */ }
    })();
    return null;
  }, [supported]);
  return { permission, isSupported: supported, isInIframe: iframe, isLoading: busy || (!!user && config.isPending), isConfigured: configured,
    isEnabled: settings.notifications_enabled && permission === 'granted' && (!configured || subscribed),
    enableNotifications, disableNotifications, testNotification, sendLocalNotification };
}
