"use client";

import { RAHUL_DEMO_PROFILE } from "./career-catalog";
import { supabase } from "./supabase";
import { RoadmapData, StudentProfile } from "@/types";

const STUDENT_ID_KEY = "pathly_student_id";

export function getSavedStudentId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STUDENT_ID_KEY);
}

export function setSavedStudentId(id: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STUDENT_ID_KEY, id);
}

export function clearSavedStudentId() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STUDENT_ID_KEY);
}

export async function fetchStudentByUserId(
  userId: string
): Promise<StudentProfile | null> {
  const res = await fetch(`/api/student?userId=${encodeURIComponent(userId)}`);
  if (!res.ok) return null;
  const json = await res.json();
  if (json.student?.id) {
    setSavedStudentId(json.student.id);
  }
  return json.student ?? null;
}

export async function fetchActiveStudent(): Promise<StudentProfile | null> {
  // 1. Prefer authenticated Supabase user's profile
  const { data: authData } = await supabase.auth.getUser();
  if (authData?.user) {
    const profile = await fetchStudentByUserId(authData.user.id);
    if (profile) return profile;
    return null; // Logged-in user hasn't filled personal details yet
  }

  // 2. Otherwise fall back to localStorage (Guest / Rahul Demo mode)
  const id = getSavedStudentId();
  if (!id) return null;
  const res = await fetch(`/api/student?id=${encodeURIComponent(id)}`);
  if (!res.ok) return null;
  const json = await res.json();
  return json.student ?? null;
}

export async function fetchStudentRoadmap(
  studentId: string
): Promise<RoadmapData | null> {
  const res = await fetch(`/api/roadmap?studentId=${encodeURIComponent(studentId)}`);
  if (!res.ok) return null;
  const json = await res.json();
  return json.roadmap ?? null;
}

export async function seedRahulDemo(): Promise<StudentProfile> {
  clearSavedStudentId();
  const res = await fetch("/api/student", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(RAHUL_DEMO_PROFILE),
  });
  if (!res.ok) {
    throw new Error("Failed to create demo profile");
  }
  const data = await res.json();
  if (data.student?.id) {
    setSavedStudentId(data.student.id);
  }
  return data.student;
}

export async function signOutUser() {
  await supabase.auth.signOut();
  clearSavedStudentId();
}