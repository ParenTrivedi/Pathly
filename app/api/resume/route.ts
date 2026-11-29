import { NextRequest, NextResponse } from "next/server";
import { generateJSON } from "@/lib/gemini";
import { buildAtsScanPrompt } from "@/lib/prompts";
import { CAREER_SKILL_CATALOG } from "@/lib/career-catalog";
import { AtsScanResult } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { resumeText, targetCareer } = await req.json();
    const text = String(resumeText || "").trim();
    const career = String(targetCareer || "AI/ML Engineer");

    if (text.length < 30) {
      return NextResponse.json(
        { error: "Please paste resume content or scan your built resume." },
        { status: 400 }
      );
    }

    const requiredSkills = (
      CAREER_SKILL_CATALOG[career] || CAREER_SKILL_CATALOG["AI/ML Engineer"]
    ).map((s) => s.name);

    // Deterministic keyword scan fallback
    const lowerText = text.toLowerCase();
    const matchedKeywords = requiredSkills.filter((skill) =>
      skill
        .toLowerCase()
        .split(/[\s/&(),-]+/)
        .filter((w) => w.length > 2)
        .some((token) => lowerText.includes(token))
    );
    const missingKeywords = requiredSkills.filter(
      (s) => !matchedKeywords.includes(s)
    );

    const hasMetrics = /\d+%|\d+\+|\d+x/i.test(text);
    const hasProjects = /project|capstone|built|developed|engineered|designed/i.test(
      text
    );
    const keywordRatio =
      matchedKeywords.length / Math.max(1, requiredSkills.length);
    const fallbackScore = Math.min(
      96,
      Math.round(
        keywordRatio * 65 + (hasMetrics ? 20 : 5) + (hasProjects ? 15 : 0)
      )
    );

    const fallback: AtsScanResult = {
      atsScore: fallbackScore,
      matchedKeywords,
      missingKeywords,
      strengths: [
        hasProjects
          ? "Includes hands-on engineering project work."
          : "Clear structure and readable contact/education details.",
        hasMetrics
          ? "Uses quantified impact numbers/percentages ATS recruiters look for."
          : "Covers foundational technical skills for the target track.",
      ],
      improvements: [
        missingKeywords.length > 0
          ? `Add missing high-value keywords: ${missingKeywords.join(", ")}.`
          : "Maintain strong alignment across all required role keywords.",
        !hasMetrics
          ? "Quantify project results (e.g., 'Improved efficiency by 30%' or 'Reduced latency by 45ms')."
          : "Ensure Hard and Expert capstone projects lead your Projects section.",
        "Keep formatting single-column without tables or graphics for clean ATS parsing.",
      ],
      verdict: `Your resume scores ${fallbackScore}% for ${career}. ${
        missingKeywords.length > 0
          ? `Adding ${missingKeywords.slice(0, 2).join(" & ")} and showcasing your 2 Hard + 3 Expert projects will boost shortlist probability.`
          : "Strong keyword match — ready for internship & job applications!"
      }`,
    };

    const prompt = buildAtsScanPrompt({
      resumeText: text,
      targetCareer: career,
      requiredSkills,
    });

    const { data: result, usedFallback } = await generateJSON<AtsScanResult>(
      prompt,
      fallback
    );

    return NextResponse.json({ result, usedFallback });
  } catch {
    return NextResponse.json(
      { error: "ATS Scan failed" },
      { status: 500 }
    );
  }
}