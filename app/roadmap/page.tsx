"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import {
  fetchActiveStudent,
  fetchStudentRoadmap,
  seedRahulDemo,
} from "@/lib/student-client";
import { ProjectDifficulty, RoadmapData, StudentProfile } from "@/types";
import {
  Sparkles,
  Loader2,
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderGit2,
  RefreshCw,
  ArrowRight,
  Clock,
  FileText,
} from "lucide-react";

const DIFFICULTY_BADGE: Record<ProjectDifficulty, string> = {
  Easy: "bg-emerald-100 text-emerald-700",
  Medium: "bg-sky-100 text-sky-700",
  Hard: "bg-amber-100 text-amber-800",
  Expert: "bg-purple-100 text-purple-800",
};

export default function RoadmapPage() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [updatingProj, setUpdatingProj] = useState<string | null>(null);
  const [diffFilter, setDiffFilter] = useState<"All" | ProjectDifficulty>("All");

  async function generateRoadmap(studentId: string) {
    setGenerating(true);
    try {
      const res = await fetch("/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId }),
      });
      const json = await res.json();
      if (json.roadmap) {
        setRoadmap(json.roadmap);
      }
    } finally {
      setGenerating(false);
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

      if (active.id) {
        const existing = await fetchStudentRoadmap(active.id);
        if (existing) {
          setRoadmap(existing);
        } else {
          await generateRoadmap(active.id);
        }
      }
      setLoading(false);
    }
    init();
  }, []);

  async function toggleTask(taskId: string, currentCompleted: boolean) {
    if (!roadmap?.id) return;
    setUpdatingTaskId(taskId);
    try {
      const res = await fetch("/api/roadmap", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roadmapId: roadmap.id,
          taskId,
          completed: !currentCompleted,
        }),
      });
      const json = await res.json();
      if (json.roadmap) {
        setRoadmap(json.roadmap);
      }
    } finally {
      setUpdatingTaskId(null);
    }
  }

  async function toggleProject(projectTitle: string, currentCompleted: boolean) {
    if (!roadmap?.id) return;
    setUpdatingProj(projectTitle);
    try {
      const res = await fetch("/api/roadmap", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roadmapId: roadmap.id,
          projectTitle,
          projectCompleted: !currentCompleted,
        }),
      });
      const json = await res.json();
      if (json.roadmap) {
        setRoadmap(json.roadmap);
      }
    } finally {
      setUpdatingProj(null);
    }
  }

  const projects = roadmap?.projects || [];
  const hardDone = projects.filter(
    (p) => p.difficulty === "Hard" && p.completed
  ).length;
  const expertDone = projects.filter(
    (p) => p.difficulty === "Expert" && p.completed
  ).length;
  const filteredProjects =
    diffFilter === "All"
      ? projects
      : projects.filter((p) => p.difficulty === diffFilter);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Project-Based AI Learning Roadmap
            </h1>
            <p className="text-sm text-slate-600">
              {student?.education} • {student?.target_career} •{" "}
              {student?.weekly_hours} hrs/week
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {student?.id && (
              <button
                onClick={() => generateRoadmap(student.id!)}
                disabled={generating}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium flex items-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${generating ? "animate-spin" : ""}`} />
                Regenerate
              </button>
            )}
            <Link
              href="/resume"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              ATS Resume Builder
            </Link>
            <Link
              href="/mentor"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-1.5"
            >
              AI Mentor
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Progress Bar */}
        {roadmap && (
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span className="text-slate-700">Weekly Milestone Completion</span>
              <span className="text-indigo-600">{roadmap.progress_percent}%</span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                style={{ width: `${roadmap.progress_percent}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-600">
              <span>
                <strong>Resume Capstone Target:</strong> Complete{" "}
                <span className="text-amber-700 font-semibold">
                  {hardDone}/2 Hard
                </span>{" "}
                &amp;{" "}
                <span className="text-purple-700 font-semibold">
                  {expertDone}/3 Expert
                </span>{" "}
                projects to populate your ATS Resume.
              </span>
              <Link href="/practice" className="text-indigo-600 font-semibold hover:underline">
                Practice Tutorials &amp; Quizzes →
              </Link>
            </div>
          </div>
        )}

        {loading || generating ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-3" />
            <p className="font-semibold text-slate-900">
              Crafting your personalized week-by-week plan &amp; 7-project ladder...
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Generating Easy, Medium, 2 Hard &amp; 3 Expert resume capstones with Gemini AI
            </p>
          </div>
        ) : roadmap ? (
          <>
            {/* 4-Tier Project-Based Learning Ladder */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FolderGit2 className="w-5 h-5 text-indigo-600" />
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Project-Based Learning Ladder (Easy → Expert)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Complete the 2 Hard + 3 Expert projects at the end to automatically add them to your ATS Resume.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(["All", "Easy", "Medium", "Hard", "Expert"] as const).map(
                    (lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setDiffFilter(lvl)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                          diffFilter === lvl
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {lvl}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProjects.map((proj) => {
                  const busy = updatingProj === proj.title;
                  const isResumeTier =
                    proj.difficulty === "Hard" || proj.difficulty === "Expert";
                  return (
                    <div
                      key={proj.title}
                      className={`p-4 rounded-xl border flex flex-col justify-between transition ${
                        proj.completed
                          ? "bg-emerald-50/40 border-emerald-300"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              DIFFICULTY_BADGE[proj.difficulty] ||
                              "bg-indigo-100 text-indigo-700"
                            }`}
                          >
                            {proj.difficulty}
                          </span>
                          {isResumeTier && (
                            <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                              Resume-Worthy
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-slate-900 mt-2.5 text-sm">
                          {proj.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {proj.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200 space-y-2.5">
                        <p className="text-[11px] text-slate-500">
                          <strong>Deliverable:</strong> {proj.deliverable}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {proj.skillsUsed.map((s) => (
                            <span
                              key={s}
                              className="text-[10px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            toggleProject(proj.title, Boolean(proj.completed))
                          }
                          className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                            proj.completed
                              ? "bg-emerald-600 text-white"
                              : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {busy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : proj.completed ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <Circle className="w-3.5 h-3.5" />
                          )}
                          {proj.completed
                            ? "Completed (Added to Resume)"
                            : "Mark Project Completed"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Weekly Timeline */}
            <div className="space-y-4">
              {roadmap.weeks.map((week) => {
                const doneCount = week.tasks.filter((t) => t.completed).length;
                const weekComplete = doneCount === week.tasks.length;
                return (
                  <div
                    key={week.week}
                    className={`bg-white rounded-2xl border p-5 shadow-sm transition ${
                      weekComplete
                        ? "border-emerald-300 bg-emerald-50/20"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            weekComplete
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-indigo-100 text-indigo-700"
                          }`}
                        >
                          Week {week.week}
                        </span>
                        <h3 className="font-bold text-slate-900">{week.theme}</h3>
                      </div>
                      <span className="text-xs text-slate-500 font-medium">
                        {doneCount}/{week.tasks.length} tasks done
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mb-4 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                      <strong>Milestone:</strong> {week.milestone}
                    </p>

                    <div className="space-y-2">
                      {week.tasks.map((task) => {
                        const busy = updatingTaskId === task.id;
                        return (
                          <div
                            key={task.id}
                            className={`flex items-start justify-between gap-3 p-3 rounded-xl border ${
                              task.completed
                                ? "bg-emerald-50/50 border-emerald-200"
                                : "bg-slate-50 border-slate-200"
                            }`}
                          >
                            <button
                              onClick={() => toggleTask(task.id, task.completed)}
                              disabled={busy}
                              className="flex items-start gap-3 text-left flex-1"
                            >
                              {busy ? (
                                <Loader2 className="w-5 h-5 animate-spin text-indigo-600 mt-0.5 flex-shrink-0" />
                              ) : task.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                              ) : (
                                <Circle className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" />
                              )}
                              <div>
                                <p
                                  className={`text-sm font-medium ${
                                    task.completed
                                      ? "line-through text-slate-500"
                                      : "text-slate-800"
                                  }`}
                                >
                                  {task.title}
                                </p>
                                <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {task.estimatedHours}h
                                  </span>
                                  <span>{task.resourceTitle}</span>
                                </div>
                              </div>
                            </button>

                            <a
                              href={task.resourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1 flex-shrink-0 mt-1"
                            >
                              Open <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}