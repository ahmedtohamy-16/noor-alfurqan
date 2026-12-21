import { describe, expect, it } from 'vitest';
import { safePushEndpoint, safePushPath, pushStatusAction } from './pushRules';
describe('notification security', () => {
  it('accepts browser endpoints but rejects arbitrary destinations', () => {
    expect(safePushEndpoint('https://fcm.googleapis.com/fcm/send/abc')).toBe(true);
    expect(safePushEndpoint('https://evil.example/send')).toBe(false);
    expect(safePushEndpoint('https://user:pass@fcm.googleapis.com/send')).toBe(false);
  });
  it('opens only local app paths', () => { expect(safePushPath('/surah/2/255')).toBe('/surah/2/255'); expect(safePushPath('//evil.example')).toBe('/notifications'); });
  it('deletes expired devices and retries transient failures', () => { expect(pushStatusAction(410)).toBe('remove'); expect(pushStatusAction(503)).toBe('retry'); expect(pushStatusAction(401)).toBe('fail'); });
});
