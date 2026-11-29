import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { generateJSON } from "@/lib/gemini";
import { buildCareerAnalysisPrompt } from "@/lib/prompts";
import { getFallbackCareerAnalysis } from "@/lib/career-catalog";
import { CareerRecommendation, StudentProfile } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { studentId } = await req.json();
    if (!studentId) {
      return NextResponse.json({ error: "studentId is required" }, { status: 400 });
    }

    const { data: student, error } = await supabase
      .from("students")
      .select("*")
      .eq("id", studentId)
      .single();

    if (error || !student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const profile = student as StudentProfile;
    const fallback = getFallbackCareerAnalysis(profile);
    const prompt = buildCareerAnalysisPrompt(profile);

    const { data: analysis, usedFallback } = await generateJSON<{
      summary: string;
      recommendations: CareerRecommendation[];
    }>(prompt, fallback);

    await supabase
      .from("students")
      .update({ ai_career_analysis: analysis })
      .eq("id", studentId);

    return NextResponse.json({ analysis, usedFallback });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to analyze career fit" },
      { status: 500 }
    );
  }
}
