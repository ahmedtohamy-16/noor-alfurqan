import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerMessagingWorker, retireLegacyMessagingWorker, unsubscribeDevicePush } from './messagingWorker';
afterEach(() => vi.unstubAllGlobals());
describe('push and offline separation', () => {
  it('uses only the dedicated push scope', async () => {
    const register = vi.fn().mockResolvedValue({});
    vi.stubGlobal('navigator', { serviceWorker: { register } });
    await registerMessagingWorker();
    expect(register).toHaveBeenCalledWith('/noor-push-sw.js', { scope: '/noor-web-push/' });
  });
  it('retires Firebase without removing offline downloads', async () => {
    const legacy = vi.fn(), offline = vi.fn();
    vi.stubGlobal('navigator', { serviceWorker: { getRegistrations: async () => [
      { active: { scriptURL: 'https://nooralfurqan.app/firebase-messaging-sw.js' }, unregister: legacy },
      { active: { scriptURL: 'https://nooralfurqan.app/sw.js' }, unregister: offline },
    ] } });
    await retireLegacyMessagingWorker(); expect(legacy).toHaveBeenCalledOnce(); expect(offline).not.toHaveBeenCalled();
  });
  it('removes the device subscription before sign-out', async () => {
    const unsubscribe = vi.fn().mockResolvedValue(true);
    vi.stubGlobal('navigator', { serviceWorker: { getRegistration: async () => ({ pushManager: { getSubscription: async () => ({ unsubscribe }) } }) } });
    await unsubscribeDevicePush(); expect(unsubscribe).toHaveBeenCalledOnce();
  });
});
