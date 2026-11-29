"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { fetchActiveStudent, seedRahulDemo } from "@/lib/student-client";
import { QuizQuestion, SkillLevel, StudentProfile } from "@/types";
import {
  ClipboardCheck,
  Loader2,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from "lucide-react";

interface AssessmentBreakdown {
  id: string;
  skill: string;
  question: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export default function AssessmentPage() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    correctCount: number;
    total: number;
    breakdown: AssessmentBreakdown[];
    updatedSkills: SkillLevel[];
  } | null>(null);

  async function loadQuiz(studentId: string) {
    setLoading(true);
    setResult(null);
    const res = await fetch("/api/assessment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId }),
    });
    const json = await res.json();
    const qs = (json.questions || []) as QuizQuestion[];
    setQuestions(qs);
    setAnswers(new Array(qs.length).fill(-1));
    setLoading(false);
  }

  useEffect(() => {
    async function init() {
      let active = await fetchActiveStudent();
      if (!active) active = await seedRahulDemo();
      setStudent(active);
      if (active.id) {
        await loadQuiz(active.id);
      }
    }
    init();
  }, []);

  async function handleSubmit() {
    if (!student?.id) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/assessment", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          targetCareer: student.target_career,
          questions,
          answers,
        }),
      });
      const json = await res.json();
      setResult(json);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              5-Question Skill Assessment
            </h1>
            <p className="text-sm text-slate-600">
              Calibrate your actual readiness for {student?.target_career}.
            </p>
          </div>
          {student?.id && (
            <button
              onClick={() => loadQuiz(student.id!)}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              New Quiz
            </button>
          )}
        </div>

        {loading ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
            <Loader2 className="w-7 h-7 animate-spin text-indigo-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">
              Generating tailored diagnostic questions...
            </p>
          </div>
        ) : result ? (
          <div className="space-y-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
              <ClipboardCheck className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
              <p className="text-3xl font-extrabold text-slate-900">{result.score}%</p>
              <p className="text-sm text-slate-600 mt-1">
                You answered {result.correctCount} out of {result.total} correctly. Your
                profile skill scores have been updated in Supabase!
              </p>
            </div>

            {result.breakdown.map((b, i) => (
              <div
                key={b.id}
                className={`p-5 rounded-2xl border bg-white ${
                  b.isCorrect ? "border-emerald-200" : "border-amber-200"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {b.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="text-[11px] font-semibold text-indigo-600">
                      Q{i + 1} • {b.skill}
                    </span>
                    <p className="font-semibold text-sm text-slate-900 mt-0.5">
                      {b.question}
                    </p>
                    <p className="text-xs text-slate-600 mt-2">{b.explanation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, qIdx) => (
              <div
                key={q.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"
              >
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                  Question {qIdx + 1} • {q.skill}
                </span>
                <p className="font-semibold text-slate-900 mt-2.5 mb-3">{q.question}</p>
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const checked = answers[qIdx] === oIdx;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => {
                          const next = [...answers];
                          next[qIdx] = oIdx;
                          setAnswers(next);
                        }}
                        className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition ${
                          checked
                            ? "border-indigo-600 bg-indigo-50 text-indigo-900 font-medium"
                            : "border-slate-200 hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <button
              onClick={handleSubmit}
              disabled={submitting || answers.some((a) => a === -1)}
              className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit & Update Skill Scores
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
