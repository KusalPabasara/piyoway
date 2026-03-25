"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState, Suspense, useEffect } from "react";
import { apiPost } from "../../lib/api-client";
import { Compass, Mail, Lock, Eye, EyeOff, User, ArrowRight, X, Globe } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { HERO_SLIDES } from "../../data";

type AuthResponse = {
  user: { id: string; email: string; role: string };
  accessToken: string;
  refreshToken: string;
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-base-100" />}>
      <RegisterForm />
    </Suspense>
  );
}

function RegisterForm() {
  const router = useRouter();
  const searchParamsHook = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(1);

  const bgImage = HERO_SLIDES[currentSlide];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!agreedToTerms) {
      setError("Please agree to the Terms of Service");
      return;
    }

    setLoading(true);

    try {
      const response = await apiPost<AuthResponse, { email: string; password: string; name?: string; country?: string }>("/auth/register", {
        email,
        password,
        name,
        ...(country && { country }),
      });

      localStorage.setItem("accessToken", response.data.accessToken);
      localStorage.setItem("refreshToken", response.data.refreshToken);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      document.cookie = `role=${response.data.user.role}; Path=/; Max-Age=86400; SameSite=Lax`;

      setSuccess("Account created successfully! Redirecting...");

      const searchParams = new URLSearchParams(window.location.search);
      const queryRedirect = searchParams.get('redirect');
      const sessionRedirect = sessionStorage.getItem('redirectAfterLogin');
      const redirectUrl = queryRedirect || sessionRedirect || null;
      if (sessionRedirect) sessionStorage.removeItem('redirectAfterLogin');

      setTimeout(() => {
        if (redirectUrl) {
          window.location.href = redirectUrl;
        } else {
          window.location.href = (response.data.user.role === "ADMIN" || response.data.user.role === "SUPERADMIN") ? "/admin" : "/profile";
        }
      }, 800);

    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="register-page min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-base-100 text-base-content">
      {/* Left Side - Form */}
      <div className="flex flex-col justify-center px-8 sm:px-12 lg:px-20 xl:px-24 py-12 lg:py-0 relative">
        {/* Logo Mobile Only */}
        <div className="lg:hidden mb-8">
          <Link href="/" className="relative block h-12 w-[170px]">
            <Image
              src="/images/logo1.png"
              alt="Piyoway"
              fill
              className="navbar-logo-light object-contain object-left"
              priority
            />
            <Image
              src="/images/logo2.png"
              alt="Piyoway"
              fill
              className="navbar-logo-dark object-contain object-left"
              priority
            />
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto lg:mt-26">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold font-display text-base-content mb-3">Create Account</h1>
            <p className="text-base-content/60">Start your journey to the Wonder of Asia.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            {/* Name Field */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold text-base-content">Full Name</span>
              </label>
              <div className="relative">
                <User className="absolute left-4 top-3.5 w-5 h-5 text-base-content/40" />
                <input
                  type="text"
                  placeholder="John Doe"
                  className="login-input input input-bordered w-full pl-12 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 bg-base-100/50 text-base-content placeholder:text-base-content/45"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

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

            {/* Country Field */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold text-base-content">Country</span>
              </label>
              <div className="relative">
                <Globe className="absolute left-4 top-3.5 w-5 h-5 text-base-content/40" />
                <select
                  className="login-input select select-bordered w-full pl-12 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 bg-base-100/50 appearance-none text-base-content"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                >
                  <option value="">Select your country</option>
                  <option value="Sri Lanka">Sri Lanka</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="United States">United States</option>
                  <option value="Australia">Australia</option>
                  <option value="Canada">Canada</option>
                  <option value="Germany">Germany</option>
                  <option value="France">France</option>
                  <option value="India">India</option>
                  <option value="Japan">Japan</option>
                  <option value="China">China</option>
                  <option value="South Korea">South Korea</option>
                  <option value="Netherlands">Netherlands</option>
                  <option value="Russia">Russia</option>
                  <option value="Italy">Italy</option>
                  <option value="Spain">Spain</option>
                  <option value="Brazil">Brazil</option>
                  <option value="Singapore">Singapore</option>
                  <option value="Malaysia">Malaysia</option>
                  <option value="Thailand">Thailand</option>
                  <option value="New Zealand">New Zealand</option>
                  <option value="South Africa">South Africa</option>
                  <option value="UAE">UAE</option>
                  <option value="Saudi Arabia">Saudi Arabia</option>
                  <option value="Maldives">Maldives</option>
                </select>
              </div>
            </div>

            {/* Password Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-semibold text-base-content">Password</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-5 h-5 text-base-content/40" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="login-input input input-bordered w-full pl-12 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 bg-base-100/50 text-base-content placeholder:text-base-content/45"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>
              </div>
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-semibold text-base-content">Confirm</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-5 h-5 text-base-content/40" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="login-input input input-bordered w-full pl-12 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 bg-base-100/50 text-base-content placeholder:text-base-content/45"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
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
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start gap-3 mt-2">
              <div className="pt-0.5">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary checkbox-sm rounded-md"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                />
              </div>
              <span className="text-sm text-base-content/70">
                I agree to the <Link href="/terms" className="login-link-accent text-primary hover:underline font-medium">Terms of Service</Link> and <Link href="/privacy" className="login-link-accent text-primary hover:underline font-medium">Privacy Policy</Link>.
              </span>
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

            {/* Submit Button */}
            <button
              className="btn btn-primary w-full rounded-2xl h-12 text-base font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all font-display mt-2"
              type="submit"
              disabled={loading}
            >
              {loading ? <span className="loading loading-spinner loading-md"></span> : "Create Account"}
            </button>

          </form>

          <p className="mt-8 text-center text-sm">
            Already have an account?{" "}
            <Link
              href={`/login${searchParamsHook.toString() ? `?${searchParamsHook.toString()}` : ''}`}
              className="login-link-accent text-primary font-bold hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>

        <div className="absolute top-8 left-8 hidden lg:block">
          <Link href="/" className="relative block h-12 w-[185px]">
            <Image
              src="/images/logo1.png"
              alt="Piyoway"
              fill
              className="navbar-logo-light object-contain object-left"
              priority
            />
            <Image
              src="/images/logo2.png"
              alt="Piyoway"
              fill
              className="navbar-logo-dark object-contain object-left"
              priority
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
              {[4, 5, 6].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-primary bg-neutral overflow-hidden">
                  <img src={`https://i.pravatar.cc/100?img=${i + 14}`} alt="User" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <span className="text-sm font-medium text-white/80 pl-2">Rated 4.9/5 by travelers</span>
          </div>
          <blockquote className="font-display text-4xl font-bold leading-tight mb-4">
            &quot;The most engaging way to plan your Sri Lankan adventure.&quot;
          </blockquote>
          <p className="text-lg text-white/70">
            Join our community to access exclusive guides, offline maps, and personalized recommendations.
          </p>
        </div>
      </div>
    </main>
  );
}
