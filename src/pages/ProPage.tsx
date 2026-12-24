import { useState } from 'react';
import { Link } from '@/lib/router-compat';
import { ArrowRight,Check,Crown,LockKeyhole,ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useOfferingSettings } from '@/hooks/useOfferingSettings';
import { useAuth } from '@/hooks/useAuth';
import { usePro } from '@/hooks/usePro';
import { PRO_FEATURES } from '@/data/proFeatures';
import { canSubscribe,discountedPrice } from '@/lib/offeringRules';

export default function ProPage(){
 const {settings,isPending,error,refetch}=useOfferingSettings();const {isAdmin}=useAuth();const {isPro}=usePro();
 const [plan,setPlan]=useState<'monthly'|'yearly'>('yearly');const [showAll,setShowAll]=useState(false);
 const features=PRO_FEATURES.filter(f=>settings.pro_features.includes(f.id as typeof settings.pro_features[number]));
 const money=(value:number)=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2}).format(value);
 const price=plan==='monthly'?settings.monthly_price:settings.yearly_price;
 const closed=!canSubscribe(settings);
 return <div dir="rtl" className="min-h-screen bg-background pb-28 arabic-ui"><header className="border-b border-border bg-card"><div className="max-w-4xl mx-auto p-4 flex items-center gap-3"><Button asChild variant="ghost" size="icon" aria-label="العودة للرئيسية"><Link to="/"><ArrowRight className="h-5 w-5"/></Link></Button><h1 className="text-lg font-bold flex items-center gap-2"><Crown className="h-5 w-5 text-primary"/>نور الفرقان Pro</h1></div></header>
 <main className="max-w-4xl mx-auto p-4 sm:p-8 space-y-6">
 {isPending?<p role="status">جارٍ تحميل العرض…</p>:error?<Card className="p-6 space-y-3"><p role="alert">تعذّر تحميل العرض. الاشتراك مغلق.</p><Button variant="outline" onClick={()=>void refetch()}>إعادة المحاولة</Button></Card>:!settings.pro_visible&&!isAdmin?<Card className="p-8 text-center space-y-4"><LockKeyhole className="h-10 w-10 mx-auto text-muted-foreground"/><h2 className="text-xl font-bold">برو قيد التجهيز</h2><p className="text-muted-foreground">الاشتراك غير متاح حاليًا، ويمكنك متابعة استخدام ميزات نور الفرقان المجانية.</p><Button disabled>الاشتراك مغلق حاليًا</Button></Card>:<>
 {isAdmin&&<Card className="p-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm">معاينة المسؤول · {settings.pro_visible?'العرض ظاهر للمستخدمين':'العرض مخفي عن المستخدمين'}</p><Button asChild variant="outline"><Link to="/admin?tab=pro">إدارة برو والأسعار</Link></Button></Card>}
 <Card className="p-6 sm:p-10 border-primary/20 bg-primary/5 space-y-4"><Badge variant="secondary">نور الفرقان Pro</Badge><h2 className="text-3xl font-bold">رحلتك مع القرآن</h2><p className="text-muted-foreground leading-relaxed">الميزات الأساسية مجانية للجميع. مزايا برو والاشتراك قيد التجهيز، ولا يمكن الدفع الآن.</p>{isPro&&<p className="text-sm flex gap-2 items-center"><Check className="h-4 w-4"/>لديك وصول Pro؛ لا تتغير صلاحيات حسابك بإعدادات العرض.</p>}</Card>
 <section aria-label="خطط برو" className="grid sm:grid-cols-2 gap-4">{(['monthly','yearly'] as const).map(key=>{const base=key==='monthly'?settings.monthly_price:settings.yearly_price;return <button key={key} type="button" aria-pressed={plan===key} onClick={()=>setPlan(key)} className={`text-right rounded-2xl border p-6 space-y-3 bg-card ${plan===key?'border-primary ring-2 ring-primary/20':'border-border'}`}><h3 className="text-lg font-bold">{key==='monthly'?'شهري':'سنوي'}</h3><p><span className="text-3xl font-bold">{money(discountedPrice(base,settings.discount_percent))}</span> <span className="text-muted-foreground">ج.م / {key==='monthly'?'شهر':'سنة'}</span></p>{settings.discount_percent>0&&<p className="text-sm"><del className="text-muted-foreground">{money(base)} ج.م</del> · خصم {money(settings.discount_percent)}٪</p>}</button>;})}</section>
 <div className="space-y-2"><Button disabled={closed} size="lg" className="w-full h-14 text-base"><LockKeyhole className="h-5 w-5 ml-2"/>{closed?'الاشتراك مغلق حاليًا':`اشترك — ${money(discountedPrice(price,settings.discount_percent))} ج.م`}</Button><p className="text-center text-sm text-muted-foreground">لن يفتح الاشتراك قبل اكتمال المزايا وتجهيز وسيلة الدفع.</p></div>
 <section className="space-y-4"><h2 className="text-xl font-bold">مزايا برو المعروضة</h2>{features.length===0?<Card className="p-6 text-muted-foreground">لم تُعلن مزايا برو بعد.</Card>:<div className="grid sm:grid-cols-2 gap-3">{(showAll?features:features.slice(0,6)).map(f=>{const Icon=f.icon;return <Card key={f.id} className="p-5 flex items-start gap-3"><span className="p-3 rounded-xl bg-primary/10 text-primary shrink-0"><Icon className="h-5 w-5"/></span><div className="min-w-0 space-y-2"><h3 className="font-bold">{f.title}</h3><p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p></div></Card>;})}</div>}{features.length>6&&<Button variant="outline" className="w-full" onClick={()=>setShowAll(v=>!v)}><ChevronDown className="h-4 w-4 ml-2"/>{showAll?'عرض أقل':'عرض المزيد'}</Button>}</section>
 </>}
 </main></div>;
}
