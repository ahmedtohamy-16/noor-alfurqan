import { useState } from 'react';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useOfferingSettings } from '@/hooks/useOfferingSettings';
import { saveOfferingSettings } from '@/lib/offering.functions';
import { discountedPrice,HOME_SECTION_OPTIONS,offeringSchema,type OfferingSettings } from '@/lib/offeringRules';
import { PRO_FEATURES } from '@/data/proFeatures';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { QueryState } from './shared';
export default function OfferingPanel({mode}:{mode:'features'|'pro'}){
 const query=useOfferingSettings();
 return <section className="space-y-5"><h2 className="text-xl font-bold">{mode==='features'?'الميزات المعروضة':'إدارة برو والأسعار'}</h2><QueryState pending={query.isPending} error={query.error} retry={()=>void query.refetch()}>{query.data&&<OfferingEditor key={JSON.stringify(query.data)+mode} initial={query.data} mode={mode}/>}</QueryState></section>;
}
export function OfferingEditor({initial,mode}:{initial:OfferingSettings;mode:'features'|'pro'}){
 const [draft,setDraft]=useState(initial);const qc=useQueryClient();const fn=useServerFn(saveOfferingSettings);
 const save=useMutation({mutationFn:fn,onSuccess:()=>{void qc.invalidateQueries({queryKey:['offering-settings']});void qc.invalidateQueries({queryKey:['console']});toast.success('تم حفظ إعدادات العرض');},onError:()=>toast.error('تعذّر الحفظ، لم تتغير الإعدادات')});
 const toggle=(key:'home_sections'|'pro_features',id:string,on:boolean)=>setDraft(d=>({...d,[key]:on?[...new Set([...d[key],id])]:d[key].filter(v=>v!==id)}));
 const valid=offeringSchema.safeParse(draft).success;
 return <div className="space-y-5 max-w-3xl">
 {mode==='features'?<><p className="text-sm text-muted-foreground">اختر الاختصارات التي تظهر في الرئيسية. إخفاء الاختصار لا يمنع الوصول للصفحة ولا يغيّر مزايا المستخدم.</p><Card className="p-4 grid sm:grid-cols-2 gap-4">{HOME_SECTION_OPTIONS.map(([path,title])=><label key={path} className="flex justify-between items-center gap-3 min-h-11">{title}<Switch aria-label={`إظهار ${title} في الرئيسية`} checked={draft.home_sections.includes(path)} onCheckedChange={v=>toggle('home_sections',path,v)}/></label>)}</Card></>:<>
 <Card className="p-5 space-y-4"><label className="flex justify-between items-center gap-3 font-semibold">إظهار برو للمستخدمين<Switch aria-label="إظهار برو للمستخدمين" checked={draft.pro_visible} onCheckedChange={v=>setDraft(d=>({...d,pro_visible:v}))}/></label><p className="text-sm text-muted-foreground">يتحكم في عرض صفحة برو والترويج لها. زر الاشتراك مقفول حتى اكتمال المزايا وتجهيز الدفع؛ إظهار برو لا يفتح الدفع.</p><Button disabled className="w-full">الاشتراك مغلق حاليًا</Button></Card>
 <Card className="p-5 space-y-4"><h3 className="font-bold">الأسعار بالجنيه المصري والخصم</h3><div className="grid sm:grid-cols-3 gap-4">{([['monthly_price','السعر الشهري'],['yearly_price','السعر السنوي'],['discount_percent','نسبة الخصم ٪']] as const).map(([key,title])=><label key={key} className="space-y-2 block text-sm">{title}<Input aria-label={title} type="number" min="0" max={key==='discount_percent'?100:100000} step={key==='discount_percent'?1:0.01} value={Number.isNaN(draft[key])?'':draft[key]} onChange={e=>setDraft(d=>({...d,[key]:e.target.value===''?NaN:Number(e.target.value)}))}/></label>)}</div>{valid?<p className="text-sm text-muted-foreground">بعد الخصم: {discountedPrice(draft.monthly_price,draft.discount_percent)} ج.م / شهر · {discountedPrice(draft.yearly_price,draft.discount_percent)} ج.م / سنة</p>:<p role="alert" className="text-sm text-destructive">أدخل أسعارًا صالحة وخصمًا من صفر إلى ١٠٠٪.</p>}</Card>
 <Card className="p-5 space-y-4"><h3 className="font-bold">مزايا برو المعروضة</h3><p className="text-sm text-muted-foreground">هذه قائمة عرض فقط، وليست تشغيلًا للميزة. اختر المزايا الجاهزة فقط؛ المزايا غير المحددة لا تظهر للزوار.</p><div className="grid sm:grid-cols-2 gap-4">{PRO_FEATURES.map(f=><label key={f.id} className="flex justify-between items-center gap-3 min-h-11 text-sm">{f.title}<Switch aria-label={`عرض ميزة ${f.title}`} checked={draft.pro_features.includes(f.id as OfferingSettings['pro_features'][number])} onCheckedChange={v=>toggle('pro_features',f.id,v)}/></label>)}</div></Card>
 </>}
 <Button disabled={save.isPending||!valid} onClick={()=>save.mutate({data:offeringSchema.parse(draft)})}>{save.isPending?'جارٍ الحفظ…':'حفظ التغييرات'}</Button>
 </div>;
}
