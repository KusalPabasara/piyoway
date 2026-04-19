"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState, Suspense, useEffect, useRef, useCallback } from "react";
import { apiPost } from "../../lib/api-client";
import { Compass, Mail, Lock, Eye, EyeOff, ArrowRight, X, LayoutDashboard, MapPin, AlertCircle } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { HERO_SLIDES } from "../../data";
import { useAuth } from "../../context/AuthContext";
import { AuthPoweredBy, MobilePoweredBy } from "../../components/mobile/MobilePoweredBy";
import { type ThemePreference } from "../../lib/theme-preference";
import { Turnstile } from "@marsidev/react-turnstile";
import { isInAppBrowser } from "../../lib/in-app-browser";

type AuthResponse = {
  user: { id: string; email: string; role: string; themePreference?: ThemePreference | null };
  accessToken: string;
  refreshToken: string;
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-base-100" />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParamsHook = useSearchParams();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "facebook" | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mobileScale, setMobileScale] = useState(1);
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>();
  const [turnstileReady, setTurnstileReady] = useState<boolean>(!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  // Admin OTP 2FA state
  const [otpStep, setOtpStep] = useState(false);
  const [otpSessionToken, setOtpSessionToken] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const fitShellRef = useRef<HTMLDivElement | null>(null);
  const fitContentRef = useRef<HTMLDivElement | null>(null);

  const bgImage = HERO_SLIDES[currentSlide];

  // Get API URL for OAuth (without /api/v1 prefix)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  // Check for OAuth error in URL params
  useEffect(() => {
    const errorParam = searchParamsHook.get("error");
    const messageParam = searchParamsHook.get("message");

    if (errorParam) {
      // Map error codes to user-friendly messages
      const errorMessages: Record<string, string> = {
        oauth_failed: "OAuth login failed. Please try again.",
        invalid_client_id: "OAuth configuration error. Please contact support.",
        redirect_uri_mismatch: "OAuth callback URL mismatch. Please contact support.",
        access_denied: "You cancelled the login. Please try again.",
        no_email: "No email found in your account. Please use email/password login.",
      };

      const displayMessage = messageParam
        ? decodeURIComponent(messageParam)
        : errorMessages[errorParam] || "An error occurred during login.";

      setError(displayMessage);

      // Clear the error from URL
      const url = new URL(window.location.href);
      url.searchParams.delete("error");
      url.searchParams.delete("message");
      window.history.replaceState({}, "", url.toString());
    }
  }, [searchParamsHook]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const computeScale = () => {
      if (window.innerWidth >= 1024) {
        setMobileScale((prev) => (prev === 1 ? prev : 1));
        return;
      }

      const shell = fitShellRef.current;
      const content = fitContentRef.current;
      if (!shell || !content) return;

      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      const shellTop = shell.getBoundingClientRect().top;
      const safeBottomMargin = 40; // Force space at the bottom on mobile
      const availableHeight = Math.max(1, Math.min(shell.clientHeight, viewportHeight - Math.max(shellTop, 0)) - safeBottomMargin);
      const neededHeight = content.scrollHeight;
      const nextScale = Math.min(1, availableHeight / Math.max(neededHeight, 1));
      const clampedScale = Math.max(0.52, Number(nextScale.toFixed(3)));

      setMobileScale((prev) => (Math.abs(prev - clampedScale) < 0.001 ? prev : clampedScale));
    };

    const ro = new ResizeObserver(() => computeScale());
    if (fitShellRef.current) ro.observe(fitShellRef.current);
    if (fitContentRef.current) ro.observe(fitContentRef.current);

    const rafId = window.requestAnimationFrame(() => {
      computeScale();
      window.requestAnimationFrame(computeScale);
    });

    window.addEventListener("resize", computeScale);
    window.addEventListener("orientationchange", computeScale);
    window.visualViewport?.addEventListener("resize", computeScale);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", computeScale);
      window.removeEventListener("orientationchange", computeScale);
      window.visualViewport?.removeEventListener("resize", computeScale);
    };
  }, [error, success, showPassword, rememberMe]);

  // Handle Turnstile token success
  const handleTurnstileSuccess = useCallback((token: string) => {
    setTurnstileToken(token);
    setTurnstileReady(true);
  }, []);

  // Handle Turnstile errors or expiry
  const handleTurnstileError = useCallback(() => {
    setTurnstileReady(false);
  }, []);

  // Handle OAuth login
  const handleOAuthLogin = (provider: "google" | "facebook") => {
    // Facebook OAuth is blocked inside Facebook's own in-app browser (IAB).
    // Detect this and show an actionable message instead of silently failing.
    if (provider === "facebook" && isInAppBrowser()) {
      setError(
        "Facebook login doesn't work inside the Facebook app browser. " +
        "Please tap \"Open in Safari\" or \"Open in Chrome\" from the menu (⋮ or ···) and try again."
      );
      return;
    }

    setOauthLoading(provider);
    setError("");

    // Store current redirect URL if any
    const redirectUrl = searchParamsHook.get("redirect");
    if (redirectUrl) {
      sessionStorage.setItem("redirectAfterLogin", redirectUrl);
    }

    // Redirect to backend OAuth endpoint
    window.location.href = `${apiUrl}/api/v1/auth/${provider}`;
  };

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await apiPost<
        AuthResponse | { requiresOtp: true; otpSessionToken: string },
        { email: string; password: string; cfTurnstileToken?: string }
      >("/auth/login", {
        email,
        password,
        ...(turnstileToken ? { cfTurnstileToken: turnstileToken } : {}),
      });

      // Admin 2FA: backend asks for OTP before issuing tokens
      if ("requiresOtp" in response.data && response.data.requiresOtp) {
        setOtpSessionToken(response.data.otpSessionToken);
        setOtpStep(true);
        setSuccess("A 6-digit code was sent to the admin email. Please enter it below.");
        return;
      }

      const authData = response.data as AuthResponse;

      // Use context login to update state immediately
      login(authData.accessToken, authData.refreshToken, authData.user);

      setSuccess("Welcome back! Redirecting...");

      // Check for redirect URL: query param (from middleware) or sessionStorage (from add-to-trip)
      const searchParams = new URLSearchParams(window.location.search);
      const queryRedirect = searchParams.get('redirect');
      const sessionRedirect = sessionStorage.getItem('redirectAfterLogin');
      const redirectUrl = queryRedirect || sessionRedirect || null;
      if (sessionRedirect) sessionStorage.removeItem('redirectAfterLogin');

      // If there's a pending redirect, go there directly regardless of role
      if (redirectUrl) {
        setTimeout(() => { window.location.href = redirectUrl; }, 600);
        return;
      }

      // Admin and Superadmin users get a choice modal; tourists go to home
      if (authData.user.role === "ADMIN" || authData.user.role === "SUPERADMIN") {
        setSuccess(`Welcome back, ${authData.user.role === "SUPERADMIN" ? "Super Admin" : "Admin"}!`);
        setShowRoleModal(true);
      } else {
        setTimeout(() => { window.location.href = "/"; }, 600);
      }

    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  // Reset Turnstile after OTP expiry or if user goes back
  useEffect(() => {
    if (otpStep) {
      // Reset Turnstile when OTP step is shown, so next login attempt can verify again
      setTurnstileReady(!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
    }
  }, [otpStep]);

  async function onOtpSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await apiPost<AuthResponse, { otpSessionToken: string; code: string }>(
        "/auth/verify-otp",
        { otpSessionToken, code: otpCode }
      );

      login(response.data.accessToken, response.data.refreshToken, response.data.user);
      setSuccess("Verified! Redirecting to dashboard...");
      setTimeout(() => { window.location.href = "/admin"; }, 600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired OTP code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page h-dvh grid grid-cols-1 lg:grid-cols-2 overflow-hidden bg-base-100 text-base-content">
      {/* Left Side - Form */}
      <div ref={fitShellRef} className="relative flex h-dvh flex-col justify-start px-5 py-4 sm:px-10 sm:py-8 overflow-hidden lg:justify-center lg:px-20 lg:py-0 xl:px-24">
        <div
          ref={fitContentRef}
          className="w-full"
          style={{ transform: `scale(${mobileScale})`, transformOrigin: "top center" }}
        >
        {/* Mobile Header */}
        <div className="-mx-5 mb-6 border-b border-base-300/40 bg-base-100/88 px-5 py-4 backdrop-blur-2xl sm:-mx-10 sm:px-10 lg:hidden">
          <div className="flex items-center justify-center">
            <Link href="/" className="relative mx-auto block h-20 w-full max-w-[320px]">
              <Image
                src="/images/logo1.webp"
                alt="Piyoway"
                fill
                className="navbar-logo-light object-contain object-center scale-[1.22]"
                priority
                unoptimized
              />
              <Image
                src="/images/logo2.webp"
                alt="Piyoway"
                fill
                className="navbar-logo-dark object-contain object-center scale-[1.22]"
                priority
                unoptimized
              />
            </Link>
          </div>
        </div>

        <div className="auth-mobile-fit mx-auto w-full max-w-md rounded-3xl border border-base-300 bg-base-100/95 p-5 shadow-sm sm:p-6 lg:border-none lg:bg-transparent lg:p-0 lg:shadow-none">
          {/* ── OTP step (admin 2FA) ── */}
          {otpStep ? (
            <div>

              <div className="mb-8">
                <h1 className="mb-3 font-display text-3xl font-bold text-base-content md:text-4xl">Admin Verification</h1>
                <p className="text-base-content/60">A 6-digit code was sent to the admin email. Enter it to continue.</p>
              </div>

              {error && (
                <div className="alert alert-error mb-4 rounded-2xl py-3">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
              {success && (
                <div className="alert alert-success mb-4 rounded-2xl py-3">
                  <span className="text-sm">{success}</span>
                </div>
              )}

              <form onSubmit={onOtpSubmit} className="space-y-5 sm:space-y-6">
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-semibold text-base-content">6-digit OTP code</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    placeholder="000000"
                    className="input input-bordered w-full text-center text-2xl tracking-[0.5rem] rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    required
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || otpCode.length !== 6}
                  className="btn btn-primary w-full rounded-2xl"
                >
                  {loading ? <span className="loading loading-spinner loading-sm" /> : "Verify & Sign In"}
                  {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
                </button>

                <button
                  type="button"
                  className="btn btn-ghost w-full rounded-2xl text-sm"
                  onClick={() => { setOtpStep(false); setOtpCode(""); setError(""); setSuccess(""); }}
                >
                  ← Back to login
                </button>
              </form>
            </div>
          ) : (
          <>
          <div className="mb-8 sm:mb-10">
            <h1 className="mb-3 font-display text-3xl font-bold text-base-content md:text-4xl">Welcome back</h1>
            <p className="text-base-content/60">Enter your details to access your travel plans.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5 sm:space-y-6">
            {/* Email Field */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold text-base-content">Email</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 w-5 h-5 text-base-content/40" />
                <input
                  type="email"
                  placeholder="name@example.com"
                  className="login-input input input-bordered w-full pl-12 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 bg-base-100/50 text-base-content placeholder:text-base-content/45"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold text-base-content">Password</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 w-5 h-5 text-base-content/40" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="login-input input input-bordered w-full pl-12 pr-12 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 bg-base-100/50 text-base-content placeholder:text-base-content/45"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3.5 text-base-content/40 hover:text-base-content transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="cursor-pointer flex items-center gap-2">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary checkbox-sm rounded-md"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="label-text font-medium text-base-content/70">Remember for 30 days</span>
              </label>
              <Link href="/forgot-password" className="login-link-accent text-sm font-bold text-primary hover:text-primary/80 transition-colors">
                Forgot password?
              </Link>
            </div>

            {/* Error & Success Messages */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 text-sm text-error bg-error/10 p-3 rounded-xl border border-error/20"
                >
                  <X className="w-4 h-4 shrink-0" />
                  {error}
                </motion.div>
              )}
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 text-sm text-success bg-success/10 p-3 rounded-xl border border-success/20"
                >
                  <ArrowRight className="w-4 h-4 shrink-0" />
                  {success}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Turnstile invisible bot protection — tourists never see this unless flagged as suspicious */}
            {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
              <Turnstile
                siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
                onSuccess={handleTurnstileSuccess}
                onError={handleTurnstileError}
                onExpire={handleTurnstileError}
                options={{ appearance: "interaction-only" }}
                className="hidden"
              />
            )}

            {/* Submit Button */}
            <button
              className="btn btn-primary w-full rounded-2xl h-12 text-base font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all font-display"
              type="submit"
              disabled={loading || !turnstileReady}
              title={!turnstileReady ? "Initializing bot protection..." : ""}
            >
              {loading ? <span className="loading loading-spinner loading-md"></span> : "Sign in"}
            </button>

            {/* Social Login Placeholders */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-base-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-base-100 text-base-content/40 font-medium">Or continue with</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              <button
                type="button"
                onClick={() => handleOAuthLogin("google")}
                disabled={oauthLoading !== null || loading}
                className="login-social-btn btn bg-base-100 border border-base-300/70 hover:bg-base-200 hover:border-base-300 rounded-xl h-11 font-medium normal-case flex items-center gap-2 text-base-content/70 hover:text-base-content transition-colors disabled:opacity-50"
              >
                {oauthLoading === "google" ? (
                  <span className="loading loading-spinner loading-sm"></span>
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M23.7663 12.2759C23.7663 11.4597 23.6997 10.6725 23.5607 9.91406H12.2402V14.4323H18.7214C18.4329 15.9189 17.5358 17.1824 16.1837 18.0699V21.1345H20.063C22.3331 19.06 23.7663 15.9818 23.7663 12.2759Z" fill="#4285F4" /><path d="M12.24 24.0008C15.4764 24.0008 18.2057 22.9382 20.1944 21.1345L16.1835 18.0699C15.1039 18.7997 13.7533 19.206 12.24 19.206C9.09635 19.206 6.43577 17.1121 5.48398 14.2886H1.47266V17.361C3.49852 21.3259 7.64166 24.0008 12.24 24.0008Z" fill="#34A853" /><path d="M5.48375 14.2891C5.23769 13.5654 5.09919 12.793 5.09919 12.0005C5.09919 11.208 5.23769 10.4357 5.48375 9.71189V6.63945H1.47242C0.665977 8.24355 0.207031 10.068 0.207031 12.0005C0.207031 13.9329 0.665977 15.7574 1.47242 17.3615L5.48375 14.2891Z" fill="#FBBC05" /><path d="M12.24 4.79373C14.0041 4.79373 15.5866 5.39704 16.8378 6.57467L20.2662 3.14629C18.2017 1.22941 15.4725 0 12.24 0C7.64166 0 3.49852 2.67484 1.47266 6.63945L5.48398 9.71189C6.43577 6.88844 9.09635 4.79373 12.24 4.79373Z" fill="#EA4335" /></svg>
                )}
                Google
              </button>
              <button
                type="button"
                onClick={() => handleOAuthLogin("facebook")}
                disabled={oauthLoading !== null || loading}
                className="login-social-btn btn bg-base-100 border border-base-300/70 hover:bg-base-200 hover:border-base-300 rounded-xl h-11 font-medium normal-case flex items-center gap-2 text-base-content/70 hover:text-base-content transition-colors disabled:opacity-50"
              >
                {oauthLoading === "facebook" ? (
                  <span className="loading loading-spinner loading-sm"></span>
                ) : (
                  <svg className="w-5 h-5 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.791-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
                )}
                Facebook
              </button>
            </div>
          </form>

          <p className="mt-7 text-center text-sm sm:mt-8">
            Don&apos;t have an account?{" "}
            <Link
              href={`/register${searchParamsHook.toString() ? `?${searchParamsHook.toString()}` : ''}`}
              className="login-link-accent text-primary font-bold hover:underline"
            >
              Create free account
            </Link>
          </p>
          </>
          )} {/* end otpStep ? ... : ... */}
          <MobilePoweredBy />
          <AuthPoweredBy className="hidden lg:block mt-6" />
        </div>

        {/* Guaranteed space between form card and bottom of the viewport */}
        <div className="h-10 w-full lg:hidden flex-shrink-0 invisible" />
        </div>

        <div className="absolute top-8 left-8 hidden lg:block">
          <Link href="/" className="relative block h-12 w-[185px]">
            <Image
              src="/images/logo1.webp"
              alt="Piyoway"
              fill
              className="navbar-logo-light object-contain object-left"
              priority
              unoptimized
            />
            <Image
              src="/images/logo2.webp"
              alt="Piyoway"
              fill
              className="navbar-logo-dark object-contain object-left"
              priority
              unoptimized
            />
          </Link>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="hidden lg:block relative bg-neutral">
        <AnimatePresence mode="wait">
          <motion.div
            key={bgImage.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            <Image
              src={bgImage.image}
              alt={bgImage.alt}
              fill
              className="login-hero-image object-cover opacity-80"
              priority
            />
          </motion.div>
        </AnimatePresence>
        <div className="login-hero-overlay absolute inset-0 bg-gradient-to-t from-neutral/90 via-neutral/40 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-16 text-white max-w-2xl">
          <div className="flex items-center gap-2 mb-6">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-primary bg-neutral overflow-hidden">
                  <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="User" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <span className="text-sm font-medium text-white/80 pl-2">Join 10,000+ travelers</span>
          </div>
          <blockquote className="font-display text-4xl font-bold leading-tight mb-4">
            &quot;Your ultimate guide to exploring the Wonder of Asia.&quot;
          </blockquote>
          <p className="text-lg text-white/70">
            Discover hidden gems, plan perfect itineraries, and connect with expert local guides.
          </p>
        </div>
      </div>

      {/* Admin Role Choice Modal */}
      <AnimatePresence>
        {showRoleModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-neutral/60 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="relative bg-base-100 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-base-300/60"
            >
              <div className="p-8 text-center">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Compass className="w-7 h-7 text-primary" />
                </div>
                <h2 className="text-2xl font-bold font-display text-base-content mb-2">Welcome back, Admin</h2>
                <p className="text-base-content/60 text-sm">Where would you like to go?</p>
              </div>

              <div className="px-8 pb-8 space-y-3">
                <button
                  onClick={() => { window.location.href = "/admin"; }}
                  className="w-full flex items-center gap-4 p-4 bg-primary/5 border border-primary/15 rounded-2xl hover:bg-primary/10 hover:border-primary/25 transition-all group text-left"
                >
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <LayoutDashboard className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-base-content">Admin Dashboard</p>
                    <p className="text-xs text-base-content/50 mt-0.5">Manage places, users, and reviews</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-primary/40 ml-auto group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => { window.location.href = "/"; }}
                  className="w-full flex items-center gap-4 p-4 bg-secondary/5 border border-secondary/15 rounded-2xl hover:bg-secondary/10 hover:border-secondary/25 transition-all group text-left"
                >
                  <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-base-content">Continue as Tourist</p>
                    <p className="text-xs text-base-content/50 mt-0.5">Browse destinations, plan trips</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-secondary/40 ml-auto group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
