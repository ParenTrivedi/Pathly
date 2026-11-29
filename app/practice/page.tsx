"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { fetchActiveStudent, seedRahulDemo } from "@/lib/student-client";
import {
  ProjectDifficulty,
  QuizQuestion,
  StudentProfile,
  TutorialItem,
} from "@/types";
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink,
  Trophy,
  Sparkles,
} from "lucide-react";

const LEVELS: ProjectDifficulty[] = ["Easy", "Medium", "Hard", "Expert"];

export default function PracticePage() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [difficulty, setDifficulty] = useState<ProjectDifficulty>("Easy");
  const [tutorials, setTutorials] = useState<TutorialItem[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadPractice(studentId: string, level: ProjectDifficulty) {
    setLoading(true);
    setSubmitted(false);
    try {
      const res = await fetch("/api/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, difficulty: level }),
      });
      const json = await res.json();
      setTutorials(json.tutorials || []);
      const qs = (json.questions || []) as QuizQuestion[];
      setQuestions(qs);
      setAnswers(new Array(qs.length).fill(-1));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function init() {
      let active = await fetchActiveStudent();
      if (!active) active = await seedRahulDemo();
      setStudent(active);
      if (active.id) {
        await loadPractice(active.id, "Easy");
      }
    }
    init();
  }, []);

  function changeLevel(level: ProjectDifficulty) {
    setDifficulty(level);
    if (student?.id) {
      loadPractice(student.id, level);
    }
  }

  const scoreCount = questions.reduce(
    (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Tutorials &amp; 4-Level Practice Tests
            </h1>
            <p className="text-sm text-slate-600">
              Study curated concepts for <strong>{student?.target_career}</strong>, then test yourself from Easy to Expert.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                onClick={() => changeLevel(lvl)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  difficulty === lvl
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Loader2 className="w-7 h-7 animate-spin text-indigo-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">
              Generating {difficulty}-level tutorials &amp; practice test...
            </p>
          </div>
        ) : (
          <>
            {/* Tutorials Section */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">
                  Structured Tutorials ({difficulty} Track)
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tutorials.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span className="text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                          {t.skill}
                        </span>
                        <span className="text-slate-500">{t.duration}</span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-sm mt-2">
                        {t.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1">{t.summary}</p>
                      <ul className="mt-2.5 space-y-1 text-xs text-slate-700 list-disc list-inside">
                        {t.keyTakeaways.map((k, i) => (
                          <li key={i}>{k}</li>
                        ))}
                      </ul>
                    </div>
                    <a
                      href={t.resourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1 pt-2 border-t border-slate-200"
                    >
                      Open Free Reference Guide <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Practice Test Section */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-lg font-bold text-slate-900">
                    {difficulty} Level Practice Test
                  </h2>
                </div>
                {submitted && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold">
                    <Trophy className="w-4 h-4" />
                    Score: {scoreCount}/{questions.length} (
                    {Math.round((scoreCount / Math.max(1, questions.length)) * 100)}%)
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {questions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5"
                  >
                    <span className="text-[11px] font-semibold text-indigo-700">
                      Q{qIdx + 1} • {q.skill}
                    </span>
                    <p className="font-semibold text-sm text-slate-900">{q.question}</p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, oIdx) => {
                        const chosen = answers[qIdx] === oIdx;
                        const isCorrect = q.correctIndex === oIdx;
                        let style =
                          "border-slate-200 bg-white hover:bg-slate-50 text-slate-700";

                        if (submitted) {
                          if (isCorrect) {
                            style =
                              "border-emerald-500 bg-emerald-50 text-emerald-900 font-medium";
                          } else if (chosen && !isCorrect) {
                            style = "border-red-400 bg-red-50 text-red-800";
                          }
                        } else if (chosen) {
                          style =
                            "border-indigo-600 bg-indigo-50 text-indigo-900 font-medium";
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() => {
                              const next = [...answers];
                              next[qIdx] = oIdx;
                              setAnswers(next);
                            }}
                            className={`w-full text-left px-3.5 py-2 rounded-xl border text-xs sm:text-sm flex items-center justify-between transition ${style}`}
                          >
                            <span>{opt}</span>
                            {submitted && isCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            )}
                            {submitted && chosen && !isCorrect && (
                              <XCircle className="w-4 h-4 text-red-500" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {submitted && (
                      <p className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200">
                        <strong>Explanation:</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {!submitted ? (
                <button
                  onClick={() => setSubmitted(true)}
                  disabled={answers.some((a) => a === -1)}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50"
                >
                  Check {difficulty} Test Answers
                </button>
              ) : (
                <button
                  onClick={() => student?.id && loadPractice(student.id, difficulty)}
                  className="w-full py-3 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-semibold"
                >
                  Try Another {difficulty} Practice Set
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}