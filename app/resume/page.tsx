"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import {
  fetchActiveStudent,
  fetchStudentRoadmap,
  seedRahulDemo,
} from "@/lib/student-client";
import { AtsScanResult, ProjectIdea, StudentProfile } from "@/types";
import {
  FileText,
  Printer,
  ScanSearch,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Copy,
} from "lucide-react";

export default function ResumePage() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [projects, setProjects] = useState<ProjectIdea[]>([]);
  const [loading, setLoading] = useState(true);

  // Editable ATS Resume fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [links, setLinks] = useState("linkedin.com/in/student | github.com/student");
  const [education, setEducation] = useState("");
  const [summary, setSummary] = useState("");
  const [skillsLine, setSkillsLine] = useState("");
  const [selectedProjects, setSelectedProjects] = useState<ProjectIdea[]>([]);

  // ATS Scanner state
  const [scanInput, setScanInput] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<AtsScanResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function init() {
      setLoading(true);
      let active = await fetchActiveStudent();
      if (!active) active = await seedRahulDemo();
      setStudent(active);

      setFullName(active.name || "Engineering Student");
      setEmail(active.email || "student@college.edu");
      setEducation(active.education || "B.Tech Engineering");
      setSkillsLine(active.current_skills.map((s) => s.name).join(", "));
      setSummary(
        `Motivated ${active.education} student targeting ${active.target_career} roles, with hands-on experience delivering structured engineering projects and verified problem-solving skills.`
      );

      if (active.id) {
        const rm = await fetchStudentRoadmap(active.id);
        const allProjs = rm?.projects || [];
        setProjects(allProjs);

        // Prioritize completed Hard/Expert projects, or show the 2 Hard + 3 Expert track
        const completedResumeProjs = allProjs.filter(
          (p) =>
            p.completed &&
            (p.difficulty === "Hard" || p.difficulty === "Expert")
        );
        const defaultResumeProjs =
          completedResumeProjs.length > 0
            ? completedResumeProjs
            : allProjs.filter(
                (p) => p.difficulty === "Hard" || p.difficulty === "Expert"
              );
        setSelectedProjects(defaultResumeProjs.slice(0, 5));
      }
      setLoading(false);
    }
    init();
  }, []);

  function buildPlainTextResume(): string {
    const projText = selectedProjects
      .map((p) => {
        const bullets =
          p.resumeBullets && p.resumeBullets.length > 0
            ? p.resumeBullets
            : [p.description, `Deliverable: ${p.deliverable}`];
        return `${p.title} (${p.difficulty} Project) | ${p.skillsUsed.join(", ")}\n${bullets
          .map((b) => `- ${b}`)
          .join("\n")}`;
      })
      .join("\n\n");

    return `${fullName}
${email} | ${phone} | ${links}

SUMMARY
${summary}

EDUCATION
${education}

TECHNICAL SKILLS
${skillsLine}

ENGINEERING CAPSTONE PROJECTS (2 HARD & 3 EXPERT TRACK)
${projText}`;
  }

  async function runAtsScan(textToScan: string) {
    if (!textToScan.trim()) return;
    setScanning(true);
    try {
      const res = await fetch("/api/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: textToScan,
          targetCareer: student?.target_career || "AI/ML Engineer",
        }),
      });
      const json = await res.json();
      if (json.result) {
        setScanResult(json.result);
      }
    } finally {
      setScanning(false);
    }
  }

  function handleCopyText() {
    navigator.clipboard.writeText(buildPlainTextResume());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64 text-slate-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          Loading ATS Resume Builder...
        </div>
      </AppShell>
    );
  }

  const hardCount = projects.filter(
    (p) => p.difficulty === "Hard" && p.completed
  ).length;
  const expertCount = projects.filter(
    (p) => p.difficulty === "Expert" && p.completed
  ).length;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header (hidden when printing PDF) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              ATS Resume Builder &amp; AI Scanner
            </h1>
            <p className="text-sm text-slate-600">
              Auto-imports your {student?.education} profile and{" "}
              <strong>2 Hard ({hardCount}/2 done) + 3 Expert ({expertCount}/3 done)</strong>{" "}
              projects.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleCopyText}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? "Copied!" : "Copy ATS Text"}
            </button>
            <button
              onClick={() => {
                const txt = buildPlainTextResume();
                setScanInput(txt);
                runAtsScan(txt);
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <ScanSearch className="w-3.5 h-3.5" />
              Scan Built Resume
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Export ATS PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Builder Editor + Scanner (hidden when printing) */}
          <div className="space-y-6 print:hidden">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <FileText className="w-4 h-4 text-indigo-600" />
                Edit Resume Details
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600">Full Name</label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">Email</label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    LinkedIn / GitHub / Portfolio
                  </label>
                  <input
                    value={links}
                    onChange={(e) => setLinks(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600">Education</label>
                <input
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600">
                  Professional Summary
                </label>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600">
                  Technical Skills (comma-separated)
                </label>
                <textarea
                  rows={2}
                  value={skillsLine}
                  onChange={(e) => setSkillsLine(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            {/* ATS Resume Scanner */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <ScanSearch className="w-4 h-4 text-emerald-600" />
                  ATS Resume Scanner ({student?.target_career})
                </div>
                <Sparkles className="w-4 h-4 text-indigo-500" />
              </div>

              <textarea
                rows={5}
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="Paste any resume text here OR click 'Scan Built Resume' above to score your resume against ATS keywords..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
              />

              <button
                onClick={() => runAtsScan(scanInput || buildPlainTextResume())}
                disabled={scanning}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {scanning && <Loader2 className="w-4 h-4 animate-spin" />}
                Run AI ATS Scan
              </button>

              {scanResult && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl">
                    <span className="text-xs font-semibold text-slate-700">
                      ATS Compatibility Score
                    </span>
                    <span
                      className={`text-xl font-extrabold ${
                        scanResult.atsScore >= 75
                          ? "text-emerald-600"
                          : "text-amber-600"
                      }`}
                    >
                      {scanResult.atsScore}%
                    </span>
                  </div>

                  <p className="text-xs text-slate-700">{scanResult.verdict}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                      <p className="font-semibold text-emerald-800 flex items-center gap-1 mb-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Matched Keywords
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {scanResult.matchedKeywords.map((k) => (
                          <span
                            key={k}
                            className="px-2 py-0.5 rounded bg-white text-emerald-800 border border-emerald-200"
                          >
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                      <p className="font-semibold text-amber-800 flex items-center gap-1 mb-1.5">
                        <AlertCircle className="w-3.5 h-3.5" /> Missing Keywords
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {scanResult.missingKeywords.length > 0 ? (
                          scanResult.missingKeywords.map((k) => (
                            <span
                              key={k}
                              className="px-2 py-0.5 rounded bg-white text-amber-800 border border-amber-200"
                            >
                              {k}
                            </span>
                          ))
                        ) : (
                          <span className="text-emerald-700">None — great match!</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-700 space-y-1">
                    <p className="font-semibold text-slate-900">Actionable Improvements:</p>
                    <ul className="list-disc list-inside space-y-1">
                      {scanResult.improvements.map((imp, idx) => (
                        <li key={idx}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Clean Single-Column ATS Resume Preview (prints cleanly!) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-slate-900 print:border-0 print:shadow-none print:p-0">
            <div className="border-b-2 border-slate-900 pb-3 mb-4">
              <h2 className="text-2xl font-bold uppercase tracking-wide">{fullName}</h2>
              <p className="text-xs text-slate-600 mt-1">
                {email} • {phone} • {links}
              </p>
            </div>

            <div className="space-y-4 text-xs leading-relaxed">
              <div>
                <h3 className="font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-1.5">
                  Professional Summary
                </h3>
                <p className="text-slate-700">{summary}</p>
              </div>

              <div>
                <h3 className="font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-1.5">
                  Education
                </h3>
                <p className="font-semibold text-slate-900">{education}</p>
                <p className="text-slate-600">Target Specialization: {student?.target_career}</p>
              </div>

              <div>
                <h3 className="font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-1.5">
                  Technical Skills
                </h3>
                <p className="text-slate-800">{skillsLine}</p>
              </div>

              <div>
                <h3 className="font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
                  Key Engineering Projects (Hard &amp; Expert Capstones)
                </h3>
                {selectedProjects.length === 0 ? (
                  <p className="text-slate-500 italic">
                    Generate your AI Roadmap first to auto-populate your 2 Hard &amp; 3 Expert resume projects.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedProjects.map((p) => {
                      const bullets =
                        p.resumeBullets && p.resumeBullets.length > 0
                          ? p.resumeBullets
                          : [p.description, `Deliverable: ${p.deliverable}`];
                      return (
                        <div key={p.title}>
                          <div className="flex items-center justify-between font-bold text-slate-900">
                            <span>{p.title}</span>
                            <span className="text-[11px] font-semibold text-slate-600">
                              [{p.difficulty}] {p.skillsUsed.slice(0, 3).join(", ")}
                            </span>
                          </div>
                          <ul className="list-disc list-inside mt-1 space-y-0.5 text-slate-700">
                            {bullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}