import { useEffect } from 'react';
import { useQuery,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useAuth } from '@/hooks/useAuth';
import { useLocation,Link } from '@/lib/router-compat';
import { supabase } from '@/integrations/supabase/client';
import { unreadSupport } from '@/lib/admin.functions';
import { arabicDigits } from '@/lib/displayFormat';
import { Megaphone } from 'lucide-react';
export function SupportUnreadBadge(){const {user}=useAuth();const fn=useServerFn(unreadSupport);const q=useQuery({queryKey:['support','unread',user?.uid],queryFn:()=>fn(),enabled:!!user,staleTime:60000});return q.data?<span aria-label={`${arabicDigits(q.data)} ردود غير مقروءة`} className="rounded-full bg-primary text-primary-foreground px-2 py-0.5 text-xs">{arabicDigits(q.data)}</span>:null;}
export default function AppAdministration(){const {user}=useAuth();const qc=useQueryClient();const {pathname}=useLocation();const banners=useQuery({queryKey:['announcements'],queryFn:async()=>{const r=await supabase.from('admin_announcements').select('id,body,link').eq('active',true).order('updated_at',{ascending:false}).limit(1);if(r.error)throw r.error;return r.data;},staleTime:60000});
 useEffect(()=>{if(!user)return;const channel=supabase.channel(`support-unread-${crypto.randomUUID()}`).on('postgres_changes',{event:'UPDATE',schema:'public',table:'support_tickets',filter:`user_id=eq.${user.uid}`},()=>void qc.invalidateQueries({queryKey:['support','unread']})).subscribe();return()=>{void supabase.removeChannel(channel);};},[user?.uid,qc]);
 useEffect(()=>{if(!navigator.onLine||!/^\/(surah\/\d{1,3}(\/\d{1,3})?|mushaf(\/\d{1,3})?|quran|tasbih|azkar|hadith|asma-ul-husna|prophet-stories|ruqyah|lessons|prayer-times)?$/.test(pathname))return;let id=sessionStorage.getItem('noor:view-session');if(!id){id=crypto.randomUUID();sessionStorage.setItem('noor:view-session',id);}const timer=setTimeout(()=>{void supabase.rpc('record_public_view',{session_id:id,page_path:pathname,page_title:document.title.slice(0,150)});},1000);return()=>clearTimeout(timer);},[pathname]);
 const banner=banners.data?.[0];if(!banner||/^\/(admin|auth|support|user-management)/.test(pathname))return null;return <aside dir="rtl" className="bg-primary/10 border-b border-primary/20 px-4 py-3 flex gap-3 items-center text-sm arabic-ui"><Megaphone className="h-5 w-5 text-primary shrink-0"/><p className="break-words flex-1">{banner.body}</p>{banner.link&&<Link to={banner.link} className="text-primary underline shrink-0">فتح</Link>}</aside>;
}
