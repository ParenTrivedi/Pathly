# PATHLY — AI Career Navigator & Project-Based Learning Companion

**PATHLY** is an AI-powered career discovery, skill-gap diagnostics, and personalized roadmap platform built for engineering students across **Diploma (after Class 10th), B.Tech / B.E., BS, and M.Tech / M.E. / MS** programs across **7 major engineering branches** and **25+ specialized career paths**.

Instead of generic career advice, PATHLY analyzes a student's current skills and weekly schedule, generates an actionable 12-week roadmap with a progressive **Easy → Medium → 2 Hard → 3 Expert** project ladder, provides **4-level tutorials & practice tests**, and turns completed capstone projects directly into an **ATS-ready resume** with an AI ATS Scanner.

---

## Live Links & Demo

- **3-Minute Demo Video (Google Drive):** `https://drive.google.com/file/d/14P2AlVXAwxBNzzbcLJi2HAtfHDPuCK1z/view?usp=sharing`
- **Live Deployed App (Vercel):** `https://pathlycareer-ai.vercel.app/`

---

## Core Features

- **Flexible Authentication & 6-Digit OTP Verification (`/login`)**
  - Sign in with **Google OAuth** or **Email & Password**.
  - Custom **6-digit numeric OTP verification** with cooldown & resend support (generates a fresh OTP and invalidates old codes; zero email/profile data is stored in the database until OTP verification succeeds).
  - One-click **Rahul Demo Mode** for instant testing without creating an account.

- **All Engineering Programs & Branches Onboarding (`/onboarding`)**
  - Supports **Diploma in Engineering / Polytechnic (after Class 10th)**, **B.Tech / B.E.**, **BS**, and **M.Tech / M.E. / MS** with program-specific year options.
  - Covers **7 Engineering Branches**: CSE/IT/AI, Electronics & Communication (ECE), Electrical & Electronics (EEE), Mechanical & Mechatronics, Civil & Infrastructure, Chemical & Biotechnology, and Aerospace.
  - Covers **25+ Career Paths** with role-specific skill benchmarks and dynamic skill sliders persisted to Supabase.

- **AI Career Discovery & Skill Gap Analysis (`/careers`)**
  - Powered by **Google Gemini AI**, evaluates student background, interests, and skills to recommend top-fit roles with match percentages and personalized explanations.
  - Interactive **Recharts** bar charts comparing current proficiency vs. industry readiness benchmarks, highlighting priority gaps.

- **Personalized AI Roadmap & 4-Tier Project Ladder (`/roadmap`)**
  - Generates an 8- or 12-week plan calibrated to the student's degree level, weakest skills, and weekly hour commitment (`3–40 hrs/week`), saved in Supabase.
  - Persistent task checkboxes recalculate overall readiness progress in real time.
  - Progressive **7-Project Learning Ladder**: **1 Easy → 1 Medium → 2 Hard → 3 Expert** capstone projects with completion tracking so students graduate with **2 Hard + 3 Expert resume-ready projects**.

- **Tutorials & 4-Level Practice Tests (`/practice`) & Skill Quiz (`/assessment`)**
  - AI-generated tutorials and quizzes across **Easy, Medium, Hard, and Expert** levels tailored to the student's engineering branch.
  - 5-question diagnostic skill quiz that automatically updates the student's assessed skill scores in Supabase.

- **ATS Resume Builder & AI ATS Scanner (`/resume`)**
  - Automatically populates education, skills, and **completed Hard (2) & Expert (3) capstone projects** into a clean, single-column ATS-friendly resume with **PDF Print Export** and plain-text copy.
  - Built-in **AI ATS Resume Scanner** that scores resumes (`0–100%`) against target career keywords, identifies missing keywords, and provides actionable bullet improvements.

- **Context-Aware AI Mentor (`/mentor`)**
  - Interactive AI career coach aware of the student's degree program, target role, skill gaps, roadmap completion percentage, and upcoming weekly milestone.

---

## Technologies Used

- **Frontend:** Next.js (App Router, TypeScript), React, Tailwind CSS, Lucide React, Recharts
- **Backend:** Next.js Route Handlers (`app/api/*`)
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, Supabase Auth + Google OAuth)
- **AI Integration:** Google Gemini API (`@google/genai`) with structured JSON outputs and resilient fallback handling
- **Email OTP Delivery:** Resend REST API (`api.resend.com`) + stateless HMAC-SHA256 challenge tokens
- **Deployment:** Vercel

---

## AI APIs & Third-Party Services Documented

| Service | Purpose | Integration Details |
| :--- | :--- | :--- |
| **Google Gemini API** (`@google/genai`) | Career recommendations, 12-week roadmap & 7-project generation, tutorials, practice quizzes, ATS resume scanning, and context-aware AI mentor chat | Server-side via `lib/gemini.ts` with configurable `GEMINI_MODEL` (default `gemini-3.8-flash` with automatic model fallback and deterministic domain fallbacks) |
| **Supabase** (`@supabase/supabase-js`) | PostgreSQL persistence (`students`, `roadmaps`, `assessments`) and user authentication (Email/Password & Google OAuth) | Client & server integration via `lib/supabase.ts` |
| **Resend API** | Transactional 6-digit OTP email delivery during signup verification | REST call in `app/api/auth/send-otp/route.ts` using `RESEND_API_KEY` |

---

## Project Structure

```text
pathly/
├── app/
│   ├── page.tsx                 # Landing page with Sign In & 1-click Rahul Demo
│   ├── login/page.tsx           # Google OAuth, Email/Password & 6-digit OTP verification
│   ├── auth/callback/page.tsx   # OAuth & email redirect handler
│   ├── onboarding/page.tsx      # Degree level, branch, year, career & skill onboarding
│   ├── dashboard/page.tsx       # Progress summary, skill readiness chart & quick actions
│   ├── careers/page.tsx         # AI career discovery & skill gap visualization
│   ├── roadmap/page.tsx         # Interactive weekly timeline & Easy->Expert project ladder
│   ├── practice/page.tsx        # Branch tutorials & 4-level practice tests
│   ├── assessment/page.tsx      # 5-question skill diagnostic that updates profile scores
│   ├── resume/page.tsx          # ATS Resume Builder (PDF export) & AI ATS Scanner
│   ├── mentor/page.tsx          # Context-aware AI Mentor chat
│   └── api/
│       ├── ai-status/route.ts   # Live Gemini API health check endpoint
│       ├── auth/
│       │   ├── send-otp/route.ts
│       │   └── verify-otp/route.ts
│       ├── student/route.ts
│       ├── career/route.ts
│       ├── roadmap/route.ts
│       ├── practice/route.ts
│       ├── assessment/route.ts
│       ├── resume/route.ts
│       └── mentor/route.ts
├── components/
│   └── AppShell.tsx             # Responsive sidebar navigation & active student status
├── lib/
│   ├── gemini.ts                # @google/genai client with JSON parser & fallback chain
│   ├── supabase.ts              # Supabase client & configuration check
│   ├── career-catalog.ts        # Programs, 7 branches, 25 careers & fallback generators
│   ├── prompts.ts               # Structured Gemini prompts for all AI modules
│   └── student-client.ts        # Client session/profile & demo seeding helpers
└── types/
    └── index.ts                 # Shared TypeScript interfaces
