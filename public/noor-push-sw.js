/* Dedicated Web Push only. No SDK, cache, audio or offline-app ownership. */
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
const safePath = value => typeof value === 'string' && /^\/(?!\/)[a-zA-Z0-9_/?=&%.-]*$/.test(value) && !value.includes('\\') ? value : '/notifications';
self.addEventListener('push', event => {
  event.waitUntil((async () => {
    let message = {};
    try { message = event.data?.json() || {}; } catch { /* still show the required visible notification */ }
    await self.registration.showNotification(String(message.title || 'نور الفرقان').slice(0, 200), {
      body: String(message.body || 'لديك إشعار جديد').slice(0, 1000), icon: '/icons/app-192.png', badge: '/icons/app-192.png',
      dir: 'rtl', lang: 'ar', tag: String(message.tag || 'noor').slice(0, 100),
      data: { url: safePath(message.url), notification_type: message.notification_type || 'general' },
    });
  })());
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL(safePath(event.notification.data?.url), self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) if (new URL(client.url).origin === self.location.origin && 'focus' in client) {
      await client.navigate(url); await client.focus(); return;
    }
    await self.clients.openWindow(url);
  })());
});
