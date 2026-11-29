import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { generateJSON } from "@/lib/gemini";
import { buildAssessmentPrompt } from "@/lib/prompts";
import { getFallbackAssessment } from "@/lib/career-catalog";
import { QuizQuestion, SkillLevel } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { studentId } = await req.json();
    const { data: student } = await supabase
      .from("students")
      .select("*")
      .eq("id", studentId)
      .single();

    const targetCareer = student?.target_career || "AI/ML Engineer";
    const skills = (student?.current_skills as SkillLevel[]) || [];

    const fallback = { questions: getFallbackAssessment(targetCareer) };
    const prompt = buildAssessmentPrompt(targetCareer, skills);

    const { data, usedFallback } = await generateJSON<{
      questions: QuizQuestion[];
    }>(prompt, fallback);

    return NextResponse.json({
      questions: data.questions.slice(0, 5),
      usedFallback,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to create assessment" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const {
      studentId,
      targetCareer,
      questions,
      answers,
    }: {
      studentId: string;
      targetCareer: string;
      questions: QuizQuestion[];
      answers: number[];
    } = await req.json();

    let correctCount = 0;
    const skillDelta: Record<string, number> = {};

    const breakdown = questions.map((q, idx) => {
      const selectedIndex = answers[idx] ?? -1;
      const isCorrect = selectedIndex === q.correctIndex;
      if (isCorrect) correctCount += 1;
      skillDelta[q.skill] = (skillDelta[q.skill] || 0) + (isCorrect ? 10 : -5);
      return {
        id: q.id,
        skill: q.skill,
        question: q.question,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const score = Math.round((correctCount / Math.max(1, questions.length)) * 100);

    const { data: student } = await supabase
      .from("students")
      .select("*")
      .eq("id", studentId)
      .single();

    let updatedSkills: SkillLevel[] = (student?.current_skills as SkillLevel[]) || [];
    updatedSkills = updatedSkills.map((s) => {
      const delta = skillDelta[s.name] || 0;
      return {
        ...s,
        level: Math.max(5, Math.min(100, s.level + delta)),
      };
    });

    if (student) {
      await supabase
        .from("students")
        .update({ current_skills: updatedSkills })
        .eq("id", studentId);

      await supabase.from("assessments").insert({
        student_id: studentId,
        target_career: targetCareer,
        questions,
        answers,
        score,
        skill_updates: skillDelta,
      });
    }

    return NextResponse.json({
      score,
      correctCount,
      total: questions.length,
      breakdown,
      updatedSkills,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to grade assessment" },
      { status: 500 }
    );
  }
}
