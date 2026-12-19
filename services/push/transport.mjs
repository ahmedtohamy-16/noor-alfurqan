import webpush from 'web-push';
import { safePushEndpoint, safePushPath, pushStatusAction } from '../../src/lib/pushRules.ts';
export async function sendDevice(subscription, payload, keys, sender = webpush.sendNotification.bind(webpush)) {
  if (!safePushEndpoint(subscription.endpoint)) return { action: 'remove' };
  const content = { title: String(payload.title || 'نور الفرقان').slice(0, 200), body: String(payload.body || '').slice(0, 1000), url: safePushPath(payload.url), tag: String(payload.tag || 'noor').slice(0, 100), notification_type: payload.notification_type || 'general' };
  try {
    await sender({ endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } }, JSON.stringify(content), {
      TTL: payload.notification_type === 'prayer' || payload.notification_type === 'azkar' ? 300 : 86400,
      timeout: 15000, urgency: 'normal', vapidDetails: { subject: keys.subject, publicKey: keys.publicKey, privateKey: keys.privateKey },
    });
    return { action: 'sent' };
  } catch (e) {
    // Never log endpoints, credentials or a provider response that might contain them.
    return { action: typeof e?.statusCode === 'number' ? pushStatusAction(e.statusCode) : 'retry', status: e?.statusCode ?? 0 };
  }
}
