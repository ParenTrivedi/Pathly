"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import {
  fetchActiveStudent,
  fetchStudentRoadmap,
  seedRahulDemo,
} from "@/lib/student-client";
import { CAREER_SKILL_CATALOG } from "@/lib/career-catalog";
import { RoadmapData, StudentProfile } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  Target,
  Clock,
  TrendingUp,
  Compass,
  Map,
  ClipboardCheck,
  MessageSquare,
  Sparkles,
  Loader2,
  ArrowRight,
  FolderGit2,
} from "lucide-react";

export default function DashboardPage() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  async function loadAll() {
    setLoading(true);
    const active = await fetchActiveStudent();
    setStudent(active);
    if (active?.id) {
      const rm = await fetchStudentRoadmap(active.id);
      setRoadmap(rm);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleDemo() {
    setSeeding(true);
    await seedRahulDemo();
    await loadAll();
    setSeeding(false);
  }

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64 text-slate-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          Loading your dashboard...
        </div>
      </AppShell>
    );
  }

  if (!student) {
    return (
      <AppShell>
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center max-w-xl mx-auto mt-8">
          <Sparkles className="w-10 h-10 text-indigo-600 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900">Welcome to PATHLY</h2>
          <p className="text-sm text-slate-600 mt-2 mb-6">
            Complete onboarding to get your AI career diagnosis and 12-week roadmap, or
            load Rahul&apos;s demo profile in one click.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/onboarding"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
            >
              Start Onboarding
            </Link>
            <button
              onClick={handleDemo}
              disabled={seeding}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold flex items-center justify-center gap-2"
            >
              {seeding && <Loader2 className="w-4 h-4 animate-spin" />}
              Load Rahul Demo
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  const benchmark =
    CAREER_SKILL_CATALOG[student.target_career] ||
    CAREER_SKILL_CATALOG["AI/ML Engineer"];

  const chartData = benchmark.map((req) => {
    const found = student.current_skills.find(
      (s) => s.name.toLowerCase() === req.name.toLowerCase()
    );
    return {
      skill: req.name.length > 13 ? req.name.slice(0, 13) + "…" : req.name,
      Current: found?.level ?? 20,
      Target: req.level,
    };
  });

  const avgSkill = Math.round(
    student.current_skills.reduce((acc, s) => acc + s.level, 0) /
      Math.max(1, student.current_skills.length)
  );

  const totalTasks =
    roadmap?.weeks.reduce((sum, w) => sum + w.tasks.length, 0) ?? 0;
  const completedTasks =
    roadmap?.weeks.reduce(
      (sum, w) => sum + w.tasks.filter((t) => t.completed).length,
      0
    ) ?? 0;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome back, {student.name}
            </h1>
            <p className="text-sm text-slate-600">
              {student.education} • Goal: <strong>{student.target_career}</strong>
            </p>
          </div>
          <Link
            href="/roadmap"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-2 self-start"
          >
            {roadmap ? "Continue Roadmap" : "Generate AI Roadmap"}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Target Role</span>
              <Target className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="text-lg font-bold text-slate-900 mt-2 truncate">
              {student.target_career}
            </p>
            <p className="text-xs text-slate-500 mt-1">{student.target_weeks}-week track</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Roadmap Progress</span>
              <Map className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">
              {roadmap?.progress_percent ?? 0}%
            </p>
            <div className="w-full h-2 bg-slate-100 rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${roadmap?.progress_percent ?? 0}%` }}
              />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Avg Skill Score</span>
              <TrendingUp className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">{avgSkill}%</p>
            <p className="text-xs text-slate-500 mt-1">
              {completedTasks}/{totalTasks} tasks completed
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Weekly Pace</span>
              <Clock className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">
              {student.weekly_hours} hrs
            </p>
            <p className="text-xs text-slate-500 mt-1">Committed per week</p>
          </div>
        </div>

        {/* Chart + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Skill Readiness vs. Target Benchmark
                </h2>
                <p className="text-xs text-slate-500">
                  Current proficiency compared against {student.target_career} expectations
                </p>
              </div>
              <Link
                href="/careers"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Full Analysis →
              </Link>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="skill" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Current" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Target" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h2 className="font-semibold text-slate-900 mb-2">Next Actions</h2>
            {[
              {
                href: "/careers",
                icon: Compass,
                title: "1. AI Career Discovery",
                desc: "View role match & skill gaps",
              },
              {
                href: "/roadmap",
                icon: Map,
                title: "2. 12-Week AI Roadmap",
                desc: "Generate & check off milestones",
              },
              {
                href: "/assessment",
                icon: ClipboardCheck,
                title: "3. 5-Question Skill Quiz",
                desc: "Calibrate your real skill score",
              },
              {
                href: "/mentor",
                icon: MessageSquare,
                title: "4. Ask AI Mentor",
                desc: "Get tailored weekly guidance",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition"
                >
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recommended Projects Preview */}
        {roadmap?.projects && roadmap.projects.length > 0 && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <FolderGit2 className="w-5 h-5 text-indigo-600" />
              <h2 className="font-semibold text-slate-900">
                Recommended Portfolio Projects
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {roadmap.projects.map((p) => (
                <div
                  key={p.title}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                    {p.difficulty}
                  </span>
                  <h3 className="font-semibold text-sm text-slate-900 mt-2">{p.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
