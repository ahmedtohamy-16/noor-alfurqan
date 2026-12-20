import { useState, useEffect, createContext, useContext, ReactNode, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/untypedClient";
import type { UserRole } from "@/lib/firebase";
import { toast } from "sonner";
import { activateUserState, loadUserState } from "@/lib/userStateStore";
import { blockedNow, type StaffRole } from "@/lib/adminRules";
import { resolveAvatar } from "@/lib/profileAvatar";
import { unsubscribeDevicePush } from "@/lib/messagingWorker";

/**
 * Supabase Auth is the only account system.
 * `user` keeps the legacy shape (uid/email/displayName/photoURL/emailVerified)
 * so existing components keep working.
 */
export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}

export interface AppProfile {
  uid: string;
  email: string | null;
  username: string | null;
  displayName: string | null;
  photoURL: string | null;
  isBanned: boolean;
  role: UserRole;
  blockedUntil: string | null;
  blockReason: string | null;
  countryCode: string | null;
}

interface AuthContextType {
  user: AppUser | null;
  session: Session | null;
  userProfile: AppProfile | null;
  role: UserRole | null;
  isLoading: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
  isBanned: boolean;
  isSupportAgent: boolean;
  isModerator: boolean;
  staffRoles: StaffRole[];
  signIn: (email: string, password: string) => Promise<void>;
  /** Signs in with an email address or a username (resolved server-side). */
  signInWithIdentifier: (identifier: string, password: string) => Promise<void>;
  /** Returns true when the account needs email confirmation before sign-in. */
  signUp: (email: string, password: string, username?: string, displayName?: string) => Promise<{ needsConfirmation: boolean }>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  checkUserBanned: (email: string) => Promise<boolean>;
  resendConfirmation: (email: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const toAppUser = (u: User): AppUser => ({
  uid: u.id,
  email: u.email ?? null,
  displayName: (u.user_metadata?.display_name as string) || (u.user_metadata?.username as string) || null,
  photoURL: (u.user_metadata?.avatar_url as string) || null,
  emailVerified: !!u.email_confirmed_at,
});

/** Arabic messages for common Supabase auth errors. */
export const authErrorMessage = (err: any): string => {
  const msg = String(err?.message || "").toLowerCase();
  const code = String(err?.code || "");
  if (code === "invalid_credentials" || msg.includes("invalid login credentials")) return "البريد الإلكتروني أو كلمة المرور غير صحيحة";
  if (code === "email_not_confirmed" || msg.includes("email not confirmed")) return "لم يتم تأكيد بريدك الإلكتروني بعد. افتح رسالة التأكيد أو أعد إرسالها";
  if (code === "user_already_exists" || msg.includes("already registered")) return "هذا البريد الإلكتروني مسجل مسبقاً";
  if (code === "weak_password" || msg.includes("password should")) return "كلمة المرور ضعيفة، استخدم 8 أحرف على الأقل مع أرقام";
  if (code === "over_email_send_rate_limit" || msg.includes("rate limit")) return "محاولات كثيرة، انتظر قليلاً ثم حاول مرة أخرى";
  if (code === "email_address_invalid" || msg.includes("invalid email") || msg.includes("is invalid")) return "البريد الإلكتروني غير صالح";
  if (code === "user_banned") return "حسابك محظور. تواصل مع الإدارة";
  if (code === "same_password") return "كلمة المرور الجديدة يجب أن تختلف عن القديمة";
  if (msg.includes("failed to fetch") || msg.includes("network")) return "تحقق من اتصالك بالإنترنت";
  if (code === "signup_disabled") return "إنشاء الحسابات متوقف حالياً";
  if (msg.includes("database error saving new user") || msg.includes("duplicate key") || code === "23505")
    return "اسم المستخدم محجوز، اختر اسماً آخر";
  return "حدث خطأ، حاول مرة أخرى";
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [userProfile, setUserProfile] = useState<AppProfile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBanned, setIsBanned] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [staffRoles, setStaffRoles] = useState<StaffRole[]>([]);
  const accountRef = useRef<string | null>(null);

  const loadUserData = useCallback(async (u: User) => {
    try {
      const [{ data: profile }, { data: roles }] = await Promise.all([
        supabase.from("profiles").select("id, username, display_name, avatar_url, email, is_blocked, blocked_until, block_reason, country_code").eq("id", u.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", u.id),
      ]);
      const photoURL = await resolveAvatar(profile?.avatar_url);
      if (accountRef.current !== u.id) return;
      setStaffRoles((roles || []).map(r => r.role as StaffRole));
      const r: UserRole = (roles || []).some((x) => x.role === "admin") ? "admin" : "student";
      setRole(r);
      const banned = blockedNow(!!profile?.is_blocked, profile?.blocked_until ?? null);
      setIsBanned(banned);
      setUserProfile({
        uid: u.id,
        email: profile?.email ?? u.email ?? null,
        username: profile?.username ?? null,
        displayName: profile?.display_name ?? toAppUser(u).displayName,
        photoURL,
        isBanned: banned,
        blockedUntil: profile?.blocked_until ?? null,
        blockReason: profile?.block_reason ?? null,
        countryCode: profile?.country_code ?? null,
        role: r,
      });
    } finally {
      // Only the first load for an account holds pages back; later refreshes update in place.
      if (accountRef.current === u.id) setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    // Listener first, then restore the persisted session.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      if (accountRef.current !== (s?.user.id ?? null)) { setProfileLoading(!!s?.user); void queryClient.cancelQueries(); queryClient.clear(); }
      accountRef.current = s?.user.id ?? null;
      setSession(s);
      setUser(s?.user ? toAppUser(s.user) : null);
      setIsLoading(false);
      if (s?.user) {
        // Defer DB calls out of the auth callback.
        setTimeout(() => { activateUserState(s.user.id); void loadUserState(s.user.id); void loadUserData(s.user); }, 0);
      } else {
        void unsubscribeDevicePush().catch(() => {});
        activateUserState(null);
        setStaffRoles([]);
        setRole(null);
        setUserProfile(null);
        setIsBanned(false);
      }
    });
    supabase.auth.getSession().then(({ data }) => {
      if (accountRef.current !== (data.session?.user.id ?? null)) setProfileLoading(!!data.session?.user);
      accountRef.current = data.session?.user.id ?? null;
      activateUserState(data.session?.user?.id || null);
      setSession(data.session);
      setUser(data.session?.user ? toAppUser(data.session.user) : null);
      setIsLoading(false);
      if (data.session?.user) loadUserData(data.session.user);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadUserData, queryClient]);

  useEffect(() => {
    if (!session?.user) return;
    const current = session.user;
    const refresh = () => { if (!document.hidden) void loadUserData(current); };
    document.addEventListener('visibilitychange', refresh);
    const channel = supabase.channel(`account-${crypto.randomUUID()}`).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${current.id}` }, refresh).subscribe();
    const expiry = userProfile?.blockedUntil ? Date.parse(userProfile.blockedUntil) - Date.now() : 0;
    const timer = isBanned && expiry > 0 ? setTimeout(refresh, Math.min(expiry + 100, 2147483647)) : undefined;
    return () => { document.removeEventListener('visibilitychange', refresh); void supabase.removeChannel(channel); if (timer) clearTimeout(timer); };
  }, [session?.user.id, userProfile?.blockedUntil, isBanned, loadUserData]);

  const signIn = async (email: string, password: string) => {
    setIsBanned(false);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  };

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const signInWithIdentifier = async (identifier: string, password: string) => {
    const id = identifier.trim();
    if (EMAIL_REGEX.test(id)) return signIn(id, password);
    // Username login runs server-side so the account email never reaches the
    // browser. Any failure or unknown username surfaces as a generic invalid-credentials error so
    // the response never reveals whether a username exists.
    setIsBanned(false);
    const { data, error } = await supabase.functions.invoke("username-sign-in", { body: { username: id, password } });
    if (error || !data?.access_token || !data?.refresh_token) throw { code: "invalid_credentials", message: "Invalid login credentials" };
    const { error: sessionError } = await supabase.auth.setSession({ access_token: data.access_token, refresh_token: data.refresh_token });
    if (sessionError) throw { code: "invalid_credentials", message: "Invalid login credentials" };
  };

  const signUp = async (email: string, password: string, username?: string, displayName?: string) => {
    const name = (username || email.split("@")[0]).trim();
    const display = (displayName || name).trim();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { username: name, display_name: display },
      },
    });
    if (error) throw error;
    // Supabase returns a user with no identities when the email already exists.
    if (data.user && (data.user.identities?.length ?? 0) === 0) {
      throw { code: "user_already_exists", message: "already registered" };
    }
    return { needsConfirmation: !data.session };
  };

  const signInWithGoogle = async () => {
    const next = new URLSearchParams(window.location.search).get("next") || "/";
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + next,
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) throw error;
  };

  const signOut = async () => {
    // Unsubscribe before destroying the session; no notifications may reach a signed-out device.
    await unsubscribeDevicePush();
    await supabase.auth.signOut();
    setRole(null);
    setUserProfile(null);
    setIsBanned(false);
  };

  const refreshProfile = async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) await loadUserData(data.user);
  };

  // Ban status is enforced after sign-in via the user's own profile row.
  const checkUserBanned = async () => false;

  const resendConfirmation = async (email: string) => {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) throw error;
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        userProfile,
        role,
        isLoading: isLoading || profileLoading,
        staffRoles,
        isSupportAgent: staffRoles.includes("support_agent"),
        isModerator: staffRoles.includes("moderator"),
        isAdmin: role === "admin",
        isTeacher: role === "teacher" || role === "admin",
        isBanned,
        signIn,
        signInWithIdentifier,
        signUp,
        signInWithGoogle,
        signOut,
        refreshProfile,
        checkUserBanned,
        resendConfirmation,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
