import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { generateJSON } from "@/lib/gemini";
import { buildRoadmapPrompt } from "@/lib/prompts";
import { getFallbackRoadmap } from "@/lib/career-catalog";
import { ProjectIdea, RoadmapWeek, StudentProfile } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const studentId = req.nextUrl.searchParams.get("studentId");
    if (!studentId) {
      return NextResponse.json({ error: "studentId required" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("roadmaps")
      .select("*")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ roadmap: data });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch roadmap" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { studentId } = await req.json();
    if (!studentId) {
      return NextResponse.json({ error: "studentId required" }, { status: 400 });
    }

    const { data: student, error: studentErr } = await supabase
      .from("students")
      .select("*")
      .eq("id", studentId)
      .single();

    if (studentErr || !student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const profile = student as StudentProfile;
    const fallback = getFallbackRoadmap(profile);
    const prompt = buildRoadmapPrompt(profile);

    const { data: generated, usedFallback, modelUsed } = await generateJSON<{
      weeks: RoadmapWeek[];
      projects: ProjectIdea[];
    }>(prompt, fallback);

    await supabase.from("roadmaps").delete().eq("student_id", studentId);

    const { data: inserted, error: insertErr } = await supabase
      .from("roadmaps")
      .insert({
        student_id: studentId,
        target_career: profile.target_career,
        weeks: generated.weeks,
        projects: generated.projects,
        progress_percent: 0,
      })
      .select()
      .single();

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }

    return NextResponse.json({ roadmap: inserted, usedFallback, modelUsed });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate roadmap" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { roadmapId, taskId, completed, projectTitle, projectCompleted } = body;

    if (!roadmapId || (!taskId && !projectTitle)) {
      return NextResponse.json(
        { error: "roadmapId and taskId or projectTitle required" },
        { status: 400 }
      );
    }

    const { data: existing, error: fetchErr } = await supabase
      .from("roadmaps")
      .select("*")
      .eq("id", roadmapId)
      .single();

    if (fetchErr || !existing) {
      return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
    }

    let updatedWeeks = existing.weeks as RoadmapWeek[];
    let updatedProjects = (existing.projects as ProjectIdea[]) || [];
    let progressPercent = existing.progress_percent as number;

    if (taskId) {
      let totalTasks = 0;
      let completedTasks = 0;

      updatedWeeks = updatedWeeks.map((week) => ({
        ...week,
        tasks: week.tasks.map((task) => {
          const nextCompleted =
            task.id === taskId ? Boolean(completed) : Boolean(task.completed);
          totalTasks += 1;
          if (nextCompleted) completedTasks += 1;
          return { ...task, completed: nextCompleted };
        }),
      }));

      progressPercent =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    }

    if (projectTitle) {
      updatedProjects = updatedProjects.map((proj) =>
        proj.title === projectTitle
          ? { ...proj, completed: Boolean(projectCompleted) }
          : proj
      );
    }

    const { data: updated, error: updateErr } = await supabase
      .from("roadmaps")
      .update({
        weeks: updatedWeeks,
        projects: updatedProjects,
        progress_percent: progressPercent,
      })
      .eq("id", roadmapId)
      .select()
      .single();

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    return NextResponse.json({ roadmap: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update progress" },
      { status: 500 }
    );
  }
}