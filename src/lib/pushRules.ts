/** Only browser-owned HTTPS push endpoints; reject credentials, ports and redirects. */
export function safePushEndpoint(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password && !u.port && !u.hash && value.length <= 2000 &&
      (['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'web.push.apple.com'].includes(u.hostname) || /^[a-z0-9-]+\.notify\.windows\.com$/.test(u.hostname));
  } catch { return false; }
}
export function safePushPath(value: unknown): string {
  return typeof value === 'string' && /^\/(?!\/)[a-zA-Z0-9_/?=&%.-]*$/.test(value) && !value.includes('\\') ? value : '/notifications';
}
export function pushRetryDelay(attempt: number): number { return Math.min(3600, 30 * 2 ** Math.max(0, attempt)); }
export function pushStatusAction(status: number): 'remove' | 'retry' | 'fail' {
  return status === 404 || status === 410 ? 'remove' : status === 429 || status >= 500 ? 'retry' : 'fail';
}
export function pushKeyBytes(key: string): Uint8Array<ArrayBuffer> {
  const raw = atob(key.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
