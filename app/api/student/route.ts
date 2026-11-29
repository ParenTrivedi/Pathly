import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    const userId = req.nextUrl.searchParams.get("userId");

    if (!id && !userId) {
      return NextResponse.json(
        { error: "Missing student id or userId" },
        { status: 400 }
      );
    }

    if (userId) {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ student: data });
    }

    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    return NextResponse.json({ student: data });
  } catch {
    return NextResponse.json(
      { error: "Failed to load student" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const { data, error } = await supabase
      .from("students")
      .insert({
        user_id: body.user_id || null,
        email: body.email || null,
        name: body.name,
        education: body.education,
        interests: body.interests || [],
        current_skills: body.current_skills || [],
        target_career: body.target_career || "AI/ML Engineer",
        weekly_hours: Number(body.weekly_hours) || 10,
        target_weeks: Number(body.target_weeks) || 12,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ student: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid student payload" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ error: "Missing student id" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("students")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ student: data });
  } catch {
    return NextResponse.json(
      { error: "Failed to update student" },
      { status: 500 }
    );
  }
}