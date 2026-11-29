import { NextResponse } from "next/server";
import { generateText } from "@/lib/gemini";

export async function GET() {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({
      connected: false,
      message: "GEMINI_API_KEY is missing in .env.local",
    });
  }

  const reply = await generateText(
    "Reply with exactly: Gemini AI connected for PATHLY.",
    "FALLBACK"
  );

  return NextResponse.json({
    connected: reply !== "FALLBACK",
    model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
    reply,
  });
}