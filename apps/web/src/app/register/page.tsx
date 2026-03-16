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
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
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
  const [oauthLoading, setOauthLoading] = useState<"google" | "facebook" | null>(null);

  // Use a different scenic image for registration (e.g., Train or Tea)
  const bgImage = HERO_SLIDES[1]; // Index 1 is the Train image

  // Get API URL for OAuth (without /api/v1 prefix)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  // Check for OAuth error in URL params
  useEffect(() => {
    const errorParam = searchParamsHook.get("error");
    if (errorParam === "oauth_failed") {
      setError("OAuth registration failed. Please try again or use email/password.");
    }
  }, [searchParamsHook]);

  // Handle OAuth registration (same flow as login - backend handles new user creation)
  const handleOAuthRegister = (provider: "google" | "facebook") => {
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
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Side - Form */}
      <div className="flex flex-col justify-center px-8 sm:px-12 lg:px-20 xl:px-24 py-12 lg:py-0 relative">
        {/* Logo Mobile Only */}
        <div className="lg:hidden mb-8 flex items-center gap-2">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Compass className="w-6 h-6 text-primary" />
          </div>
          <span className="text-2xl font-display font-bold text-primary">Piyoway</span>
        </div>

        <div className="w-full max-w-md mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold font-display text-neutral mb-3">Create Account</h1>
            <p className="text-base-content/60">Start your journey to the Wonder of Asia.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            {/* Name Field */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold text-neutral">Full Name</span>
              </label>
              <div className="relative">
                <User className="absolute left-4 top-3.5 w-5 h-5 text-base-content/40" />
                <input
                  type="text"
                  placeholder="John Doe"
                  className="input input-bordered w-full pl-12 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 bg-base-100/50"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold text-neutral">Email</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 w-5 h-5 text-base-content/40" />
                <input
                  type="email"
                  placeholder="name@example.com"
                  className="input input-bordered w-full pl-12 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 bg-base-100/50"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Country Field */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold text-neutral">Country</span>
              </label>
              <div className="relative">
                <Globe className="absolute left-4 top-3.5 w-5 h-5 text-base-content/40" />
                <select
                  className="select select-bordered w-full pl-12 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 bg-base-100/50 appearance-none"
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
                  <span className="label-text font-semibold text-neutral">Password</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-5 h-5 text-base-content/40" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="input input-bordered w-full pl-12 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 bg-base-100/50"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>
              </div>
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-semibold text-neutral">Confirm</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-5 h-5 text-base-content/40" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="input input-bordered w-full pl-12 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 bg-base-100/50"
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
                I agree to the <Link href="/terms" className="text-primary hover:underline font-medium">Terms of Service</Link> and <Link href="/privacy" className="text-primary hover:underline font-medium">Privacy Policy</Link>.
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

            {/* Social Login Placeholders */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-base-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-base-content/40 font-medium">Or register with</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleOAuthRegister("google")}
                disabled={oauthLoading !== null || loading}
                className="btn bg-white border border-base-200 hover:bg-base-100 hover:border-base-300 rounded-xl h-11 font-medium normal-case flex items-center gap-2 text-base-content/70 hover:text-base-content transition-colors disabled:opacity-50"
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
                onClick={() => handleOAuthRegister("facebook")}
                disabled={oauthLoading !== null || loading}
                className="btn bg-white border border-base-200 hover:bg-base-100 hover:border-base-300 rounded-xl h-11 font-medium normal-case flex items-center gap-2 text-base-content/70 hover:text-base-content transition-colors disabled:opacity-50"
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

          <p className="mt-8 text-center text-sm">
            Already have an account?{" "}
            <Link
              href={`/login${searchParamsHook.toString() ? `?${searchParamsHook.toString()}` : ''}`}
              className="text-primary font-bold hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>

        <div className="absolute top-8 left-8 hidden lg:flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary transition-colors">
              <Compass className="w-5 h-5 text-primary group-hover:text-white transition-colors" />
            </div>
            <span className="text-xl font-display font-bold text-primary">Piyoway</span>
          </Link>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="hidden lg:block relative bg-neutral">
        <Image
          src={bgImage.image}
          alt={bgImage.alt}
          fill
          className="object-cover opacity-80"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral/90 via-neutral/40 to-transparent" />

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
