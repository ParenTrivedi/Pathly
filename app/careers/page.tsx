"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { fetchActiveStudent, seedRahulDemo } from "@/lib/student-client";
import { CareerRecommendation, StudentProfile } from "@/types";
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
  Sparkles,
  Loader2,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

export default function CareersPage() {
  const router = useRouter();
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [analysis, setAnalysis] = useState<{
    summary: string;
    recommendations: CareerRecommendation[];
  } | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  async function runAnalysis(studentId: string) {
    setAnalyzing(true);
    try {
      const res = await fetch("/api/career", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId }),
      });
      const json = await res.json();
      if (json.analysis) {
        setAnalysis(json.analysis);
      }
    } finally {
      setAnalyzing(false);
    }
  }

  useEffect(() => {
    async function init() {
      setLoading(true);
      let active = await fetchActiveStudent();
      if (!active) {
        active = await seedRahulDemo();
      }
      setStudent(active);
      if (active.ai_career_analysis) {
        setAnalysis(active.ai_career_analysis);
      } else if (active.id) {
        await runAnalysis(active.id);
      }
      setLoading(false);
    }
    init();
  }, []);

  async function chooseCareerAndContinue(careerTitle: string) {
    if (!student?.id) return;
    await fetch("/api/student", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: student.id, target_career: careerTitle }),
    });
    router.push("/roadmap");
  }

  const selectedCareer = analysis?.recommendations[selectedIndex];
  const gapChartData =
    selectedCareer?.requiredSkills.map((req) => {
      const current =
        student?.current_skills.find(
          (s) => s.name.toLowerCase() === req.name.toLowerCase()
        )?.level ?? 20;
      return {
        skill: req.name.length > 14 ? req.name.slice(0, 14) + "…" : req.name,
        You: current,
        Required: req.level,
      };
    }) || [];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              AI Career Discovery & Skill Gap
            </h1>
            <p className="text-sm text-slate-600">
              Gemini analyzes your profile against industry skill benchmarks.
            </p>
          </div>
          {student?.id && (
            <button
              onClick={() => runAnalysis(student.id!)}
              disabled={analyzing}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium flex items-center gap-2 self-start"
            >
              <RefreshCw className={`w-4 h-4 ${analyzing ? "animate-spin" : ""}`} />
              Re-run AI Analysis
            </button>
          )}
        </div>

        {loading || analyzing ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-3" />
            <p className="font-semibold text-slate-900">
              Evaluating career matches & skill gaps...
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Analyzing {student?.name || "student"}&apos;s profile with Gemini AI
            </p>
          </div>
        ) : analysis ? (
          <>
            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                  AI Counselor Summary
                </p>
                <p className="text-sm text-slate-800 mt-1">{analysis.summary}</p>
              </div>
            </div>

            {/* Career Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {analysis.recommendations.map((rec, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={rec.title}
                    onClick={() => setSelectedIndex(idx)}
                    className={`text-left p-5 rounded-2xl border transition ${
                      isSelected
                        ? "bg-white border-indigo-500 ring-2 ring-indigo-100 shadow-sm"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                        {rec.matchScore}% Match
                      </span>
                      <span className="text-xs text-slate-500">
                        ~{rec.estimatedWeeks} wks
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-lg">{rec.title}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {rec.whyItFits}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Skill Gap Breakdown */}
            {selectedCareer && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Skill Gap Analysis: {selectedCareer.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Compare your current scores against role readiness benchmarks
                    </p>
                  </div>
                  <button
                    onClick={() => chooseCareerAndContinue(selectedCareer.title)}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-2 self-start"
                  >
                    Build {selectedCareer.title} Roadmap
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={gapChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="skill" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="You" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Required" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
                    <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm mb-2">
                      <AlertCircle className="w-4 h-4" />
                      Priority Skill Gaps to Close
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedCareer.missingSkills.length > 0 ? (
                        selectedCareer.missingSkills.map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-xs font-medium text-amber-900"
                          >
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-600">
                          No major gaps detected!
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm mb-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Readiness Timeline
                    </div>
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      At <strong>{student?.weekly_hours} hours/week</strong>, you can bridge
                      these gaps and finish 3 portfolio projects in{" "}
                      <strong>{student?.target_weeks} weeks</strong>.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
