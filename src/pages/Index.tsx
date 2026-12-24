import { arabicDigits } from "@/lib/displayFormat";
import { Link, useNavigate } from "@/lib/router-compat";
import { useEffect, useState } from "react";
import {
  Book,
  ChevronLeft,
  ChevronDown,
  BookOpen,
  Library,
  Clock,
  Compass,
  CircleDot,
  Download,
  Target,
  Heart,
  Shield,
  Users,
  GraduationCap,
  Bell,
  BarChart3,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import PageSeo from "@/components/PageSeo";
import NextPrayerHeroCard from "@/components/NextPrayerHeroCard";
import VerseOfTheDayCard from "@/components/VerseOfTheDayCard";
import DailyHadithCard from "@/components/DailyHadithCard";
import DailyWirdCard from "@/components/DailyWirdCard";
import ReadingStatsCard from "@/components/ReadingStatsCard";
import { DhikrIcon } from "@/components/icons/IslamicIcons";
import { ayahPath } from "@/lib/linkSearch";
import { useReadingProgress } from "@/hooks/useReadingProgress";
import { useAuth } from "@/hooks/useAuth";
import { getOrCreateGuestId } from "@/services/guestIdentityService";
import { cn } from "@/lib/utils";
import { useOfferingSettings } from "@/hooks/useOfferingSettings";
import { displayedSections } from "@/lib/offeringRules";

const Index = () => {
  const { lastRead } = useReadingProgress();
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  // Splash on first guest visit
  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      getOrCreateGuestId();
      const seen = sessionStorage.getItem("noor:onboarded");
      if (!seen) {
        sessionStorage.setItem("noor:onboarded", "1");
        navigate("/splash", { replace: true });
      }
    }
  }, [user, isLoading, navigate]);

  return (
    <div className="min-h-screen bg-background">
      <PageSeo
        title="نور الفرقان — القرآن الكريم والأذكار ومواقيت الصلاة"
        description="اقرأ القرآن الكريم واستمع إليه، وتابع الأحاديث والأذكار والسبحة ومواقيت الصلاة في تطبيق نور الفرقان بدون إعلانات."
        path="/"
      />
      <Header />

      <main className="container mx-auto px-4 py-4 arabic-ui max-w-3xl lg:max-w-6xl">
        <h1 className="sr-only">نور الفرقان — القرآن الكريم، مواقيت الصلاة، والأذكار</h1>
        <IslamicHome lastRead={lastRead} />

        {/* Bottom spacer so content doesn't hide behind nav */}
        <div className="h-24" />
      </main>
    </div>
  );
};


const HOME_SERVICES_COLLAPSED = 8;

/* ===================== ISLAMIC MODE ===================== */
const IslamicHome = ({ lastRead }: { lastRead: any }) => {
  const { settings } = useOfferingSettings();
  const services = [
    { icon: Book, titleAr: "القرآن", link: "/quran", color: "bg-primary/10 text-primary" },
    { icon: Clock, titleAr: "الصلاة", link: "/prayer-times", color: "bg-success/10 text-success" },
    { icon: DhikrIcon, titleAr: "الأذكار", link: "/azkar", color: "bg-accent/15 text-accent" },
    { icon: CircleDot, titleAr: "السبحة", link: "/tasbih", color: "bg-primary/10 text-primary" },
    { icon: Library, titleAr: "الأحاديث", link: "/hadith", color: "bg-success/10 text-success" },
    { icon: Compass, titleAr: "قصص الأنبياء", link: "/prophet-stories", color: "bg-accent/15 text-accent" },
    { icon: BookOpen, titleAr: "أسماء الله", link: "/asma-ul-husna", color: "bg-primary/10 text-primary" },
    { icon: Download, titleAr: "التنزيلات", link: "/downloads", color: "bg-success/10 text-success" },
    { icon: Target, titleAr: "الورد اليومي", link: "/daily-wird", color: "bg-accent/15 text-accent" },
    { icon: Heart, titleAr: "المفضلة", link: "/favorites", color: "bg-primary/10 text-primary" },
    { icon: Shield, titleAr: "الرقية الشرعية", link: "/ruqyah", color: "bg-success/10 text-success" },
    { icon: Users, titleAr: "الختمات", link: "/khatmah", color: "bg-accent/15 text-accent" },
    { icon: BookOpen, titleAr: "الحفظ", link: "/memorization", color: "bg-primary/10 text-primary" },
    { icon: GraduationCap, titleAr: "الدروس", link: "/lessons", color: "bg-success/10 text-success" },
    { icon: BarChart3, titleAr: "إحصائياتي", link: "/reading-stats", color: "bg-accent/15 text-accent" },
    { icon: Bell, titleAr: "التنبيهات", link: "/notification-settings", color: "bg-primary/10 text-primary" },
  ];

  const [showAll, setShowAll] = useState(false);
  const enabledServices = displayedSections(services, settings);
  const visibleServices = showAll ? enabledServices : enabledServices.slice(0, HOME_SERVICES_COLLAPSED);

  return (
    <div className="space-y-5 animate-[fade-in_0.3s_ease-out]">
      {/* Hero prayer card */}
      <NextPrayerHeroCard />

      {/* Last read */}
      {lastRead && (
        <Card className="p-3 bg-gradient-to-br from-secondary/5 to-primary/5 border-secondary/20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary/15 rounded-xl flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 text-secondary" />
              </div>
              <div className="text-right">
                <p className="text-[11px] text-muted-foreground">آخر قراءة</p>
                <p className="font-bold text-foreground text-sm">{lastRead.surah_name} • الآية {arabicDigits(lastRead.ayah_number)}</p>
              </div>
            </div>
            <Link to={ayahPath(lastRead.surah_number, lastRead.ayah_number)}>
              <Button size="sm" variant="secondary" className="gap-1">
                متابعة
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Services Grid 4x2 */}
      <section>
        <h2 className="text-base font-bold text-foreground mb-3 text-center arabic-ui">الخدمات الإسلامية</h2>
        <div className="grid grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
          {visibleServices.map((s) => (
            <Link key={s.link} to={s.link}>
              <Card className="p-2 h-full min-h-24 hover:shadow-md transition-all group cursor-pointer flex flex-col items-center justify-center text-center gap-2">
                <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform", s.color)}>
                  <s.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-foreground text-xs leading-5">{s.titleAr}</h3>
              </Card>
            </Link>
          ))}
        </div>
        {enabledServices.length > HOME_SERVICES_COLLAPSED && <div className="mt-3 flex justify-center">
          <Button variant="outline" size="sm" className="gap-1 rounded-full" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
            {showAll ? "عرض أقل" : "عرض المزيد"}
            <ChevronDown className={cn("h-4 w-4 transition-transform", showAll && "rotate-180")} />
          </Button>
        </div>}
      </section>

      {/* Verse of the Day */}
      <VerseOfTheDayCard />
      <div className="grid gap-4 md:grid-cols-2 empty:hidden">
        <DailyWirdCard hideWhenEmpty />
        <ReadingStatsCard hideWhenEmpty />
      </div>
      <DailyHadithCard />
    </div>
  );
};


export default Index;
