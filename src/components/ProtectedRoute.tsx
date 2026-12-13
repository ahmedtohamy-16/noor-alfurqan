import { ReactNode } from "react";
import { Navigate, useLocation } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import { dateLabel } from "@/lib/adminRules";
import { useAuth } from "@/hooks/useAuth";

/** Redirects signed-out visitors to /auth and returns them afterwards. */
const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { user, isLoading, isBanned, userProfile, signOut } = useAuth();
  const location = useLocation();
  if (isLoading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to={`/auth?mode=login&next=${encodeURIComponent(location.pathname)}`} replace />;
  }
  if (isBanned) {
    return (
      <div dir="rtl" className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-sm w-full rounded-2xl border border-destructive/30 bg-card p-6 text-center space-y-3">
          <h1 className="text-lg font-bold text-destructive">{userProfile?.blockedUntil ? "حسابك محظور مؤقتًا" : "حسابك محظور بشكل دائم"}</h1>
          <p className="text-sm text-muted-foreground">
            {userProfile?.blockReason || "لا يمكنك استخدام هذه الصفحة حاليًا."}
            {userProfile?.blockedUntil && <span className="block mt-2">حتى {dateLabel(userProfile.blockedUntil)}</span>}
          </p>
          <Button asChild variant="outline" className="w-full"><Link to="/support">تواصل مع الدعم الفني</Link></Button>
          <Button onClick={() => signOut()} className="w-full">
            تسجيل الخروج
          </Button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
};

export default ProtectedRoute;
