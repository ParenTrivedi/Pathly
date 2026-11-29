"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  ArrowRight,
  Compass,
  Map,
  TrendingUp,
  MessageSquare,
  Loader2,
} from "lucide-react";
import { seedRahulDemo } from "@/lib/student-client";

export default function LandingPage() {
  const router = useRouter();
  const [loadingDemo, setLoadingDemo] = useState(false);

  async function handleStartDemo() {
    try {
      setLoadingDemo(true);
      await seedRahulDemo();
      router.push("/dashboard");
    } finally {
      setLoadingDemo(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
      <header className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-xl text-slate-900">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          PATHLY
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-2"
          >
            Dashboard
          </Link>
          <Link
            href="/login"
            className="text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl transition"
          >
            Sign In / Register
          </Link>
        </div>
      </header>

      <section className="max-w-4xl mx-auto px-6 pt-16 pb-12 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          For Every Engineering Branch • Powered by Gemini AI + Supabase
        </span>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
          Turn Career Confusion Into a{" "}
          <span className="text-indigo-600">Personalized 12-Week Roadmap</span>
        </h1>

        <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
          Whether you are in CSE, ECE, EEE, Mechanical, Civil, Chemical, or Aerospace —
          PATHLY analyzes your skills, finds gaps, builds a week-by-week plan, and mentors
          you until you are internship-ready.
        </p>

        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/login"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center justify-center gap-2 shadow-sm transition"
          >
            Sign Up with Google or Email
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            onClick={handleStartDemo}
            disabled={loadingDemo}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 text-slate-800 font-semibold flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-60"
          >
            {loadingDemo ? (
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
            ) : (
              <Sparkles className="w-4 h-4 text-indigo-600" />
            )}
            Launch Demo (Rahul — CS 2nd Yr)
          </button>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            icon: Compass,
            title: "AI Career Discovery",
            desc: "Compare 25+ engineering career paths with match scores.",
          },
          {
            icon: TrendingUp,
            title: "Skill Gap Analysis",
            desc: "Visualize exactly where you stand vs. internship expectations.",
          },
          {
            icon: Map,
            title: "Weekly AI Roadmap",
            desc: "Actionable weekly milestones, resources, and 3 portfolio projects.",
          },
          {
            icon: MessageSquare,
            title: "Context-Aware Mentor",
            desc: "Ask questions anytime based on your actual progress and weak spots.",
          },
        ].map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.title}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-900">{f.title}</h3>
              <p className="text-sm text-slate-600 mt-1.5">{f.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}