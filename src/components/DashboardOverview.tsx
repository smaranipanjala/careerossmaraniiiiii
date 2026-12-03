import React, { useState } from "react";
import {
  ArrowRight,
  Bot,
  Check,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  CareerOSState,
  DailyGoal,
  ModuleId,
  ReadinessBreakdown,
} from "../types/career";
import {
  computeJobMatch,
  STUDIO_HERO_URL,
} from "../data/initialCareerData";

interface DashboardOverviewProps {
  state: CareerOSState;
  readiness: ReadinessBreakdown;
  onNavigate: (module: ModuleId) => void;
  onToggleGoal: (goalId: string) => void;
  onAddGoal: (goal: Omit<DailyGoal, "id" | "completed">) => void;
  onDeleteGoal: (goalId: string) => void;
  onRunSkillGapScan: () => Promise<void>;
  isScanningGaps: boolean;
  gapError: string | null;
}

export function DashboardOverview({
  state,
  readiness,
  onNavigate,
  onToggleGoal,
  onAddGoal,
  onDeleteGoal,
  onRunSkillGapScan,
  isScanningGaps,
  gapError,
}: DashboardOverviewProps) {
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalCategory, setNewGoalCategory] =
    useState<DailyGoal["category"]>("Skill");
  const [newGoalMins, setNewGoalMins] = useState(30);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const completedGoals = state.dailyGoals.filter((g) => g.completed).length;
  const totalGoals = state.dailyGoals.length;

  const topJobs = [...state.internships]
    .map((job) => ({
      job,
      match: computeJobMatch(job, state.profile.skills),
    }))
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 3);

  const activeProjects = state.projects.slice(0, 2);
  const highPriorityGaps = state.skillGap.gaps.slice(0, 3);

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGoalTitle.trim();
    if (!trimmed) return;
    onAddGoal({
      title: trimmed,
      category: newGoalCategory,
      durationMins: Math.max(10, Math.min(180, newGoalMins)),
    });
    setNewGoalTitle("");
  };

  // Radial gauge math
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (readiness.overall / 100) * circumference;

  return (
    <div className="space-y-8">
      {/* Primary Hero & Readiness Anchor */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-8 flex flex-col justify-between rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 md:items-stretch flex-1">
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-violet-700">
                  Student Workspace · Class of {state.profile.gradYear}
                </p>
                <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1530]">
                  Welcome back, {state.profile.name.split(" ")[0]}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 max-w-xl">
                  You are tracking toward{" "}
                  <span className="font-semibold text-[#0B1530]">
                    {state.profile.targetRole}
                  </span>
                  . Complete today&apos;s focus tasks and close your top skill gaps to
                  boost internship match rates.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onRunSkillGapScan}
                  disabled={isScanningGaps}
                  className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700 disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isScanningGaps ? "animate-spin" : ""}`}
                  />
                  {isScanningGaps ? "Scanning Gaps..." : "Run AI Skill Gap Scan"}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("agent")}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#0B1530] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Bot className="h-4 w-4 text-violet-600" />
                  Ask Career Agent
                </button>
              </div>

              {gapError && (
                <p className="mt-3 text-xs font-medium text-red-600">
                  {gapError}
                </p>
              )}
            </div>

            <div className="md:col-span-5 relative min-h-[200px] bg-[#0B1530]">
              {!heroImgFailed ? (
                <img
                  src={STUDIO_HERO_URL}
                  alt="Modern student career studio workspace"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0B1530] to-violet-900 p-6 text-white">
                  <span className="font-display text-lg font-semibold">
                    CareerOS Studio
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Career Readiness Score Card */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-[#0B1530] p-6 text-white flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Career Readiness Score
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Live score across skills, roadmap, projects &amp; resume
              </p>
            </div>
            <span className="font-mono text-xs text-violet-300 tabular-nums whitespace-nowrap">
              {state.profile.streakDays}d streak
            </span>
          </div>

          <div className="my-5 flex items-center gap-6">
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#8B5CF6"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-2xl font-bold text-white tabular-nums">
                  {readiness.overall}
                </span>
                <span className="text-[11px] text-slate-300">of 100</span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Skill Coverage</span>
                <span className="font-mono font-medium text-white tabular-nums">
                  {readiness.skillsScore}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Roadmap Progress</span>
                <span className="font-mono font-medium text-white tabular-nums">
                  {readiness.roadmapScore}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Portfolio Proof</span>
                <span className="font-mono font-medium text-white tabular-nums">
                  {readiness.projectsScore}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Identity &amp; Resume</span>
                <span className="font-mono font-medium text-white tabular-nums">
                  {readiness.identityScore}%
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("roadmap")}
            className="flex w-full items-center justify-between rounded-lg bg-[#13224A] px-4 py-2.5 text-xs font-medium text-slate-100 transition-colors hover:bg-violet-600"
          >
            <span>Est. {state.skillGap.estimatedWeeksToReady} weeks to interview-ready</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* 4-Column Quick Metrics Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate("discover")}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-violet-300"
        >
          <p className="text-xs font-medium text-slate-500">Tracked Skills</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1530] tabular-nums">
            {state.profile.skills.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {state.skillGap.gaps.length} priority gaps detected
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("roadmap")}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-violet-300"
        >
          <p className="text-xs font-medium text-slate-500">Roadmap Milestones</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1530] tabular-nums">
            {state.roadmap.flatMap((p) => p.milestones).filter((m) => m.completed).length}/
            {state.roadmap.flatMap((p) => p.milestones).length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {state.profile.weeklyHours} hrs/week pace
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("projects")}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-violet-300"
        >
          <p className="text-xs font-medium text-slate-500">Portfolio Projects</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1530] tabular-nums">
            {state.projects.filter((p) => p.status !== "Recommended").length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {state.projects.filter((p) => p.status === "Completed").length} shipped ·{" "}
            {state.projects.filter((p) => p.status === "In Progress").length} active
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("internships")}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-violet-300"
        >
          <p className="text-xs font-medium text-slate-500">Internship Pipeline</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1530] tabular-nums">
            {state.internships.filter((j) => j.applyStatus !== "None").length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {topJobs[0]?.match.score ?? 0}% top skill match
          </p>
        </button>
      </section>

      {/* Main Split: Personalized Daily Goals & AI Skill Gap Detection */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Personalized Daily Goals */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0B1530]">
                Personalized Daily Goals
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                <span className="font-mono tabular-nums">
                  {completedGoals}/{totalGoals}
                </span>{" "}
                completed today · Focus on closing your top gaps
              </p>
            </div>
            <button
              type="button"
              onClick={onRunSkillGapScan}
              disabled={isScanningGaps}
              className="text-xs font-medium text-violet-700 hover:text-violet-800 whitespace-nowrap shrink-0"
            >
              AI Refresh
            </button>
          </div>

          <ul className="divide-y divide-slate-100 my-2">
            {state.dailyGoals.map((goal) => (
              <li
                key={goal.id}
                className="flex items-center justify-between gap-3 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => onToggleGoal(goal.id)}
                  className="flex flex-1 items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md"
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      goal.completed
                        ? "border-violet-600 bg-violet-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {goal.completed && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium ${
                        goal.completed
                          ? "text-slate-400 line-through"
                          : "text-slate-900"
                      }`}
                    >
                      {goal.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {goal.category} ·{" "}
                      <span className="font-mono tabular-nums">
                        {goal.durationMins} min
                      </span>
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteGoal(goal.id)}
                  aria-label={`Remove ${goal.title}`}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>

          <form
            onSubmit={handleGoalSubmit}
            className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row"
          >
            <input
              type="text"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              placeholder="Add a custom study goal..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <select
                value={newGoalCategory}
                onChange={(e) =>
                  setNewGoalCategory(e.target.value as DailyGoal["category"])
                }
                aria-label="Goal category"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-violet-500 focus:outline-none"
              >
                <option value="Skill">Skill</option>
                <option value="Project">Project</option>
                <option value="Roadmap">Roadmap</option>
                <option value="Career">Career</option>
              </select>
              <input
                type="number"
                min={10}
                max={180}
                value={newGoalMins}
                onChange={(e) => setNewGoalMins(Number(e.target.value))}
                aria-label="Duration in minutes"
                className="w-16 rounded-lg border border-slate-200 px-2 py-2 font-mono text-xs text-slate-700 tabular-nums focus:border-violet-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-[#0B1530] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#13224A] whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </form>
        </div>

        {/* AI Skill Gap Detection Overview */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1530]">
                  AI Skill Gap Detection
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Target: {state.skillGap.targetRole} · {state.skillGap.lastAnalyzedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("learn")}
                className="text-xs font-medium text-violet-700 hover:text-violet-800 whitespace-nowrap shrink-0"
              >
                Full Analysis
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {state.skillGap.summary}
            </p>

            <div className="mt-5 space-y-4">
              {highPriorityGaps.map((gap) => {
                const progressPct = Math.round(
                  (gap.currentLevel / gap.targetLevel) * 100
                );
                const priorityText =
                  gap.priority === "High"
                    ? "text-red-700"
                    : gap.priority === "Medium"
                    ? "text-amber-700"
                    : "text-emerald-700";

                return (
                  <div key={gap.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-slate-900">
                        {gap.skill}
                      </span>
                      <span className="text-xs text-slate-500">
                        <span className={`font-medium ${priorityText}`}>
                          {gap.priority} Priority
                        </span>{" "}
                        ·{" "}
                        <span className="font-mono tabular-nums">
                          Lv {gap.currentLevel}/{gap.targetLevel}
                        </span>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-violet-600 transition-all duration-300"
                        style={{ width: `${Math.min(100, progressPct)}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500">{gap.actionStep}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600">
            <span>
              Matched strengths:{" "}
              <span className="font-medium text-slate-900">
                {state.skillGap.matchedSkills.slice(0, 4).join(", ")}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              className="font-medium text-violet-700 hover:text-violet-800 whitespace-nowrap shrink-0"
            >
              Close via Projects
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Row: Smart Project Recommendations & Top Internship Matches */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-semibold text-[#0B1530]">
              Smart Project Recommendations
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              className="text-xs font-medium text-violet-700 hover:text-violet-800 whitespace-nowrap"
            >
              Open Workspace
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {activeProjects.map((project) => (
              <div key={project.id} className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    {project.title}
                  </h3>
                  <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {project.estimatedHours}h · {project.status}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {project.whyRecommended}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Stack: {project.techStack.join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-semibold text-[#0B1530]">
              Top Internship Matches
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("internships")}
              className="text-xs font-medium text-violet-700 hover:text-violet-800 whitespace-nowrap"
            >
              Explore All
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {topJobs.map(({ job, match }) => (
              <div key={job.id} className="py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-sm font-semibold text-slate-900">
                    {job.roleTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {job.company} · {job.workMode} · {job.compensation}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600">
                    Matched: {match.matched.join(", ") || "Foundations"}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono text-sm font-semibold text-violet-700 tabular-nums">
                    {match.score}% match
                  </span>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {job.applyStatus === "None" ? "Not applied" : job.applyStatus}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
