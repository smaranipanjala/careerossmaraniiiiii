import React, { useState } from "react";
import { Check, Plus, RefreshCw } from "lucide-react";
import {
  RoadmapMilestone,
  RoadmapPhase,
  SkillGapAnalysis,
  StudentProfile,
} from "../types/career";
import { generateRoadmapAi } from "../services/aiClient";

interface RoadmapModuleProps {
  profile: StudentProfile;
  skillGap: SkillGapAnalysis;
  roadmap: RoadmapPhase[];
  onSetRoadmap: (phases: RoadmapPhase[]) => void;
  onToggleMilestone: (phaseId: string, milestoneId: string) => void;
  onAddMilestone: (
    phaseId: string,
    milestone: Omit<RoadmapMilestone, "id" | "completed">
  ) => void;
}

export function RoadmapModule({
  profile,
  skillGap,
  roadmap,
  onSetRoadmap,
  onToggleMilestone,
  onAddMilestone,
}: RoadmapModuleProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addingPhaseId, setAddingPhaseId] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState("");
  const [customSkill, setCustomSkill] = useState("");
  const [customHours, setCustomHours] = useState(4);

  const allMilestones = roadmap.flatMap((p) => p.milestones);
  const completedCount = allMilestones.filter((m) => m.completed).length;
  const totalHoursRemaining = allMilestones
    .filter((m) => !m.completed)
    .reduce((sum, m) => sum + m.estimatedHours, 0);
  const overallPercent =
    allMilestones.length > 0
      ? Math.round((completedCount / allMilestones.length) * 100)
      : 0;

  const handleGenerateAiRoadmap = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await generateRoadmapAi({
        targetRole: profile.targetRole,
        currentSkills: profile.skills,
        gaps: skillGap.gaps.map((g) => ({ skill: g.skill })),
        weeklyHours: profile.weeklyHours,
      });
      if (res.phases?.length) {
        const mapped: RoadmapPhase[] = res.phases.map((p, pIdx) => ({
          id: `ai-ph-${Date.now()}-${pIdx}`,
          phaseNumber: p.phaseNumber || pIdx + 1,
          title: p.title,
          durationWeeks: p.durationWeeks,
          focus: p.focus,
          milestones: p.milestones.map((m, mIdx) => ({
            id: `ai-ms-${Date.now()}-${pIdx}-${mIdx}`,
            title: m.title,
            skillTag: m.skillTag,
            estimatedHours: m.estimatedHours,
            freeResourceName: m.freeResourceName,
            completed: false,
          })),
        }));
        onSetRoadmap(mapped);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate roadmap."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent, phaseId: string) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    onAddMilestone(phaseId, {
      title: customTitle.trim(),
      skillTag: customSkill.trim() || "Custom Study",
      estimatedHours: Math.max(1, customHours),
      freeResourceName: "Self-directed study",
    });
    setCustomTitle("");
    setCustomSkill("");
    setAddingPhaseId(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-violet-700">
            Module 02 · Personalized Curriculum
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1530]">
            Career Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Sequenced milestones tailored to{" "}
            <strong className="text-[#0B1530]">{profile.targetRole}</strong> at{" "}
            <span className="font-mono tabular-nums">
              {profile.weeklyHours} hrs/week
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateAiRoadmap}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Generating Roadmap..." : "Regenerate AI Roadmap"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary Strip */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Overall Roadmap Completion
            </p>
            <p className="mt-1 font-display text-xl font-bold text-[#0B1530] tabular-nums">
              {overallPercent}% complete ({completedCount} of{" "}
              {allMilestones.length} milestones)
            </p>
          </div>
          <div className="text-sm text-slate-600 font-mono tabular-nums">
            {totalHoursRemaining} hrs remaining · ~
            {Math.max(1, Math.ceil(totalHoursRemaining / profile.weeklyHours))}{" "}
            weeks left
          </div>
        </div>
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-violet-600 transition-all duration-300"
            style={{ width: `${overallPercent}%` }}
          />
        </div>
      </div>

      {/* Sequential Phases */}
      <div className="space-y-6">
        {roadmap.map((phase) => {
          const doneInPhase = phase.milestones.filter((m) => m.completed).length;
          return (
            <section
              key={phase.id}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-violet-700">
                    Phase 0{phase.phaseNumber} · {phase.durationWeeks} weeks
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#0B1530]">
                    {phase.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{phase.focus}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                    {doneInPhase}/{phase.milestones.length} done
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAddingPhaseId(
                        addingPhaseId === phase.id ? null : phase.id
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Step
                  </button>
                </div>
              </div>

              {addingPhaseId === phase.id && (
                <form
                  onSubmit={(e) => handleCustomSubmit(e, phase.id)}
                  className="mt-4 flex flex-col gap-2 rounded-lg bg-slate-50 p-3 sm:flex-row"
                >
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Milestone title..."
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    placeholder="Skill focus"
                    className="w-full sm:w-36 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={customHours}
                    onChange={(e) => setCustomHours(Number(e.target.value))}
                    aria-label="Estimated hours"
                    className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm tabular-nums focus:border-violet-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0B1530] px-4 py-2 text-xs font-medium text-white hover:bg-[#13224A] whitespace-nowrap"
                  >
                    Save
                  </button>
                </form>
              )}

              <ul className="divide-y divide-slate-100 mt-2">
                {phase.milestones.map((ms) => (
                  <li key={ms.id} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleMilestone(phase.id, ms.id)}
                      className="flex w-full items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                          ms.completed
                            ? "border-violet-600 bg-violet-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {ms.completed && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium ${
                            ms.completed
                              ? "text-slate-400 line-through"
                              : "text-slate-900"
                          }`}
                        >
                          {ms.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {ms.skillTag} ·{" "}
                          <span className="font-mono tabular-nums">
                            {ms.estimatedHours}h
                          </span>{" "}
                          · Free resource: {ms.freeResourceName}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
