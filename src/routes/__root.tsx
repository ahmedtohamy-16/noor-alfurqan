import { createRootRouteWithContext, HeadContent, Outlet, Scripts, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from '@/hooks/useAuth';
import { ThemeProvider } from '@/hooks/useTheme';
import { ProProvider } from '@/hooks/usePro';
import { ReadingSettingsProvider } from '@/hooks/useReadingSettings';
import { GlobalAudioProvider } from '@/hooks/useGlobalAudio';
import { DownloadManagerProvider } from '@/components/DownloadManager';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { useGuestMigration } from '@/hooks/useGuestMigration';
import BottomNavigation from '@/components/BottomNavigation';
import GlobalAudioPlayer from '@/components/GlobalAudioPlayer';
import LocalReminderScheduler from '@/components/LocalReminderScheduler';
import NotFound from '@/pages/NotFound';
import { reportLovableError } from '@/lib/lovable-error-reporting';
import { registerAppWorker } from '@/lib/registerAppWorker';
import AppAdministration from "@/components/admin/AppAdministration";
import appCss from '../styles.css?url';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({ meta: [
    { charSet: 'utf-8' }, { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
    { name: 'google-site-verification', content: 'DJhMQVq1WQzBZtLYhf2ZdHra5kz0G3gR7pOZaXSAkB4' },
    { name: 'author', content: 'نور الفرقان' }, { name: 'theme-color', content: '#0074CF' },
    { property: 'og:site_name', content: 'نور الفرقان' }, { property: 'og:locale', content: 'ar_AR' },
  ], links: [
    { rel: 'stylesheet', href: appCss }, { rel: 'icon', type: 'image/png', href: '/favicon.png' },
    { rel: 'manifest', href: '/manifest.webmanifest' }, { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' }, { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
    { rel: 'preconnect', href: 'https://mmxayvuecbsegszkxscp.supabase.co', crossOrigin: 'anonymous' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=Tajawal:wght@400;500;700&family=Amiri:ital,wght@0,400;0,700;1,400;1,700&family=Scheherazade+New:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap' },
  ], scripts: [{ children: "try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}" },
  { type:'application/ld+json',children: JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:'نور الفرقان',alternateName:'Noor Al-Furqan',url:'https://nooralfurqan.app/',inLanguage:'ar'}) }]}),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: RootError,
});
function RootShell({ children }: { children: ReactNode }) {
  return <html lang="ar" dir="rtl" suppressHydrationWarning><head><HeadContent /></head><body>{children}<Scripts /></body></html>;
}
function GuestMigrationHandler({ children }: { children: ReactNode }) { useGuestMigration(); return <>{children}</>; }
function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useEffect(() => { void registerAppWorker().catch(error => console.warn('Offline support unavailable', error)); }, []);
  return <HelmetProvider><QueryClientProvider client={queryClient}><AuthProvider><ProProvider><ThemeProvider><ReadingSettingsProvider><GlobalAudioProvider><DownloadManagerProvider><TooltipProvider><GuestMigrationHandler>
    <LocalReminderScheduler /><Toaster /><Sonner /><AppAdministration /><Outlet /><GlobalAudioPlayer /><BottomNavigation />
  </GuestMigrationHandler></TooltipProvider></DownloadManagerProvider></GlobalAudioProvider></ReadingSettingsProvider></ThemeProvider></ProProvider></AuthProvider></QueryClientProvider></HelmetProvider>;
}
function RootError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => { console.error(error); reportLovableError(error instanceof Error ? error : new Error(String(error)), { boundary: 'tanstack_root_error_component' }); }, [error]);
  return <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-4"><h1>تعذر تحميل الصفحة</h1><Button onClick={() => { void router.invalidate(); reset(); }}>إعادة المحاولة</Button><Button asChild variant="outline"><a href="/">الرئيسية</a></Button></main>;
}
