import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DEFAULT_OFFERING, offeringSchema } from '@/lib/offeringRules';
export function useOfferingSettings(){
 const query=useQuery({queryKey:['offering-settings'],queryFn:async()=>{
  const {data,error}=await supabase.from('offering_settings').select('pro_visible,monthly_price,yearly_price,discount_percent,home_sections,pro_features').eq('id',true).single();
  if(error)throw new Error('تعذّر تحميل إعدادات العرض');
  return offeringSchema.parse(data);
 },staleTime:60000});
 return {...query,settings:query.data??DEFAULT_OFFERING};
}
