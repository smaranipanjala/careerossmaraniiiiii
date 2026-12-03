import { AgentMessage, StudentSkill } from "../types/career";

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface DiscoveredCareerResponse {
  careers: Array<{
    title: string;
    domain: string;
    matchScore: number;
    summary: string;
    whyItFits: string;
    entrySalaryRange: string;
    demandOutlook: string;
    coreSkills: string[];
  }>;
}

export interface SkillGapResponse {
  summary: string;
  estimatedWeeksToReady: number;
  matchedSkills: string[];
  gaps: Array<{
    skill: string;
    currentLevel: number;
    targetLevel: number;
    priority: "High" | "Medium" | "Low";
    reason: string;
    actionStep: string;
    freeResource: string;
  }>;
  dailyGoals: Array<{
    title: string;
    category: "Skill" | "Project" | "Roadmap" | "Career";
    durationMins: number;
  }>;
}

export interface RoadmapResponse {
  phases: Array<{
    phaseNumber: number;
    title: string;
    durationWeeks: number;
    focus: string;
    milestones: Array<{
      title: string;
      skillTag: string;
      estimatedHours: number;
      freeResourceName: string;
    }>;
  }>;
}

export interface ProjectsResponse {
  projects: Array<{
    title: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    estimatedHours: number;
    summary: string;
    whyRecommended: string;
    skillsClosed: string[];
    techStack: string[];
    deliverables: string[];
  }>;
}

export interface ResumeImproveResponse {
  improvedSummary: string;
  linkedinHeadline: string;
  improvedBullets: string[];
  atsFeedback: string[];
}

export interface CoverLetterResponse {
  subjectLine: string;
  pitch: string;
  interviewTalkingPoints: string[];
}

export function discoverCareersAi(payload: {
  major: string;
  interests: string[];
  skills: StudentSkill[];
  workStyle: string;
  goal: string;
}) {
  return postJson<DiscoveredCareerResponse>("/api/ai/discover", payload);
}

export function analyzeSkillGapsAi(payload: {
  targetRole: string;
  currentSkills: StudentSkill[];
  weeklyHours: number;
}) {
  return postJson<SkillGapResponse>("/api/ai/skill-gap", payload);
}

export function generateRoadmapAi(payload: {
  targetRole: string;
  currentSkills: StudentSkill[];
  gaps: Array<{ skill: string }>;
  weeklyHours: number;
}) {
  return postJson<RoadmapResponse>("/api/ai/roadmap", payload);
}

export function recommendProjectsAi(payload: {
  targetRole: string;
  gaps: Array<{ skill: string }>;
  interests: string[];
}) {
  return postJson<ProjectsResponse>("/api/ai/projects", payload);
}

export function improveResumeAi(payload: {
  targetRole: string;
  summary: string;
  bullets: string[];
  skills: string[];
}) {
  return postJson<ResumeImproveResponse>("/api/ai/resume-improve", payload);
}

export function generateCoverLetterAi(payload: {
  studentName: string;
  university: string;
  major: string;
  targetRole: string;
  company: string;
  roleTitle: string;
  skills: string[];
  projects: string[];
}) {
  return postJson<CoverLetterResponse>("/api/ai/cover-letter", payload);
}

export function chatWithAgentAi(payload: {
  messages: Array<Pick<AgentMessage, "role" | "content">>;
  context: {
    name: string;
    major: string;
    gradYear: string;
    targetRole: string;
    readinessScore: number;
    skills: string[];
    topGaps: string[];
    activeProjects: string[];
  };
}) {
  return postJson<{ reply: string }>("/api/ai/chat", payload);
}
