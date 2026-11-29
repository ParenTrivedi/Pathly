"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { fetchActiveStudent, seedRahulDemo } from "@/lib/student-client";
import { StudentProfile } from "@/types";
import { Sparkles, Send, Loader2 } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const STARTER_PROMPTS = [
  "What should I learn next this week?",
  "How should I close my Mathematics & Statistics gap fast?",
  "How can I make my portfolio stand out for ML internships?",
];

export default function MentorPage() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your PATHLY AI Mentor. I have your skill scores, target career, and roadmap progress loaded. What would you like help with today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    async function init() {
      let active = await fetchActiveStudent();
      if (!active) active = await seedRahulDemo();
      setStudent(active);
    }
    init();
  }, []);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || !student?.id || sending) return;

    const nextHistory: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextHistory);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          message: trimmed,
          history: nextHistory,
        }),
      });
      const json = await res.json();
      setMessages([
        ...nextHistory,
        {
          role: "assistant",
          content:
            json.reply || "Focus on completing your next weekly milestone step by step!",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-8rem)]">
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-slate-900">Context-Aware AI Mentor</h1>
          <p className="text-sm text-slate-600">
            Tailored guidance for {student?.name || "you"} ({student?.target_career})
          </p>
        </div>

        {/* Starter Pills */}
        <div className="flex flex-wrap gap-2 mb-3">
          {STARTER_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => sendMessage(p)}
              className="text-xs px-3 py-1.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium transition"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Chat Feed */}
        <div className="flex-1 bg-white rounded-2xl border border-slate-200 p-4 overflow-y-auto space-y-4 shadow-sm">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                  m.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-800"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-600 mb-1">
                    <Sparkles className="w-3 h-3" /> PATHLY Mentor
                  </div>
                )}
                {m.content}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="bg-slate-100 rounded-2xl px-4 py-3 text-sm text-slate-500 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                Thinking based on your roadmap...
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="mt-3 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your next milestone, weak skills, or projects..."
            className="flex-1 px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center gap-1.5 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </AppShell>
  );
}
