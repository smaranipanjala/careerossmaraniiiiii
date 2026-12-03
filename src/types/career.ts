export type ModuleId =
  | "dashboard"
  | "discover"
  | "roadmap"
  | "learn"
  | "projects"
  | "opportunities"
  | "identity"
  | "internships"
  | "agent";

export interface StudentSkill {
  id: string;
  name: string;
  level: number; // 1 to 5
  category: "Language" | "Framework" | "Data & AI" | "Tools" | "Core CS";
}

export interface CareerTrack {
  id: string;
  title: string;
  domain: string;
  matchScore: number;
  summary: string;
  whyItFits: string;
  entrySalaryRange: string;
  demandOutlook: string;
  coreSkills: string[];
  isAiGenerated?: boolean;
}

export interface SkillGapItem {
  id: string;
  skill: string;
  currentLevel: number;
  targetLevel: number;
  priority: "High" | "Medium" | "Low";
  reason: string;
  actionStep: string;
  freeResource: string;
}

export interface SkillGapAnalysis {
  targetRole: string;
  lastAnalyzedAt: string;
  summary: string;
  estimatedWeeksToReady: number;
  matchedSkills: string[];
  gaps: SkillGapItem[];
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  skillTag: string;
  estimatedHours: number;
  freeResourceName: string;
  completed: boolean;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  durationWeeks: number;
  focus: string;
  milestones: RoadmapMilestone[];
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  format: "Course" | "Interactive Lab" | "Documentation" | "Video Series";
  skillTag: string;
  durationHours: number;
  url: string;
  cost: "Free";
  completed: boolean;
  progressPercent: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedHours: number;
  summary: string;
  whyRecommended: string;
  skillsClosed: string[];
  techStack: string[];
  deliverables: string[];
  completedDeliverables: boolean[];
  status: "Recommended" | "In Progress" | "Completed";
  repoUrl?: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  type: "Hackathon" | "Open Source" | "Scholarship" | "Fellowship" | "Competition";
  deadline: string;
  location: string;
  prizeOrBenefit: string;
  tags: string[];
  url: string;
  saved: boolean;
}

export interface InternshipJob {
  id: string;
  roleTitle: string;
  company: string;
  location: string;
  workMode: "Remote" | "Hybrid" | "On-site";
  type: "Internship" | "New Grad" | "Co-op";
  compensation: string;
  postedAgo: string;
  requiredSkills: string[];
  description: string;
  applyStatus: "None" | "Saved" | "Applied" | "Interviewing";
}

export interface DailyGoal {
  id: string;
  title: string;
  category: "Skill" | "Project" | "Roadmap" | "Career";
  durationMins: number;
  completed: boolean;
}

export interface ResumeExperience {
  id: string;
  role: string;
  organization: string;
  timeframe: string;
  bullets: string[];
}

export interface ResumeData {
  headline: string;
  summary: string;
  email: string;
  location: string;
  github: string;
  linkedin: string;
  portfolio: string;
  gpa: string;
  template: "Modern Navy" | "Classic Minimal";
  experiences: ResumeExperience[];
  atsFeedback: string[];
}

export interface AgentMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface StudentProfile {
  name: string;
  university: string;
  major: string;
  gradYear: string;
  targetRole: string;
  weeklyHours: number;
  interests: string[];
  skills: StudentSkill[];
  streakDays: number;
}

export interface ReadinessBreakdown {
  overall: number;
  skillsScore: number;
  roadmapScore: number;
  projectsScore: number;
  identityScore: number;
}

export interface CareerOSState {
  profile: StudentProfile;
  discoveredCareers: CareerTrack[];
  skillGap: SkillGapAnalysis;
  roadmap: RoadmapPhase[];
  resources: LearningResource[];
  projects: ProjectItem[];
  opportunities: OpportunityItem[];
  internships: InternshipJob[];
  dailyGoals: DailyGoal[];
  resume: ResumeData;
  agentMessages: AgentMessage[];
}
