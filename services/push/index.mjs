import pg from 'pg';
import { createServer } from 'node:http';
import { planReminders, prayerDaysFor } from './schedule.mjs';
import { sendDevice } from './transport.mjs';
import { pushRetryDelay } from '../../src/lib/pushRules.ts';

const required = name => { const value = process.env[name]; if (!value) throw new Error(`Missing ${name}`); return value; };
const url = new URL(required('DATABASE_URL'));
// Session/direct connections are required for LISTEN; never use a transaction pooler.
for (const name of ['sslmode', 'sslcert', 'sslkey', 'sslrootcert']) url.searchParams.delete(name);
const db = new pg.Client({ connectionString: url.toString(), ssl: { rejectUnauthorized: true }, statement_timeout: 30000, application_name: 'noor-push' });
const keys = { publicKey: required('VAPID_PUBLIC_KEY'), privateKey: required('VAPID_PRIVATE_KEY'), subject: 'https://nooralfurqan.app' };
let ready = false, stopped = false, busy = false, rerun = false, timer;
let heartbeat = 0;
const health = createServer((req, res) => {
  if (req.url !== '/health') { res.writeHead(404); res.end(); return; }
  res.writeHead(ready ? 200 : 503, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify({ ready }));
});
health.listen(Number(process.env['PORT'] || 3000), '0.0.0.0');

async function heartbeatAndCleanup() {
  await db.query(`insert into public.push_runtime(id,public_key) values(true,$1) on conflict(id) do update set public_key=excluded.public_key,heartbeat_at=now()`, [keys.publicKey]);
  await db.query("delete from public.push_prayer_cache where created_at < now()-interval '3 days'");
  await db.query("delete from public.push_deliveries where created_at < now()-interval '30 days'");
  heartbeat = Date.now();
}
async function plan(job) {
  const r = await db.query(`select s.payload->'value' settings, s.deleted, s.updated_at,
    public.account_blocked(s.user_id) blocked, exists(select 1 from public.push_subscriptions p where p.user_id=s.user_id) devices
    from public.user_state s where s.user_id=$1 and s.namespace='user_settings' order by s.updated_at desc limit 1`, [job.user_id]);
  const row = r.rows[0];
  if (!row || row.deleted || row.blocked || !row.devices || !row.settings?.notifications_enabled) {
    await db.query('delete from public.push_jobs where id=$1', [job.id]); return;
  }
  const now = new Date();
  const days = await prayerDaysFor(row.settings, now, db);
  const { events, nextPlan } = planReminders(row.settings, now, days);
  await db.query('begin');
  try {
    // A settings edit during the external timing fetch invalidates this plan.
    const version = await db.query("select updated_at from public.user_state where user_id=$1 and namespace='user_settings' for update", [job.user_id]);
    if (version.rows[0]?.updated_at?.getTime() !== row.updated_at.getTime()) {
      await db.query('update public.push_jobs set due_at=now(),locked_until=null where id=$1', [job.id]);
      await db.query('commit'); return;
    }
    for (const event of events) {
      const key = `schedule:${job.user_id}:${event.tag}:${event.instant}`;
      await db.query(`insert into public.push_jobs(user_id,kind,job_key,payload,due_at) values($1,'send',$2,$3,$4) on conflict(job_key) do nothing`, [job.user_id, key, { ...event, settingsVersion: row.updated_at.toISOString() }, new Date(event.instant)]);
    }
    if (nextPlan) await db.query('update public.push_jobs set due_at=$2,locked_until=null,attempts=0 where id=$1', [job.id, new Date(nextPlan)]);
    else await db.query('delete from public.push_jobs where id=$1', [job.id]);
    await db.query('commit');
  } catch (e) { await db.query('rollback'); throw e; }
}
async function send(job) {
  const r = await db.query(`select p.*, s.payload->'value' settings, s.updated_at settings_updated,
    public.account_blocked(p.user_id) blocked from public.push_subscriptions p
    left join public.user_state s on s.user_id=p.user_id and s.namespace='user_settings' and not s.deleted
    where p.user_id=$1 and ($2::text is null or p.endpoint=$2)`, [job.user_id, job.payload.endpoint ?? null]);
  const devices = r.rows.filter(d => !d.blocked && d.settings?.notifications_enabled &&
    (!job.payload.settingsVersion || d.settings_updated?.toISOString() === job.payload.settingsVersion));
  let retry = false, accepted = false;
  for (const device of devices) {
    const dedupe = `${job.id}:${device.id}`;
    const existing = await db.query('select 1 from public.push_deliveries where user_id=$1 and dedupe_key=$2', [job.user_id, dedupe]);
    if (existing.rowCount) { accepted = true; continue; }
    const result = await sendDevice(device, job.payload, keys);
    if (result.action === 'sent') {
      accepted = true;
      await db.query('insert into public.push_deliveries(user_id,dedupe_key) values($1,$2) on conflict do nothing', [job.user_id, dedupe]);
      await db.query('update public.push_subscriptions set failures=0,last_success_at=now() where id=$1', [device.id]);
    } else if (result.action === 'remove') await db.query('delete from public.push_subscriptions where id=$1', [device.id]);
    else if (result.action === 'retry') retry = true;
    else await db.query('update public.push_subscriptions set failures=failures+1 where id=$1', [device.id]);
  }
  if (retry && job.attempts < 6) {
    await db.query('update public.push_jobs set locked_until=null,attempts=attempts+1,due_at=now()+($2*interval \'1 second\') where id=$1', [job.id, pushRetryDelay(job.attempts)]); return;
  }
  if (accepted && job.payload.broadcastId) await db.query('update public.broadcast_recipients set pushed_at=now() where broadcast_id=$1 and user_id=$2', [job.payload.broadcastId, job.user_id]);
  if (accepted && job.payload.notification_type) {
    await db.query(`insert into public.user_state(user_id,namespace,record_key,payload) values($1,'notification_history',$2,$3) on conflict do nothing`, [job.user_id, job.id, { user_id: job.user_id, title: job.payload.title, body: job.payload.body, tag: job.payload.tag, notification_type: job.payload.notification_type, created_at: new Date().toISOString(), read: false }]);
  }
  await db.query('delete from public.push_jobs where id=$1', [job.id]);
}
async function drain() {
  if (stopped) return;
  if (busy) { rerun = true; return; }
  busy = true; clearTimeout(timer);
  try {
    if (Date.now() - heartbeat > 3600000) await heartbeatAndCleanup();
    for (let i = 0; i < 50 && !stopped; i++) {
      const r = await db.query(`with next as (select id from public.push_jobs
        where due_at<=now() and (locked_until is null or locked_until<now())
        order by due_at limit 1 for update skip locked)
        update public.push_jobs j set locked_until=now()+interval '2 minutes' from next where j.id=next.id returning j.*`);
      const job = r.rows[0]; if (!job) break;
      if (job.kind === 'send' && job.payload.instant && Date.now() - job.payload.instant > 900000) {
        await db.query('delete from public.push_jobs where id=$1', [job.id]); continue;
      }
      try { if (job.kind === 'plan') await plan(job); else await send(job); }
      catch {
        // Retry plans rather than inventing prayer times during a source outage.
        await db.query('update public.push_jobs set locked_until=null,due_at=now()+($2*interval \'1 second\'),attempts=attempts+1 where id=$1', [job.id, pushRetryDelay(job.attempts)]);
        console.warn('Notification job deferred');
      }
    }
    const next = await db.query('select greatest(due_at,coalesce(locked_until,due_at)) next_at from public.push_jobs order by due_at limit 1');
    const delay = next.rows[0] ? Math.max(100, next.rows[0].next_at.getTime() - Date.now()) : 3600000;
    timer = setTimeout(() => void drain(), Math.min(delay, 3600000));
  } catch { ready = false; console.error('Notification database unavailable'); timer = setTimeout(() => void drain(), 60000); }
  finally { busy = false; if (rerun && !stopped) { rerun = false; clearTimeout(timer); timer = setTimeout(() => void drain(), 100); } }
}
db.on('notification', () => void drain());
db.on('error', () => { ready = false; console.error('Notification database disconnected'); process.exitCode = 1; void shutdown(); });
async function shutdown() { stopped = true; clearTimeout(timer); ready = false; health.close(); await db.end().catch(() => {}); }
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => void shutdown());
try {
  await db.connect(); await db.query('listen push_jobs'); await heartbeatAndCleanup();
  // Reconcile existing subscribers once at process startup, not once per minute.
  await db.query(`insert into public.push_jobs(user_id,kind,job_key) select distinct user_id,'plan','plan:'||user_id from public.push_subscriptions on conflict(job_key) do nothing`);
  ready = true; console.log('Noor notification service ready'); await drain();
} catch { console.error('Cannot start notification service; check private configuration and database TLS'); await shutdown(); process.exitCode = 1; }
