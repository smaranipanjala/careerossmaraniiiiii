import React, { useEffect, useMemo, useState } from "react";
import { Bot, Menu } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  AgentMessage,
  CareerOSState,
  CareerTrack,
  DailyGoal,
  InternshipJob,
  ModuleId,
  OpportunityItem,
  ProjectItem,
  ResumeData,
  RoadmapMilestone,
  RoadmapPhase,
  StudentProfile,
} from "./types/career";
import {
  calculateReadiness,
  INITIAL_CAREER_STATE,
} from "./data/initialCareerData";
import { analyzeSkillGapsAi } from "./services/aiClient";
import { Sidebar } from "./components/Sidebar";
import { DashboardOverview } from "./components/DashboardOverview";
import { DiscoverModule } from "./components/DiscoverModule";
import { RoadmapModule } from "./components/RoadmapModule";
import { LearnModule } from "./components/LearnModule";
import { ProjectsModule } from "./components/ProjectsModule";
import { OpportunitiesModule } from "./components/OpportunitiesModule";
import { IdentityModule } from "./components/IdentityModule";
import { InternshipsModule } from "./components/InternshipsModule";
import { AgentModule } from "./components/AgentModule";

const STORAGE_KEY = "careeros_student_state_v1";

const MODULE_LABELS: Record<ModuleId, string> = {
  dashboard: "Student Overview",
  discover: "Discover",
  roadmap: "Career Roadmap",
  learn: "Learn & Upskill",
  projects: "Build Projects",
  opportunities: "Opportunities",
  identity: "Professional Identity",
  internships: "Internships & Jobs",
  agent: "AI Career Agent",
};

function loadInitialState(): CareerOSState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CareerOSState;
      if (parsed && parsed.profile && parsed.roadmap && parsed.resume) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and use defaults
  }
  return INITIAL_CAREER_STATE;
}

export default function App() {
  const [state, setState] = useState<CareerOSState>(loadInitialState);
  const [activeModule, setActiveModule] = useState<ModuleId>("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScanningGaps, setIsScanningGaps] = useState(false);
  const [gapError, setGapError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const readiness = useMemo(() => calculateReadiness(state), [state]);

  const handleUpdateProfile = (
    updater: (prev: StudentProfile) => StudentProfile
  ) => {
    setState((prev) => ({
      ...prev,
      profile: updater(prev.profile),
    }));
  };

  const handleRunSkillGapScan = async (overrideRole?: string) => {
    const roleToAnalyze = overrideRole || state.profile.targetRole;
    setIsScanningGaps(true);
    setGapError(null);
    try {
      const res = await analyzeSkillGapsAi({
        targetRole: roleToAnalyze,
        currentSkills: state.profile.skills,
        weeklyHours: state.profile.weeklyHours,
      });

      setState((prev) => ({
        ...prev,
        skillGap: {
          targetRole: roleToAnalyze,
          lastAnalyzedAt: "Just updated",
          summary: res.summary,
          estimatedWeeksToReady: res.estimatedWeeksToReady || 6,
          matchedSkills: res.matchedSkills || [],
          gaps: (res.gaps || []).map((g, idx) => ({
            id: `ai-gap-${Date.now()}-${idx}`,
            ...g,
          })),
        },
        dailyGoals:
          res.dailyGoals && res.dailyGoals.length > 0
            ? res.dailyGoals.map((dg, idx) => ({
                id: `ai-dg-${Date.now()}-${idx}`,
                title: dg.title,
                category: dg.category || "Skill",
                durationMins: dg.durationMins || 30,
                completed: false,
              }))
            : prev.dailyGoals,
      }));
    } catch (err) {
      setGapError(
        err instanceof Error ? err.message : "Skill gap analysis failed."
      );
    } finally {
      setIsScanningGaps(false);
    }
  };

  const handleSelectTargetRole = (roleTitle: string) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, targetRole: roleTitle },
    }));
    void handleRunSkillGapScan(roleTitle);
  };

  const handleToggleGoal = (goalId: string) => {
    setState((prev) => ({
      ...prev,
      dailyGoals: prev.dailyGoals.map((g) =>
        g.id === goalId ? { ...g, completed: !g.completed } : g
      ),
    }));
  };

  const handleAddGoal = (goal: Omit<DailyGoal, "id" | "completed">) => {
    setState((prev) => ({
      ...prev,
      dailyGoals: [
        ...prev.dailyGoals,
        {
          id: `dg-${Date.now()}`,
          completed: false,
          ...goal,
        },
      ],
    }));
  };

  const handleDeleteGoal = (goalId: string) => {
    setState((prev) => ({
      ...prev,
      dailyGoals: prev.dailyGoals.filter((g) => g.id !== goalId),
    }));
  };

  const handleSetCareers = (careers: CareerTrack[]) => {
    setState((prev) => ({ ...prev, discoveredCareers: careers }));
  };

  const handleSetRoadmap = (phases: RoadmapPhase[]) => {
    setState((prev) => ({ ...prev, roadmap: phases }));
  };

  const handleToggleMilestone = (phaseId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((phase) =>
        phase.id === phaseId
          ? {
              ...phase,
              milestones: phase.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
          : phase
      ),
    }));
  };

  const handleAddMilestone = (
    phaseId: string,
    milestone: Omit<RoadmapMilestone, "id" | "completed">
  ) => {
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((phase) =>
        phase.id === phaseId
          ? {
              ...phase,
              milestones: [
                ...phase.milestones,
                { id: `ms-${Date.now()}`, completed: false, ...milestone },
              ],
            }
          : phase
      ),
    }));
  };

  const handleUpdateResourceProgress = (id: string, progress: number) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) =>
        r.id === id
          ? { ...r, progressPercent: progress, completed: progress >= 100 }
          : r
      ),
    }));
  };

  const handleAddProjects = (newProjects: ProjectItem[]) => {
    setState((prev) => ({
      ...prev,
      projects: [...newProjects, ...prev.projects],
    }));
  };

  const handleToggleDeliverable = (projectId: string, index: number) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const updated = p.completedDeliverables.map((val, i) =>
          i === index ? !val : val
        );
        const allDone = updated.length > 0 && updated.every(Boolean);
        return {
          ...p,
          completedDeliverables: updated,
          status: allDone
            ? "Completed"
            : updated.some(Boolean)
            ? "In Progress"
            : p.status,
        };
      }),
    }));
  };

  const handleUpdateProjectStatus = (
    projectId: string,
    status: ProjectItem["status"]
  ) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, status } : p
      ),
    }));
  };

  const handleUpdateProjectRepo = (projectId: string, repoUrl: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, repoUrl } : p
      ),
    }));
  };

  const handleToggleSaveOpportunity = (id: string) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === id ? { ...o, saved: !o.saved } : o
      ),
    }));
  };

  const handleAddOpportunity = (item: Omit<OpportunityItem, "id" | "saved">) => {
    setState((prev) => ({
      ...prev,
      opportunities: [
        { id: `opp-${Date.now()}`, saved: true, ...item },
        ...prev.opportunities,
      ],
    }));
  };

  const handleUpdateResume = (updater: (prev: ResumeData) => ResumeData) => {
    setState((prev) => ({
      ...prev,
      resume: updater(prev.resume),
    }));
  };

  const handleUpdateApplyStatus = (
    jobId: string,
    applyStatus: InternshipJob["applyStatus"]
  ) => {
    setState((prev) => ({
      ...prev,
      internships: prev.internships.map((j) =>
        j.id === jobId ? { ...j, applyStatus } : j
      ),
    }));
  };

  const handleAddAgentMessage = (msg: AgentMessage) => {
    setState((prev) => ({
      ...prev,
      agentMessages: [...prev.agentMessages, msg],
    }));
  };

  const handleResetChat = () => {
    setState((prev) => ({
      ...prev,
      agentMessages: INITIAL_CAREER_STATE.agentMessages,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        profile={state.profile}
        readiness={readiness}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="lg:pl-[260px] flex min-h-screen flex-col">
        {/* Top Workspace Bar */}
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur-xs px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline font-medium text-slate-500 whitespace-nowrap">
                CareerOS
              </span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="truncate font-display font-semibold text-[#0B1530]">
                {MODULE_LABELS[activeModule]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 whitespace-nowrap">
              <span>Readiness</span>
              <span className="font-mono font-semibold text-violet-700 tabular-nums">
                {readiness.overall}/100
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveModule("agent")}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B1530] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#13224A] whitespace-nowrap shrink-0"
            >
              <Bot className="h-3.5 w-3.5 text-violet-300" />
              Career Agent
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-[1200px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModule}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeModule === "dashboard" && (
                  <DashboardOverview
                    state={state}
                    readiness={readiness}
                    onNavigate={setActiveModule}
                    onToggleGoal={handleToggleGoal}
                    onAddGoal={handleAddGoal}
                    onDeleteGoal={handleDeleteGoal}
                    onRunSkillGapScan={() => handleRunSkillGapScan()}
                    isScanningGaps={isScanningGaps}
                    gapError={gapError}
                  />
                )}

                {activeModule === "discover" && (
                  <DiscoverModule
                    profile={state.profile}
                    careers={state.discoveredCareers}
                    onUpdateProfile={handleUpdateProfile}
                    onSetCareers={handleSetCareers}
                    onSelectTargetRole={handleSelectTargetRole}
                  />
                )}

                {activeModule === "roadmap" && (
                  <RoadmapModule
                    profile={state.profile}
                    skillGap={state.skillGap}
                    roadmap={state.roadmap}
                    onSetRoadmap={handleSetRoadmap}
                    onToggleMilestone={handleToggleMilestone}
                    onAddMilestone={handleAddMilestone}
                  />
                )}

                {activeModule === "learn" && (
                  <LearnModule
                    profile={state.profile}
                    skillGap={state.skillGap}
                    resources={state.resources}
                    onRunSkillGapScan={() => handleRunSkillGapScan()}
                    isScanningGaps={isScanningGaps}
                    gapError={gapError}
                    onUpdateResourceProgress={handleUpdateResourceProgress}
                  />
                )}

                {activeModule === "projects" && (
                  <ProjectsModule
                    profile={state.profile}
                    skillGap={state.skillGap}
                    projects={state.projects}
                    onAddProjects={handleAddProjects}
                    onToggleDeliverable={handleToggleDeliverable}
                    onUpdateProjectStatus={handleUpdateProjectStatus}
                    onUpdateProjectRepo={handleUpdateProjectRepo}
                  />
                )}

                {activeModule === "opportunities" && (
                  <OpportunitiesModule
                    opportunities={state.opportunities}
                    onToggleSave={handleToggleSaveOpportunity}
                    onAddOpportunity={handleAddOpportunity}
                  />
                )}

                {activeModule === "identity" && (
                  <IdentityModule
                    profile={state.profile}
                    resume={state.resume}
                    projects={state.projects}
                    onUpdateProfile={handleUpdateProfile}
                    onUpdateResume={handleUpdateResume}
                  />
                )}

                {activeModule === "internships" && (
                  <InternshipsModule
                    profile={state.profile}
                    projects={state.projects}
                    internships={state.internships}
                    onUpdateApplyStatus={handleUpdateApplyStatus}
                  />
                )}

                {activeModule === "agent" && (
                  <AgentModule
                    state={state}
                    readiness={readiness}
                    onAddMessage={handleAddAgentMessage}
                    onResetChat={handleResetChat}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
