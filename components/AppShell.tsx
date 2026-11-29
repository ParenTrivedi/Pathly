"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  LayoutDashboard,
  Map,
  ClipboardCheck,
  MessageSquare,
  UserPlus,
  Sparkles,
  Menu,
  X,
  Loader2,
  LogIn,
  LogOut,
  BookOpen,
  FileText,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  fetchActiveStudent,
  seedRahulDemo,
  signOutUser,
} from "@/lib/student-client";
import { StudentProfile } from "@/types";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/onboarding", label: "Personal Details", icon: UserPlus },
  { href: "/careers", label: "Career & Skill Gap", icon: Compass },
  { href: "/roadmap", label: "AI Roadmap & Projects", icon: Map },
  { href: "/practice", label: "Tutorials & Practice", icon: BookOpen },
  { href: "/assessment", label: "Skill Quiz", icon: ClipboardCheck },
  { href: "/resume", label: "ATS Resume & Scanner", icon: FileText },
  { href: "/mentor", label: "AI Mentor", icon: MessageSquare },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setAuthEmail(data?.user?.email ?? null);
    });
    fetchActiveStudent().then(setStudent);
  }, [pathname]);

  async function handleDemoSeed() {
    try {
      setSeeding(true);
      const seeded = await seedRahulDemo();
      setStudent(seeded);
      router.push("/dashboard");
      router.refresh();
    } finally {
      setSeeding(false);
    }
  }

  async function handleSignOut() {
    await signOutUser();
    setAuthEmail(null);
    setStudent(null);
    router.push("/login");
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <header className="md:hidden print:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 sticky top-0 z-30">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-indigo-600">
          <Sparkles className="w-5 h-5" />
          <span>PATHLY</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      <aside
        className={`${
          mobileOpen ? "block" : "hidden"
        } md:block print:hidden w-full md:w-64 bg-white border-r border-slate-200 md:min-h-screen flex-shrink-0 z-20`}
      >
        <div className="p-5 border-b border-slate-100 hidden md:flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <Link href="/" className="font-bold text-lg tracking-tight text-slate-900">
              PATHLY
            </Link>
            <p className="text-[11px] text-slate-500">AI Career Navigator</p>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-indigo-600" : "text-slate-400"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-4 mx-3 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          {student ? (
            <div className="space-y-1">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                Active Student
              </p>
              <p className="font-semibold text-sm text-slate-900 truncate">{student.name}</p>
              <p className="text-xs text-indigo-600 font-medium truncate">
                {student.target_career}
              </p>
              <p className="text-xs text-slate-500">
                {student.weekly_hours} hrs/wk • {student.target_weeks} wks
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-600">
                {authEmail
                  ? "Complete your personal details to get started:"
                  : "Sign in or load the Rahul demo preset:"}
              </p>
              <button
                onClick={handleDemoSeed}
                disabled={seeding}
                className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {seeding ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                Load Rahul Demo
              </button>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200">
            {authEmail ? (
              <div className="space-y-2">
                <p className="text-[11px] text-slate-500 truncate">{authEmail}</p>
                <button
                  onClick={handleSignOut}
                  className="w-full py-1.5 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="w-full py-1.5 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
    </div>
  );
}