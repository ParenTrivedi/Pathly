import { ProjectDifficulty, StudentProfile } from "@/types";
import { CAREER_SKILL_CATALOG, findCourseForStudent } from "./career-catalog";

export function buildCareerAnalysisPrompt(profile: StudentProfile): string {
  const course = findCourseForStudent(profile.education, profile.target_career);
  const relevantCareerKeys = Array.from(
    new Set([
      profile.target_career,
      ...course.careers,
      "AI/ML Engineer",
      "Full-Stack Developer",
    ])
  );

  const relevantCatalog: Record<string, unknown> = {};
  for (const key of relevantCareerKeys) {
    if (CAREER_SKILL_CATALOG[key]) {
      relevantCatalog[key] = CAREER_SKILL_CATALOG[key];
    }
  }

  return `You are an expert career counselor and engineering mentor for Indian students across Diploma Engineering (after Class 10th), B.Tech/B.E., BS, and M.Tech/M.E./MS programs.

Student Profile:
- Name: ${profile.name}
- Program & Course: ${profile.education}
- Detected Discipline: ${course.label}
- Interests: ${profile.interests.join(", ")}
- Current Skills (0-100): ${JSON.stringify(profile.current_skills)}
- Target Career Preference: ${profile.target_career}
- Weekly Availability: ${profile.weekly_hours} hours/week
- Timeline Goal: ${profile.target_weeks} weeks

Reference Skill Benchmarks:
${JSON.stringify(relevantCatalog)}

Return valid JSON ONLY matching this exact schema:
{
  "summary": "2-sentence personalized engineering career assessment respecting their degree level (Diploma/B.Tech/BS/M.Tech) and target role",
  "recommendations": [
    {
      "title": "Career Title (first item MUST be ${profile.target_career})",
      "matchScore": 85,
      "whyItFits": "2 sentences referencing the student's degree level, branch, strengths, and weakest gap",
      "requiredSkills": [{"name": "Skill Name", "level": 80}],
      "missingSkills": ["Skill 1", "Skill 2"],
      "estimatedWeeks": ${profile.target_weeks}
    }
  ]
}
Provide exactly 3 recommendations.`;
}

export function buildRoadmapPrompt(profile: StudentProfile): string {
  const weeksCount = Math.min(12, Math.max(4, profile.target_weeks || 12));
  const reqSkills = CAREER_SKILL_CATALOG[profile.target_career] || [];

  return `You are a practical senior engineering mentor designing an actionable ${weeksCount}-week project-based learning roadmap.

Student:
- Name: ${profile.name}
- Degree & Engineering Course: ${profile.education}
- Target Career: ${profile.target_career}
- Target Role Required Skills: ${JSON.stringify(reqSkills)}
- Weekly Hours: ${profile.weekly_hours} hrs/week
- Current Skills: ${JSON.stringify(profile.current_skills)}

Instructions:
- Calibrate depth to their degree level (${profile.education}): practical & foundational for Diploma (after 10th), internship/placement-ready for B.Tech/BS, advanced architecture/research depth for M.Tech/MS.
- Tailor tasks strictly to real tools & concepts of "${profile.target_career}".
- Address weakest skills in weeks 1–3, then escalate through Easy -> Medium -> Hard -> Expert project builds.
- Each week must fit within ${profile.weekly_hours} hours total across 3 tasks.
- Include real free URLs (nptel.ac.in, ocw.mit.edu, docs.python.org, mathworks.com, autodesk.com, developer.mozilla.org, roadmap.sh, stm.com).
- IMPORTANT FOR PROJECTS: You MUST return exactly 7 progressive projects in this exact difficulty distribution:
  1 "Easy" project, 1 "Medium" project, 2 "Hard" projects, and 3 "Expert" projects (so the student finishes with 2 Hard + 3 Expert resume-ready projects!).
  Each project must include 2 strong ATS resume bullets ("resumeBullets").

Return valid JSON ONLY matching this exact schema:
{
  "weeks": [
    {
      "week": 1,
      "theme": "Short week theme",
      "milestone": "Concrete weekly deliverable",
      "tasks": [
        {
          "id": "w1-t1",
          "title": "Specific actionable task",
          "resourceTitle": "Resource name",
          "resourceUrl": "https://...",
          "estimatedHours": 3,
          "completed": false
        }
      ]
    }
  ],
  "projects": [
    {
      "title": "Project Name",
      "difficulty": "Easy",
      "description": "2-sentence description",
      "skillsUsed": ["Skill 1", "Skill 2"],
      "deliverable": "What the student builds/ships",
      "resumeBullets": ["Quantified ATS bullet 1", "Quantified ATS bullet 2"],
      "completed": false
    }
  ]
}
Generate exactly ${weeksCount} weeks (3 tasks each) and exactly 7 projects (1 Easy, 1 Medium, 2 Hard, 3 Expert).`;
}

export function buildAssessmentPrompt(
  targetCareer: string,
  skills: { name: string; level: number }[]
): string {
  return `Create a 5-question multiple-choice technical diagnostic quiz for an engineering student preparing for "${targetCareer}".
Current self-reported skills: ${JSON.stringify(skills)}.

Return valid JSON ONLY:
{
  "questions": [
    {
      "id": "q1",
      "skill": "Exact skill name",
      "question": "Clear technical question",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "1-2 sentence explanation"
    }
  ]
}
Generate exactly 5 questions.`;
}

export function buildPracticePrompt(params: {
  targetCareer: string;
  education: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Expert";
}): string {
  return `Create tutorials and a ${params.difficulty}-level practice test for an engineering student (${params.education}) targeting "${params.targetCareer}".
Skills benchmark: ${JSON.stringify(CAREER_SKILL_CATALOG[params.targetCareer] || [])}.

Difficulty calibration:
- Easy: core definitions, basic tool syntax, fundamentals.
- Medium: applied problem solving, debugging, multi-step calculations/workflows.
- Hard: edge cases, system optimization, failure modes, industry standards.
- Expert: production architecture, trade-offs, scalability, advanced design scenarios.

Return valid JSON ONLY matching this exact schema:
{
  "tutorials": [
    {
      "id": "tut-1",
      "title": "Focused Tutorial Title",
      "skill": "Core Skill Name",
      "level": "${params.difficulty}",
      "duration": "30 min",
      "summary": "2-sentence concise explanation",
      "keyTakeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
      "resourceUrl": "https://nptel.ac.in"
    }
  ],
  "questions": [
    {
      "id": "pq-1",
      "skill": "Core Skill Name",
      "question": "${params.difficulty}-level technical question",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Concise technical explanation"
    }
  ]
}
Generate 4 tutorials and 5 ${params.difficulty}-level questions.`;
}

export function buildAtsScanPrompt(params: {
  resumeText: string;
  targetCareer: string;
  requiredSkills: string[];
}): string {
  return `You are an Applicant Tracking System (ATS) and senior technical recruiter screening resumes for "${params.targetCareer}".

Required Target Role Skills & Keywords: ${JSON.stringify(params.requiredSkills)}

Candidate Resume Text:
"""
${params.resumeText.slice(0, 6000)}
"""

Evaluate keyword coverage, quantified impact, project depth (looking for strong Hard/Expert engineering projects), clarity, and ATS formatting.
Return valid JSON ONLY matching this exact schema:
{
  "atsScore": 78,
  "matchedKeywords": ["Keyword 1", "Keyword 2"],
  "missingKeywords": ["Missing 1", "Missing 2"],
  "strengths": ["Strength 1", "Strength 2"],
  "improvements": ["Specific actionable improvement 1", "Specific actionable improvement 2", "Specific actionable improvement 3"],
  "verdict": "2-sentence recruiter summary"
}`;
}

export function buildMentorPrompt(params: {
  student: StudentProfile;
  progressPercent: number;
  nextMilestone: string;
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
}): string {
  const recentHistory = params.history
    .slice(-6)
    .map((m) => `${m.role === "user" ? "Student" : "Mentor"}: ${m.content}`)
    .join("\n");

  return `You are Pathly AI Mentor, a supportive, concise, practical engineering career coach across Diploma, B.Tech, BS, and M.Tech/MS students.

Student Context:
- Name: ${params.student.name}
- Program & Course: ${params.student.education}
- Target Career: ${params.student.target_career}
- Availability: ${params.student.weekly_hours} hrs/week over ${params.student.target_weeks} weeks
- Current Skills: ${JSON.stringify(params.student.current_skills)}
- Roadmap Completion: ${params.progressPercent}%
- Next Upcoming Milestone: ${params.nextMilestone}

Recent Conversation:
${recentHistory || "None"}

Student Question: "${params.message}"

Respond in clear, encouraging, structured markdown (under 180 words, tailored to ${params.student.name}'s degree level, branch, weakest skills, and project-based learning progress).`;
}