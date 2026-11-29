"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import {
  CAREER_OPTIONS,
  CAREER_SKILL_CATALOG,
  DEGREE_PROGRAMS,
  ENGINEERING_COURSES,
  RAHUL_DEMO_PROFILE,
} from "@/lib/career-catalog";
import { supabase } from "@/lib/supabase";
import { setSavedStudentId } from "@/lib/student-client";
import { SkillLevel } from "@/types";
import {
  Sparkles,
  ArrowRight,
  Loader2,
  Plus,
  X,
  GraduationCap,
  UserCheck,
  Award,
} from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [degreeId, setDegreeId] = useState<string>("btech");
  const [courseId, setCourseId] = useState<string>("cse");
  const [studyYear, setStudyYear] = useState<string>("2nd Year");
  const [showAllCareers, setShowAllCareers] = useState<boolean>(false);

  const [interestInput, setInterestInput] = useState("");
  const [interests, setInterests] = useState<string[]>(
    ENGINEERING_COURSES[0].defaultInterests
  );
  const [targetCareer, setTargetCareer] = useState<string>("AI/ML Engineer");
  const [weeklyHours, setWeeklyHours] = useState<number>(10);
  const [targetWeeks, setTargetWeeks] = useState<number>(12);
  const [skills, setSkills] = useState<SkillLevel[]>(
    CAREER_SKILL_CATALOG["AI/ML Engineer"].map((s) => ({ ...s, level: 30 }))
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setAuthUserId(data.user.id);
        setAuthEmail(data.user.email ?? null);
        const fullName =
          data.user.user_metadata?.full_name || data.user.user_metadata?.name;
        if (fullName) {
          setName((prev) => prev || fullName);
        }
      }
    });
  }, []);

  const activeDegree =
    DEGREE_PROGRAMS.find((d) => d.id === degreeId) || DEGREE_PROGRAMS[1];
  const activeCourse =
    ENGINEERING_COURSES.find((c) => c.id === courseId) || ENGINEERING_COURSES[0];
  const availableCareers = showAllCareers ? CAREER_OPTIONS : activeCourse.careers;

  function handleDegreeChange(nextDegreeId: string) {
    setDegreeId(nextDegreeId);
    const found =
      DEGREE_PROGRAMS.find((d) => d.id === nextDegreeId) || DEGREE_PROGRAMS[1];
    setStudyYear(found.years[0]);
  }

  function handleCourseChange(nextCourseId: string) {
    setCourseId(nextCourseId);
    const found =
      ENGINEERING_COURSES.find((c) => c.id === nextCourseId) ||
      ENGINEERING_COURSES[0];
    setInterests(found.defaultInterests);
    handleCareerChange(found.careers[0]);
  }

  function handleCareerChange(career: string) {
    setTargetCareer(career);
    const template = CAREER_SKILL_CATALOG[career];
    if (template) {
      setSkills(template.map((s) => ({ name: s.name, level: 30 })));
    }
  }

  function fillRahulPreset() {
    setName(RAHUL_DEMO_PROFILE.name);
    setDegreeId("btech");
    setCourseId("cse");
    setStudyYear("2nd Year");
    setShowAllCareers(false);
    setInterests(RAHUL_DEMO_PROFILE.interests);
    setTargetCareer(RAHUL_DEMO_PROFILE.target_career);
    setWeeklyHours(RAHUL_DEMO_PROFILE.weekly_hours);
    setTargetWeeks(RAHUL_DEMO_PROFILE.target_weeks);
    setSkills(RAHUL_DEMO_PROFILE.current_skills);
  }

  function addInterest() {
    const trimmed = interestInput.trim();
    if (trimmed && !interests.includes(trimmed)) {
      setInterests([...interests, trimmed]);
      setInterestInput("");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name (or click Pre-fill Rahul Demo).");
      return;
    }

    const educationLabel = `${activeDegree.shortLabel} — ${activeCourse.shortName} (${studyYear})`;

    try {
      setSubmitting(true);
      setError("");
      const res = await fetch("/api/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: authUserId,
          email: authEmail,
          name: name.trim(),
          education: educationLabel,
          interests,
          current_skills: skills,
          target_career: targetCareer,
          weekly_hours: weeklyHours,
          target_weeks: targetWeeks,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.student?.id) {
        throw new Error(json.error || "Could not save profile");
      }
      setSavedStudentId(json.student.id);
      router.push("/careers");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Personal Details & Engineering Profile
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Supports Diploma (after 10th), B.Tech/B.E., BS, and M.Tech/M.E./MS across all branches.
            </p>
          </div>
          <button
            type="button"
            onClick={fillRahulPreset}
            className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center gap-1.5 self-start"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Pre-fill Rahul (Demo)
          </button>
        </div>

        {authEmail && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            Signed in as <strong>{authEmail}</strong> — complete your details below to begin.
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-sm"
        >
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>
          )}

          {/* Name & Degree Program */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Ananya Verma / Rahul Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-indigo-600" />
                Program / Degree Level
              </label>
              <select
                value={degreeId}
                onChange={(e) => handleDegreeChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {DEGREE_PROGRAMS.map((deg) => (
                  <option key={deg.id} value={deg.id}>
                    {deg.label}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 mt-1">{activeDegree.description}</p>
            </div>
          </div>

          {/* Engineering Course / Branch & Year */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                Engineering Branch / Specialization
              </label>
              <select
                value={courseId}
                onChange={(e) => handleCourseChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {ENGINEERING_COURSES.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Year of Study
              </label>
              <select
                value={studyYear}
                onChange={(e) => setStudyYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {activeDegree.years.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Target Career & Schedule */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-slate-700">
                  Target Career Path
                </label>
                <button
                  type="button"
                  onClick={() => setShowAllCareers(!showAllCareers)}
                  className="text-[11px] font-semibold text-indigo-600 hover:underline"
                >
                  {showAllCareers ? "Branch Only" : "Show All 25 Paths"}
                </button>
              </div>
              <select
                value={targetCareer}
                onChange={(e) => handleCareerChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {availableCareers.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Weekly Hours ({weeklyHours} hrs/wk)
              </label>
              <input
                type="number"
                min={3}
                max={40}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Target Duration
              </label>
              <select
                value={targetWeeks}
                onChange={(e) => setTargetWeeks(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value={8}>8 Weeks (Sprint)</option>
                <option value={12}>12 Weeks (Standard)</option>
              </select>
            </div>
          </div>

          {/* Interests */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Interests & Technical Focus
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addInterest();
                  }
                }}
                placeholder="Add an interest (e.g., Robotics, VLSI, Structural BIM)"
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <button
                type="button"
                onClick={addInterest}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {interests.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => setInterests(interests.filter((i) => i !== tag))}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Dynamic Skill Sliders */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-3">
              Rate Your Current Skills for{" "}
              <span className="text-indigo-600">{targetCareer}</span> (0 – 100)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skills.map((skill, idx) => (
                <div
                  key={skill.name}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span className="text-slate-700">{skill.name}</span>
                    <span className="text-indigo-600 font-semibold">{skill.level}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={skill.level}
                    onChange={(e) => {
                      const next = [...skills];
                      next[idx] = { ...skill, level: Number(e.target.value) };
                      setSkills(next);
                    }}
                    className="w-full accent-indigo-600"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving Details to Supabase...
              </>
            ) : (
              <>
                Save & Analyze Career Fit
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </AppShell>
  );
}