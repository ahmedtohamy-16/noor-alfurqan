import { describe, expect, it } from 'vitest';
import { dueLocalReminders } from './localNotificationRules';
import { defaultSettings } from '@/hooks/useUserSettings';
describe('local reminders', () => {
  const settings = { ...defaultSettings, notifications_enabled: true, daily_wird_enabled: true, daily_wird_time: '06:00', azkar_morning_enabled: false, azkar_evening_enabled: false };
  it('uses Cairo time rather than device time', () => {
    const due = dueLocalReminders(settings, Date.parse('2026-12-21T04:00:20Z'), 'Africa/Cairo', [], false);
    expect(due.map(r => r.title)).toEqual(['الورد اليومي']);
    expect(dueLocalReminders(settings, Date.parse('2026-12-21T06:00:20Z'), 'Africa/Cairo', [], false)).toEqual([]);
  });
  it('does not invent prayer times without a real location', () => {
    expect(dueLocalReminders({ ...settings, daily_wird_enabled: false }, Date.parse('2026-12-21T04:00:20Z'), 'Africa/Cairo', [], false)).toEqual([]);
  });
  it('disabling notifications prevents reminders', () => {
    expect(dueLocalReminders({ ...settings, notifications_enabled: false }, Date.parse('2026-12-21T04:00:20Z'), 'Africa/Cairo', [], false)).toEqual([]);
  });
});
