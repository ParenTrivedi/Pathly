"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { fetchStudentByUserId, seedRahulDemo } from "@/lib/student-client";
import {
  Sparkles,
  Mail,
  Lock,
  Loader2,
  ArrowRight,
  KeyRound,
  RefreshCw,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 6-digit OTP verification state (signup only)
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [challengeToken, setChallengeToken] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    async function checkExistingSession() {
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        const existingProfile = await fetchStudentByUserId(data.user.id);
        router.replace(existingProfile ? "/dashboard" : "/onboarding");
      }
    }
    checkExistingSession();
  }, [router]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  async function requestNewOtp() {
    const res = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }),
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Failed to send 6-digit code");
    }
    setChallengeToken(json.challengeToken);
    setResendCooldown(30);
    setDevOtpHint(json.devOtp ?? null);
    return json;
  }

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim() || password.length < 6) {
      setError("Enter a valid email and password (minimum 6 characters).");
      return;
    }

    try {
      setLoading(true);

      if (mode === "signup") {
        // Step 1 of Signup: Send 6-digit OTP WITHOUT storing anything in DB yet
        const res = await requestNewOtp();
        setOtpStep(true);
        setOtpCode("");
        setNotice(
          res.emailSent
            ? `We sent a 6-digit code to ${email.trim()}.`
            : `6-digit code generated for ${email.trim()} (check server console or preview below).`
        );
      } else {
        const { data, error: signInErr } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (signInErr) throw signInErr;

        if (data.user) {
          const existingProfile = await fetchStudentByUserId(data.user.id);
          router.push(existingProfile ? "/dashboard" : "/onboarding");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtpAndCreateAccount(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");

    const cleanedOtp = otpCode.replace(/\D/g, "");
    if (cleanedOtp.length !== 6) {
      setError("Please enter the full 6-digit code.");
      return;
    }

    try {
      setLoading(true);

      // 1. Verify 6-digit OTP first
      const verifyRes = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          otp: cleanedOtp,
          challengeToken,
        }),
      });
      const verifyJson = await verifyRes.json();
      if (!verifyRes.ok || !verifyJson.verified) {
        throw new Error(verifyJson.error || "Invalid 6-digit code");
      }

      // 2. ONLY AFTER OTP succeeds -> store account in Supabase
      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (signUpErr) throw signUpErr;

      if (!data.session) {
        setError(
          "Turn OFF 'Confirm email' in Supabase Auth → Providers → Email so verified OTP users log in immediately."
        );
        return;
      }

      router.push("/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (resendCooldown > 0 || resending) return;
    setError("");
    setNotice("");
    try {
      setResending(true);
      const res = await requestNewOtp();
      setOtpCode("");
      setNotice(
        res.emailSent
          ? `A new 6-digit code was sent to ${email.trim()}. Previous codes are now invalid.`
          : `New 6-digit code generated for ${email.trim()}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend code");
    } finally {
      setResending(false);
    }
  }

  async function handleGoogleLogin() {
    try {
      setGoogleLoading(true);
      setError("");
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (oauthErr) throw oauthErr;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google login failed");
      setGoogleLoading(false);
    }
  }

  async function handleDemoMode() {
    try {
      setDemoLoading(true);
      await seedRahulDemo();
      router.push("/dashboard");
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 flex flex-col justify-center px-4 py-10">
      <div className="max-w-md w-full mx-auto">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 font-bold text-2xl text-slate-900 mb-6"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          PATHLY
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          {!isSupabaseConfigured && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
              Supabase env vars not detected. Add NEXT_PUBLIC_SUPABASE_URL and
              NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local and restart npm run dev.
            </div>
          )}

          <div className="text-center">
            <h1 className="text-xl font-bold text-slate-900">
              {otpStep
                ? "Enter 6-Digit Verification Code"
                : mode === "signin"
                ? "Welcome back"
                : "Create your student account"}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {otpStep
                ? `Your email will only be saved after you enter the 6-digit code sent to ${email}`
                : mode === "signin"
                ? "Sign in to view your personalized engineering roadmap"
                : "Verify your email with a 6-digit OTP, then fill out your course & year"}
            </p>
          </div>

          {!otpStep && (
            <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError("");
                  setNotice("");
                }}
                className={`py-2 rounded-lg transition ${
                  mode === "signin"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError("");
                  setNotice("");
                }}
                className={`py-2 rounded-lg transition ${
                  mode === "signup"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}
          {notice && (
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-medium">
              {notice}
            </div>
          )}
          {devOtpHint && otpStep && (
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs">
              <strong>Dev Mode Preview (no RESEND_API_KEY set):</strong> Your 6-digit
              code is <span className="font-mono font-bold text-sm">{devOtpHint}</span>
            </div>
          )}

          {otpStep ? (
            <form onSubmit={handleVerifyOtpAndCreateAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  6-Digit OTP Code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) =>
                      setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-center text-lg font-mono font-bold tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Verify Code & Create Account
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep(false);
                    setError("");
                    setNotice("");
                    setDevOtpHint(null);
                  }}
                  className="text-slate-500 hover:text-slate-800 font-medium"
                >
                  ← Change Email
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || resending}
                  className="text-indigo-600 hover:text-indigo-700 font-semibold inline-flex items-center gap-1 disabled:text-slate-400"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`}
                  />
                  {resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : "Resend New Code"}
                </button>
              </div>
            </form>
          ) : (
            <>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2.5 transition disabled:opacity-60"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                )}
                Continue with Google
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                  or with email
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@college.edu"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {mode === "signin"
                    ? "Sign In"
                    : "Send 6-Digit Verification Code"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          )}

          <div className="pt-2 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={handleDemoMode}
              disabled={demoLoading}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1.5"
            >
              {demoLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              Skip Login & Launch Rahul Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}