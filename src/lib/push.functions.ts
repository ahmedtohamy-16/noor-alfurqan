import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { safePushEndpoint } from './pushRules';
const endpoint = z.string().max(2000).refine(safePushEndpoint, 'عنوان الإشعارات غير صالح');
export const getPushConfig = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async () => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const r = await supabaseAdmin.rpc('web_push_config');
  if (r.error) throw new Error('تعذّر التحقق من خدمة الإشعارات');
  return r.data as { ready: boolean; publicKey?: string };
});
export const savePushSubscription = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ endpoint, p256dh: z.string().regex(/^[A-Za-z0-9_-]{87}=?$/), auth: z.string().regex(/^[A-Za-z0-9_-]{22}={0,2}$/), agent: z.string().max(400) }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const r = await supabaseAdmin.rpc('register_web_push_for', { uid: context.userId, ep: data.endpoint, public_key: data.p256dh, auth_key: data.auth, agent: data.agent });
    if (r.error) throw new Error('تعذّر تسجيل هذا الجهاز؛ ألغ اشتراك الحساب السابق إن وجد');
    return true;
  });
export const removePushSubscription = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(endpoint)
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const r = await supabaseAdmin.rpc('remove_web_push_for', { uid: context.userId, ep: data });
    if (r.error) throw new Error('تعذّر إيقاف إشعارات الجهاز');
    return true;
  });
export const queuePushTest = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(endpoint)
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const r = await supabaseAdmin.rpc('test_web_push_for', { uid: context.userId, ep: data });
    if (r.error) throw new Error('تعذّر إرسال الاختبار؛ تأكد من تسجيل الجهاز');
    return true;
  });
