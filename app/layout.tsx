import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PATHLY — AI Career & Skill Roadmap Companion",
  description:
    "Personalized AI career discovery, skill gap analysis, 12-week learning roadmaps, and mentorship for students.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${inter.className} bg-slate-50 text-slate-900 antialiased`}
      >
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}