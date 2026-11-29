export interface SkillLevel {
  name: string;
  level: number; // 0 to 100
}

export interface CareerRecommendation {
  title: string;
  matchScore: number;
  whyItFits: string;
  requiredSkills: SkillLevel[];
  missingSkills: string[];
  estimatedWeeks: number;
}

export interface StudentProfile {
  id?: string;
  user_id?: string | null;
  email?: string | null;
  name: string;
  education: string;
  interests: string[];
  current_skills: SkillLevel[];
  target_career: string;
  weekly_hours: number;
  target_weeks: number;
  ai_career_analysis?: {
    recommendations: CareerRecommendation[];
    summary: string;
  };
}

export interface RoadmapTask {
  id: string;
  title: string;
  resourceTitle: string;
  resourceUrl: string;
  estimatedHours: number;
  completed: boolean;
}

export interface RoadmapWeek {
  week: number;
  theme: string;
  milestone: string;
  tasks: RoadmapTask[];
}

export type ProjectDifficulty = "Easy" | "Medium" | "Hard" | "Expert";

export interface ProjectIdea {
  title: string;
  difficulty: ProjectDifficulty;
  description: string;
  skillsUsed: string[];
  deliverable: string;
  resumeBullets?: string[];
  completed?: boolean;
}

export interface RoadmapData {
  id?: string;
  student_id: string;
  target_career: string;
  weeks: RoadmapWeek[];
  projects: ProjectIdea[];
  progress_percent: number;
}

export interface QuizQuestion {
  id: string;
  skill: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TutorialItem {
  id: string;
  title: string;
  skill: string;
  level: ProjectDifficulty;
  duration: string;
  summary: string;
  keyTakeaways: string[];
  resourceUrl: string;
}

export interface AtsScanResult {
  atsScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  strengths: string[];
  improvements: string[];
  verdict: string;
}