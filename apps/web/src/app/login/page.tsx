"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { apiPost } from "../../lib/api-client";

type AuthResponse = {
  user: { id: string; email: string; role: string };
  accessToken: string;
  refreshToken: string;
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await apiPost<AuthResponse, { email: string; password: string }>("/auth/login", {
        email,
        password
      });

      localStorage.setItem("accessToken", response.data.accessToken);
      localStorage.setItem("refreshToken", response.data.refreshToken);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      document.cookie = `role=${response.data.user.role}; Path=/; Max-Age=86400; SameSite=Lax`;

      setSuccess("Login successful. Tokens saved in local storage for development.");
      router.push(response.data.user.role === "ADMIN" ? "/admin" : "/pois");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-base-100 text-base-content">
      <section className="mx-auto max-w-md px-6 py-14">
        <h1 className="text-3xl font-bold">Login</h1>
        <p className="mt-2 text-base-content/75">Access your account to generate and save itineraries.</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-box border border-base-300 bg-base-200 p-6">
          <label className="form-control w-full">
            <span className="label-text mb-1">Email</span>
            <input
              className="input input-bordered w-full"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="form-control w-full">
            <span className="label-text mb-1">Password</span>
            <input
              className="input input-bordered w-full"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </label>

          {error ? <p className="text-sm text-error">{error}</p> : null}
          {success ? <p className="text-sm text-success">{success}</p> : null}

          <button className="btn btn-primary w-full" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-4 text-sm text-base-content/80">
          New user? <Link className="link link-primary" href="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
