import { describe, expect, it } from 'vitest';
import { banUntil, blockedNow, canManageUsers, canUseSupport, safeInternalLink } from './adminRules';
const now = Date.parse('2026-12-11T00:00:00Z');
describe('ban rules', () => {
  it('a lifetime ban has no end date', () => expect(banUntil('permanent', '', now)).toBeNull());
  it('timed bans end after the chosen period', () => {
    expect(banUntil('24h', '', now)).toBe('2026-12-12T00:00:00.000Z');
    expect(banUntil('3d', '', now)).toBe('2026-12-14T00:00:00.000Z');
    expect(banUntil('7d', '', now)).toBe('2026-12-18T00:00:00.000Z');
    expect(banUntil('30d', '', now)).toBe('2027-01-10T00:00:00.000Z');
  });
  it('a custom end date must be in the future', () => {
    expect(() => banUntil('custom', '2026-12-10T00:00:00Z', now)).toThrow();
    expect(banUntil('custom', '2026-12-20T00:00:00Z', now)).toBe('2026-12-20T00:00:00.000Z');
  });
  it('a timed ban lifts itself once it expires; a lifetime ban never does', () => {
    expect(blockedNow(true, '2026-12-12T00:00:00Z', now)).toBe(true);
    expect(blockedNow(true, '2026-12-10T00:00:00Z', now)).toBe(false);
    expect(blockedNow(true, null, now)).toBe(true);
    expect(blockedNow(false, null, now)).toBe(false);
  });
});
describe('staff permissions', () => {
  it('support agents answer tickets but cannot manage users', () => {
    expect(canUseSupport(['support_agent'])).toBe(true);
    expect(canManageUsers(['support_agent'])).toBe(false);
  });
  it('moderators and ordinary users get neither', () => {
    expect(canUseSupport(['moderator'])).toBe(false);
    expect(canUseSupport(['user'])).toBe(false);
    expect(canManageUsers(['moderator'])).toBe(false);
  });
  it('admins get both', () => { expect(canUseSupport(['admin'])).toBe(true); expect(canManageUsers(['admin'])).toBe(true); });
});
describe('message links', () => {
  it('only in-app, non-admin links are accepted', () => {
    expect(safeInternalLink('/surah/18')).toBe(true);
    expect(safeInternalLink('')).toBe(true);
    expect(safeInternalLink('https://example.com')).toBe(false);
    expect(safeInternalLink('//example.com')).toBe(false);
    expect(safeInternalLink('/admin')).toBe(false);
  });
});
