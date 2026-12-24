import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { offeringSchema } from './offeringRules';
export const saveOfferingSettings=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(offeringSchema).handler(async({data,context})=>{
 const allowed=await context.supabase.rpc('console_admin');
 if(allowed.error||!allowed.data)throw new Error('هذه العملية للإدارة فقط');
 const result=await context.supabase.rpc('save_offering_settings',{settings:data});
 if(result.error)throw new Error('تعذّر حفظ إعدادات العرض');
 return true;
});
