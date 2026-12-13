import { Link } from '@/lib/router-compat';
import { useAuth } from '@/hooks/useAuth';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import SupportDesk from '@/components/admin/SupportDesk';
export default function SupportPage(){const {user,isLoading}=useAuth();return <div className="min-h-screen bg-background pb-28 arabic-ui" dir="rtl"><Header/><main className="max-w-6xl mx-auto p-4 sm:p-8"><h1 className="text-2xl font-bold mb-6">الدعم الفني — نور الفرقان</h1>{isLoading?<p role="status">جارٍ تحميل الحساب…</p>:user?<SupportDesk/>:<div className="py-16 text-center space-y-5"><p className="text-muted-foreground">سجّل الدخول لإرسال طلب ومتابعة رد فريق الدعم</p><Button asChild><Link to="/auth?mode=login&next=/support">تسجيل الدخول</Link></Button></div>}</main></div>;}
