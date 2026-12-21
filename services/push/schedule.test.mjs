import { test } from 'node:test';
import assert from 'node:assert/strict';
import { locationContext, planReminders } from './schedule.mjs';
test('actual Abu Hammad coordinates select Cairo and Egyptian authority', () => {
  assert.deepEqual(locationContext({ latitude: 30.53766, longitude: 31.67875, country_code: 'EG', timezone: 'America/New_York' }), { latitude: 30.53766, longitude: 31.67875, timeZone: 'Africa/Cairo', method: 5, school: 0 });
  assert.equal(locationContext({ latitude: null, longitude: null }), null);
});
test('disabled notifications schedule nothing', () => { assert.deepEqual(planReminders({ notifications_enabled: false }, new Date()), { events: [], nextPlan: null }); });
test('plans once per local day, preserving custom reminder time', () => {
 const p = planReminders({ notifications_enabled: true, timezone: 'Africa/Cairo', daily_wird_enabled: true, daily_wird_time: '06:00' }, new Date('2026-12-21T00:00:00Z'));
 assert.equal(p.events[0]?.instant, Date.parse('2026-12-21T04:00:00Z')); assert.equal(p.nextPlan, Date.parse('2026-12-21T22:11:00Z'));
});
