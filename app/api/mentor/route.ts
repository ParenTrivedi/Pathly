import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { generateText } from "@/lib/gemini";
import { buildMentorPrompt } from "@/lib/prompts";
import { RoadmapWeek, StudentProfile } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { studentId, message, history } = await req.json();
    if (!studentId || !message) {
      return NextResponse.json(
        { error: "studentId and message required" },
        { status: 400 }
      );
    }

    const { data: student } = await supabase
      .from("students")
      .select("*")
      .eq("id", studentId)
      .single();

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const { data: roadmap } = await supabase
      .from("roadmaps")
      .select("*")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const weeks = (roadmap?.weeks as RoadmapWeek[]) || [];
    const nextPendingWeek = weeks.find((w) => w.tasks.some((t) => !t.completed));
    const nextMilestone =
      nextPendingWeek?.milestone || "Build your first portfolio capstone project";
    const progressPercent = roadmap?.progress_percent ?? 0;

    const typedStudent = student as StudentProfile;
    const weakestSkill = [...typedStudent.current_skills].sort(
      (a, b) => a.level - b.level
    )[0];

    const fallback = `Hi ${typedStudent.name}! Since you're targeting **${
      typedStudent.target_career
    }** with **${typedStudent.weekly_hours} hrs/week**, focus your next session on **${
      weakestSkill?.name || "core fundamentals"
    }** (currently ${weakestSkill?.level ?? 30}%) and complete your next milestone: *${nextMilestone}*. Break it into two 90-minute practice blocks and summarize what you learned in GitHub notes!`;

    const prompt = buildMentorPrompt({
      student: typedStudent,
      progressPercent,
      nextMilestone,
      message,
      history: history || [],
    });

    const reply = await generateText(prompt, fallback);
    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json(
      { error: "Mentor failed to respond" },
      { status: 500 }
    );
  }
}
