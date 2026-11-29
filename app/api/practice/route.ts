import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { generateJSON } from "@/lib/gemini";
import { buildPracticePrompt } from "@/lib/prompts";
import {
  getFallbackPracticeQuestions,
  getFallbackTutorials,
} from "@/lib/career-catalog";
import { ProjectDifficulty, QuizQuestion, TutorialItem } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { studentId, difficulty = "Easy" } = await req.json();
    const validDiff: ProjectDifficulty = ["Easy", "Medium", "Hard", "Expert"].includes(
      difficulty
    )
      ? difficulty
      : "Easy";

    const { data: student } = await supabase
      .from("students")
      .select("*")
      .eq("id", studentId)
      .single();

    const targetCareer = student?.target_career || "AI/ML Engineer";
    const education = student?.education || "B.Tech Engineering";

    const fallback = {
      tutorials: getFallbackTutorials(targetCareer),
      questions: getFallbackPracticeQuestions(targetCareer, validDiff),
    };

    const prompt = buildPracticePrompt({
      targetCareer,
      education,
      difficulty: validDiff,
    });

    const { data, usedFallback } = await generateJSON<{
      tutorials: TutorialItem[];
      questions: QuizQuestion[];
    }>(prompt, fallback);

    return NextResponse.json({
      tutorials: data.tutorials,
      questions: data.questions.slice(0, 5),
      difficulty: validDiff,
      usedFallback,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load tutorials and practice test" },
      { status: 500 }
    );
  }
}