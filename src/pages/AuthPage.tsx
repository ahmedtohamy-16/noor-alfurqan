import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "@/lib/router-compat";
import {
  Mail,
  Lock,
  User,
  AtSign,
  ArrowRight,
  BookOpen,
  Shield,
  Ban,
  CloudUpload,
  Eye,
  EyeOff,
  Check,
  CheckCircle2,
  XCircle,
  Circle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { useAuth, authErrorMessage } from "@/hooks/useAuth";
import { getGuestDataSummary } from "@/services/guestDataService";
import { supabase } from "@/integrations/supabase/untypedClient";
import { getResendState, loadAttempts, recordAttempt } from "@/lib/otpResendRules";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { passwordRules, isPasswordValid, hasArabic } from "@/lib/passwordRules";
import { validateEmail } from "@/lib/emailRules";
import { validateUsername, usernameCandidates, sanitizeUsernameInput } from "@/lib/usernameRules";
import { arabicDigits } from "@/lib/displayFormat";

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

type UsernameStatus = "idle" | "checking" | "available" | "taken" | "invalid" | "error";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? false : true;

  const [isLogin, setIsLogin] = useState(initialMode);
  const [identifier, setIdentifier] = useState(""); // login: email or username
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const [usernameMessage, setUsernameMessage] = useState("");
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // When the chosen name is taken, offer up to 3 verified-free alternatives.
  useEffect(() => {
    if (usernameStatus !== "taken") { setSuggestions([]); return; }
    let cancelled = false;
    (async () => {
      const free: string[] = [];
      for (const c of usernameCandidates(username)) {
        if (free.length >= 3) break;
        const { data, error } = await supabase.rpc("check_username_available", { name: c });
        if (!error && data === true) free.push(c);
      }
      if (!cancelled) setSuggestions(free);
    })();
    return () => { cancelled = true; };
  }, [usernameStatus, username]);

  // Live availability check (debounced). The name is only ever shown as
  // available after a successful server check that returned "not taken" —
  // validation failures, network errors and empty results never count.
  useEffect(() => {
    const name = username.trim();
    if (!name) {
      setUsernameStatus("idle");
      setUsernameMessage("");
      return;
    }
    const validation = validateUsername(name);
    if (!validation.valid) {
      setUsernameStatus("invalid");
      setUsernameMessage(validation.reason || "اسم المستخدم غير صالح");
      return;
    }
    setUsernameStatus("checking");
    setUsernameMessage("");
    let cancelled = false;
    const t = setTimeout(async () => {
      const { data: available, error } = await supabase.rpc("check_username_available", { name });
      const data = !available;
      if (cancelled) return;
      if (error) {
        setUsernameStatus("error");
        setUsernameMessage("تعذر التحقق من الاسم، تحقق من اتصالك وحاول مرة أخرى");
      } else if (data) {
        setUsernameStatus("taken");
        setUsernameMessage("اسم المستخدم مستخدم بالفعل، اختر اسمًا آخر");
      } else {
        setUsernameStatus("available");
        setUsernameMessage("اسم المستخدم متاح");
      }
    }, 400);
    return () => { cancelled = true; clearTimeout(t); };
  }, [username]);

  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isBanned, setIsBanned] = useState(false);
  const [guestDataInfo, setGuestDataInfo] = useState<{ hasData: boolean; summary: string }>({
    hasData: false,
    summary: "",
  });
  const navigate = useNavigate();
  const { user, signInWithIdentifier, signUp, signInWithGoogle, resendConfirmation } = useAuth();
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    if (user) navigate("/");
  }, [user, navigate]);

  useEffect(() => {
    setGuestDataInfo(getGuestDataSummary());
  }, []);

  useEffect(() => {
    setIsLogin(searchParams.get("mode") === "signup" ? false : true);
  }, [searchParams]);

  // Confirm-password state: empty stays neutral, match is success, mismatch is an error.
  const confirmState: "idle" | "match" | "mismatch" =
    confirmPassword.length === 0 ? "idle" : confirmPassword === password ? "match" : "mismatch";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setIsBanned(false);

    if (isLogin) {
      if (!identifier.trim()) {
        toast.error("أدخل بريدك الإلكتروني أو اسم المستخدم");
        setIsLoading(false);
        return;
      }
      if (password.length < 6) {
        toast.error("بيانات الدخول غير صحيحة");
        setIsLoading(false);
        return;
      }
    } else {
      setSubmitAttempted(true);
      if (!displayName.trim()) {
        toast.error("أدخل اسمك الكامل");
        setIsLoading(false);
        return;
      }
      const validation = validateUsername(username);
      if (!validation.valid) {
        toast.error(validation.reason || "اسم المستخدم غير صالح");
        setIsLoading(false);
        return;
      }
      const emailCheck = validateEmail(email);
      if (!emailCheck.valid) {
        toast.error(emailCheck.reason);
        setIsLoading(false);
        return;
      }
      if (!isPasswordValid(password)) {
        toast.error("كلمة المرور لا تستوفي الشروط المطلوبة");
        setIsLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        toast.error("كلمتا المرور غير متطابقتين");
        setIsLoading(false);
        return;
      }
      // Re-check availability at submit time: another user may have claimed
      // the name since the live check ran.
      const { data: available, error: checkError } = await supabase.rpc("check_username_available", {
        name: username.trim(),
      });
      const taken = !available;
      if (checkError) {
        toast.error("تعذر التحقق من اسم المستخدم، حاول مرة أخرى");
        setIsLoading(false);
        return;
      }
      if (taken) {
        setUsernameStatus("taken");
        setUsernameMessage("اسم المستخدم مستخدم بالفعل، اختر اسمًا آخر");
        toast.error("اسم المستخدم مستخدم بالفعل، اختر اسمًا آخر");
        setIsLoading(false);
        return;
      }
    }

    try {
      if (isLogin) {
        await signInWithIdentifier(identifier, password);
        toast.success("تم تسجيل الدخول بنجاح");
        navigate(searchParams.get("next") || "/");
      } else {
        const { needsConfirmation } = await signUp(email, password, username.trim(), displayName.trim());
        if (needsConfirmation) {
          setAttempts(recordAttempt());
          setNow(Date.now());
          setPendingEmail(email);
        } else {
          toast.success("تم إنشاء حسابك! مرحباً بك في نور الفرقان");
          navigate("/");
        }
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      if (error?.code === "email_not_confirmed") setPendingEmail(identifier);
      toast.error(authErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!pendingEmail || otp.length < 6) return;
    setIsVerifying(true);
    const { error } = await supabase.auth.verifyOtp({ email: pendingEmail, token: otp, type: "signup" });
    setIsVerifying(false);
    if (error) {
      toast.error("الرمز غير صحيح أو انتهت صلاحيته");
      return;
    }
    toast.success("تم تأكيد بريدك! مرحباً بك في نور الفرقان");
    setPendingEmail(null);
    navigate(searchParams.get("next") || "/");
  };

  const [now, setNow] = useState(Date.now());
  const [attempts, setAttempts] = useState<number[]>(() => loadAttempts());
  const [isResending, setIsResending] = useState(false);
  useEffect(() => {
    if (!pendingEmail) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [pendingEmail]);
  const resendState = getResendState(attempts, now);

  const handleResend = async () => {
    if (!pendingEmail || !resendState.canResend || isResending) return;
    setIsResending(true);
    setAttempts(recordAttempt());
    setNow(Date.now());
    try {
      await resendConfirmation(pendingEmail);
      toast.success("تم إرسال رسالة التأكيد مرة أخرى");
    } catch (e) {
      toast.error(authErrorMessage(e));
    } finally {
      setIsResending(false);
    }
  };

  const handleGoogle = async () => {
    setIsGoogleLoading(true);
    try {
      // Redirects the page to Google's account chooser; the session arrives on return.
      await signInWithGoogle();
    } catch (error: any) {
      console.error("Google auth error:", error);
      toast.error(
        /provider is not enabled|Unsupported provider/i.test(error?.message || "")
          ? "تسجيل الدخول عبر Google غير مفعّل بعد، استخدم البريد الإلكتروني"
          : "حدث خطأ في تسجيل الدخول عبر Google",
      );
      setIsGoogleLoading(false);
    }
  };

  const usernameBorder =
    usernameStatus === "available"
      ? "border-success focus-visible:ring-success"
      : usernameStatus === "taken" || usernameStatus === "invalid"
        ? "border-destructive focus-visible:ring-destructive"
        : "";

  return (
    <div className="min-h-screen bg-background flex flex-col font-arabic relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

      {/* Top bar */}
      <header className="relative z-10 p-4 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => navigate("/welcome")} aria-label="رجوع">
          <ArrowRight className="w-5 h-5" />
        </Button>
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          تخطي
        </Link>
      </header>

      <main className="relative z-10 flex-1 flex items-start justify-center px-4 pb-10">
        <div className="w-full max-w-md">
          {/* Logo + title */}
          <div className="text-center mb-6">
            <div className="inline-flex relative">
              <div className="absolute inset-0 rounded-2xl bg-primary/30 blur-xl" />
              <div className="relative w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg mb-4">
                <BookOpen className="w-8 h-8 text-primary-foreground" />
              </div>
            </div>
            <h1 className="text-2xl font-extrabold text-foreground">
              {isLogin ? "أهلاً بعودتك" : "أنشئ حسابك"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {isLogin ? "سجّل الدخول للمتابعة" : "ابدأ رحلتك مع نور الفرقان"}
            </p>
          </div>

          {!pendingEmail && (<>
          {/* Tabs */}
          <div className="grid grid-cols-2 bg-muted/50 rounded-xl p-1 mb-5">
            <button
              type="button"
              onClick={() => setIsLogin(true)}
              className={`py-2.5 rounded-lg text-sm font-bold transition-all ${
                isLogin ? "bg-background text-primary shadow-sm" : "text-muted-foreground"
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => setIsLogin(false)}
              className={`py-2.5 rounded-lg text-sm font-bold transition-all ${
                !isLogin ? "bg-background text-primary shadow-sm" : "text-muted-foreground"
              }`}
            >
              حساب جديد
            </button>
          </div>

          {/* Guest data alert */}
          {guestDataInfo.hasData && (
            <div className="mb-4 p-3 bg-primary/10 border border-primary/20 rounded-xl flex items-center gap-3">
              <CloudUpload className="w-5 h-5 text-primary flex-shrink-0" />
              <div className="text-right text-xs">
                <p className="font-bold text-primary">لديك بيانات محفوظة</p>
                <p className="text-muted-foreground">{arabicDigits(guestDataInfo.summary)}</p>
              </div>
            </div>
          )}

          </>)}

          {pendingEmail && (
            <div className="bg-card border border-border rounded-3xl p-6 shadow-lg shadow-primary/10 text-center space-y-5 animate-fade-in">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Shield className="w-7 h-7 text-primary" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-foreground">أدخل رمز التأكيد</h2>
                <p className="text-xs text-muted-foreground leading-relaxed">أرسلنا رمزًا من ٦ أرقام إلى<br /><span className="font-bold text-foreground break-all" dir="ltr">{pendingEmail}</span></p>
              </div>
              <div className="flex justify-center" dir="ltr">
                <InputOTP maxLength={6} value={otp} onChange={setOtp} autoFocus inputMode="numeric">
                  <InputOTPGroup className="gap-2">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <InputOTPSlot key={i} index={i} className="h-12 w-11 rounded-xl border text-xl font-bold first:rounded-xl last:rounded-xl" />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>
              <Button type="button" className="w-full h-12 font-bold" disabled={otp.length < 6 || isVerifying} onClick={handleVerifyOtp}>
                {isVerifying ? "جارٍ التحقق..." : "تأكيد الرمز"}
              </Button>
              <div className="space-y-2">
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full h-11 disabled:opacity-100 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed"
                  disabled={!resendState.canResend || isResending}
                  onClick={handleResend}
                >
                  {resendState.locked
                    ? "يرجى إعادة المحاولة لاحقًا"
                    : isResending
                      ? "جارٍ الإرسال..."
                      : resendState.cooldownSeconds > 0
                        ? `إعادة الإرسال بعد ${resendState.cooldownSeconds.toLocaleString("ar-EG")} ثانية`
                        : "إرسال الرمز مرة أخرى"}
                </Button>
                <button type="button" onClick={() => { setPendingEmail(null); setOtp(""); }} className="text-xs text-muted-foreground hover:text-foreground min-h-11">
                  تغيير البريد الإلكتروني
                </button>
              </div>
            </div>
          )}

          {!pendingEmail && (<>
          {isBanned && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 rounded-xl flex items-center gap-3">
              <Ban className="w-6 h-6 text-destructive" />
              <div className="text-right text-sm">
                <p className="font-bold text-destructive">حسابك محظور</p>
                <p className="text-muted-foreground text-xs">تواصل مع الإدارة</p>
              </div>
            </div>
          )}

          {/* Form card */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-lg shadow-primary/5">
            <form noValidate onSubmit={handleSubmit} className="space-y-3">
              {!isLogin && (
                <>
                  {/* Full name */}
                  <div className="relative">
                    <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="الاسم الكامل"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="pr-10 text-right h-12"
                      autoComplete="name"
                      required
                    />
                  </div>

                  {/* Username with live availability */}
                  <div className="relative">
                    <AtSign className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="اسم المستخدم"
                      value={username}
                      onChange={(e) => setUsername(sanitizeUsernameInput(e.target.value))}
                      className={`pr-10 pl-10 text-right h-12 ${usernameBorder}`}
                      aria-invalid={usernameStatus === "taken" || usernameStatus === "invalid"}
                      autoComplete="username"
                      required
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2">
                      {usernameStatus === "checking" && <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />}
                      {usernameStatus === "available" && <CheckCircle2 className="w-4 h-4 text-success" />}
                      {(usernameStatus === "taken" || usernameStatus === "invalid") && <XCircle className="w-4 h-4 text-destructive" />}
                    </span>
                  </div>
                  {usernameStatus !== "idle" && usernameStatus !== "checking" && (
                    <p
                      className={`text-[11px] px-1 text-right flex items-center gap-1 ${
                        usernameStatus === "available"
                          ? "text-success"
                          : usernameStatus === "error"
                            ? "text-muted-foreground"
                            : "text-destructive"
                      }`}
                    >
                      {usernameStatus === "available" && <Check className="w-3 h-3" strokeWidth={3} />}
                      {usernameMessage}
                    </p>
                  )}
                  {submitAttempted && !username.trim() && (
                    <p className="text-[11px] px-1 text-right text-destructive">أدخل اسم مستخدم (3 أحرف على الأقل)</p>
                  )}
                  {suggestions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 px-1">
                      <span className="text-[11px] text-muted-foreground">جرّب:</span>
                      {suggestions.map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          dir="ltr"
                          onClick={() => setUsername(sug)}
                          className="text-[11px] rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-primary hover:bg-primary/20 transition-colors"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Email */}
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="البريد الإلكتروني"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`pr-10 text-right h-12 ${
                        submitAttempted && !validateEmail(email).valid
                          ? "border-destructive focus-visible:ring-destructive"
                          : ""
                      }`}
                      autoComplete="email"
                      required
                    />
                  </div>
                  {(() => {
                    const c = validateEmail(email);
                    return submitAttempted && !c.valid ? (
                      <p className="text-[11px] px-1 text-right text-destructive">{c.reason}</p>
                    ) : null;
                  })()}
                </>
              )}

              {isLogin && (
                <div className="relative">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="أدخل بريدك الإلكتروني أو اسم المستخدم"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="pr-10 text-right h-12"
                    autoComplete="username"
                    required
                  />
                </div>
              )}

              {/* Password */}
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="كلمة المرور"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`pr-10 pl-10 text-right h-12 ${
                    !isLogin && password
                      ? hasArabic(password) || (submitAttempted && !isPasswordValid(password))
                        ? "border-destructive focus-visible:ring-destructive"
                        : isPasswordValid(password)
                          ? "border-success focus-visible:ring-success"
                          : ""
                      : ""
                  }`}
                  minLength={6}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {!isLogin && (
                <>
                  {/* Password rules checklist */}
                  {hasArabic(password) && (
                    <p className="text-[11px] px-1 text-right text-destructive flex items-center gap-1">
                      <XCircle className="w-3 h-3" /> كلمة المرور لا يمكن أن تحتوي على حروف عربية
                    </p>
                  )}
                  {password && !hasArabic(password) && (() => {
                    const passed = passwordRules.filter((r) => r.test(password)).length;
                    const pct = (passed / passwordRules.length) * 100;
                    const tone = passed === passwordRules.length ? "bg-success" : passed >= 2 ? "bg-primary" : "bg-destructive";
                    return (
                      <div className="h-1 w-full rounded-full bg-muted overflow-hidden" aria-hidden>
                        <div className={`h-full ${tone} transition-all duration-300`} style={{ width: `${pct}%` }} />
                      </div>
                    );
                  })()}
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 px-1" aria-label="شروط كلمة المرور">
                    {passwordRules.map((r) => {
                      const ok = r.test(password);
                      const bad = !ok && submitAttempted;
                      return (
                        <li
                          key={r.id}
                          className={`flex items-center gap-1 text-[11px] transition-colors ${
                            ok ? "text-success" : bad ? "text-destructive" : "text-muted-foreground"
                          }`}
                        >
                          {ok ? (
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                          ) : bad ? (
                            <XCircle className="w-3 h-3 shrink-0" />
                          ) : (
                            <Circle className="w-3 h-3 shrink-0 opacity-50" />
                          )}
                          <span>{r.label}</span>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Confirm password */}
                  <div className="relative">
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="تأكيد كلمة المرور"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`pr-10 pl-10 text-right h-12 ${
                        confirmState === "match" && isPasswordValid(password)
                          ? "border-success focus-visible:ring-success"
                          : confirmState === "mismatch" && submitAttempted
                            ? "border-destructive focus-visible:ring-destructive"
                            : ""
                      }`}
                      aria-invalid={confirmState === "mismatch"}
                      autoComplete="new-password"
                      required
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      {confirmState === "match" && <CheckCircle2 className="w-4 h-4 text-success" />}
                      {confirmState === "mismatch" && submitAttempted && <XCircle className="w-4 h-4 text-destructive" />}
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="text-muted-foreground hover:text-foreground"
                        tabIndex={-1}
                        aria-label={showConfirmPassword ? "إخفاء تأكيد كلمة المرور" : "إظهار تأكيد كلمة المرور"}
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </span>
                  </div>
                  {confirmState === "mismatch" && submitAttempted && (
                    <p className="text-[11px] px-1 text-right text-destructive">كلمتا المرور غير متطابقتين</p>
                  )}
                  {confirmState === "match" && (
                    <p className="text-[11px] px-1 text-right text-success flex items-center gap-1">
                      <Check className="w-3 h-3" strokeWidth={3} />
                      كلمتا المرور متطابقتان
                    </p>
                  )}
                </>
              )}

              {isLogin && (
                <div className="text-left">
                  <button
                    type="button"
                    onClick={() => navigate("/forgot-password")}
                    className="text-xs text-primary hover:underline"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-12 font-bold shadow-md shadow-primary/20"
                size="lg"
                disabled={
                  isLoading ||
                  isBanned ||
                  isGoogleLoading
                }
              >
                {isLoading ? "جاري التحميل..." : isLogin ? "تسجيل الدخول" : "إنشاء الحساب"}
              </Button>
            </form>

            {/* Divider */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-card px-2 text-xs text-muted-foreground">أو</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full h-12 gap-3 font-bold"
              disabled={isLoading || isBanned || isGoogleLoading}
              onClick={handleGoogle}
            >
              {isGoogleLoading ? (
                <div className="w-5 h-5 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              <span>المتابعة عبر Google</span>
            </Button>
          </div>
          </>)}

          <div className="mt-4 flex items-center justify-center gap-4 text-xs">
            <a href="mailto:support@nooralfurqan.app?subject=%D8%B7%D9%84%D8%A8%20%D8%AF%D8%B9%D9%85" className="text-primary hover:underline min-h-11 inline-flex items-center">
              التواصل مع الدعم
            </a>
            <span className="text-muted-foreground">•</span>
            <a href="mailto:support@nooralfurqan.app?subject=%D8%A7%D9%84%D8%A5%D8%A8%D9%84%D8%A7%D8%BA%20%D8%B9%D9%86%20%D9%85%D8%B4%D9%83%D9%84%D8%A9" className="text-primary hover:underline min-h-11 inline-flex items-center">
              الإبلاغ عن مشكلة
            </a>
          </div>

          {!isLogin && (
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Shield className="w-3.5 h-3.5" />
              <span>بإنشاء حساب، أنت توافق على <Link to="/terms" className="text-primary underline">شروط الاستخدام</Link> و<Link to="/privacy" className="text-primary underline">سياسة الخصوصية</Link></span>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AuthPage;
