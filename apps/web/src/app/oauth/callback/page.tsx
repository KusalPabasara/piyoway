"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Compass } from "lucide-react";

function OAuthCallbackContent() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("Processing...");
  const processedRef = useRef(false);

  useEffect(() => {
    // Prevent double processing
    if (processedRef.current) return;
    processedRef.current = true;

    const handleCallback = () => {
      try {
        console.log("[OAuth Callback] Processing...");

        // Check for error first
        const errorParam = searchParams.get("error");
        if (errorParam) {
          console.log("[OAuth Callback] Error param found:", errorParam);
          setError("OAuth login failed. Please try again.");
          setTimeout(() => {
            window.location.href = "/login?error=oauth_failed";
          }, 2000);
          return;
        }

        // Get auth data from URL params
        const accessToken = searchParams.get("accessToken");
        const refreshToken = searchParams.get("refreshToken");
        const userParam = searchParams.get("user");

        console.log("[OAuth Callback] Tokens received:", {
          hasAccessToken: !!accessToken,
          hasRefreshToken: !!refreshToken,
          hasUser: !!userParam,
        });

        if (!accessToken || !refreshToken || !userParam) {
          setError("Missing authentication data. Please try again.");
          setTimeout(() => {
            window.location.href = "/login?error=oauth_failed";
          }, 2000);
          return;
        }

        // Parse user data
        const user = JSON.parse(decodeURIComponent(userParam));
        console.log("[OAuth Callback] User parsed:", user.email);

        // Store tokens in localStorage (directly, not via context to avoid re-renders)
        setStatus("Saving credentials...");
        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
        localStorage.setItem("user", JSON.stringify(user));
        document.cookie = `role=${user.role}; Path=/; Max-Age=86400; SameSite=Lax`;

        console.log("[OAuth Callback] Credentials saved");

        // Check for stored redirect URL
        const sessionRedirect = sessionStorage.getItem("redirectAfterLogin");
        if (sessionRedirect) {
          sessionStorage.removeItem("redirectAfterLogin");
          console.log("[OAuth Callback] Redirecting to:", sessionRedirect);
          setStatus("Redirecting...");
          window.location.href = sessionRedirect;
          return;
        }

        // Redirect based on role
        const redirectUrl = (user.role === "ADMIN" || user.role === "SUPERADMIN") ? "/admin" : "/";
        console.log("[OAuth Callback] Redirecting to:", redirectUrl);
        setStatus("Redirecting...");
        window.location.href = redirectUrl;

      } catch (err) {
        console.error("[OAuth Callback] Error:", err);
        setError("Failed to process login. Please try again.");
        setTimeout(() => {
          window.location.href = "/login?error=oauth_failed";
        }, 2000);
      }
    };

    // Small delay to ensure page is ready
    setTimeout(handleCallback, 100);
  }, [searchParams]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Compass className="w-8 h-8 text-primary animate-pulse" />
        </div>

        {error ? (
          <>
            <h1 className="text-2xl font-bold font-display text-error mb-2">Login Failed</h1>
            <p className="text-base-content/60">{error}</p>
            <p className="text-sm text-base-content/40 mt-2">Redirecting to login...</p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold font-display text-neutral mb-2">Signing you in...</h1>
            <p className="text-base-content/60">{status}</p>
            <div className="mt-6">
              <span className="loading loading-spinner loading-lg text-primary"></span>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-white">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Compass className="w-8 h-8 text-primary animate-pulse" />
            </div>
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        </main>
      }
    >
      <OAuthCallbackContent />
    </Suspense>
  );
}
