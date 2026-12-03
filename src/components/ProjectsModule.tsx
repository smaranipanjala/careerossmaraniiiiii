import React, { useState } from "react";
import { Check, ExternalLink, Plus, Sparkles } from "lucide-react";
import {
  ProjectItem,
  SkillGapAnalysis,
  StudentProfile,
} from "../types/career";
import { recommendProjectsAi } from "../services/aiClient";

interface ProjectsModuleProps {
  profile: StudentProfile;
  skillGap: SkillGapAnalysis;
  projects: ProjectItem[];
  onAddProjects: (newProjects: ProjectItem[]) => void;
  onToggleDeliverable: (projectId: string, index: number) => void;
  onUpdateProjectStatus: (
    projectId: string,
    status: ProjectItem["status"]
  ) => void;
  onUpdateProjectRepo: (projectId: string, repoUrl: string) => void;
}

export function ProjectsModule({
  profile,
  skillGap,
  projects,
  onAddProjects,
  onToggleDeliverable,
  onUpdateProjectStatus,
  onUpdateProjectRepo,
}: ProjectsModuleProps) {
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customSummary, setCustomSummary] = useState("");
  const [customStack, setCustomStack] = useState("");

  const statuses = ["All", "Recommended", "In Progress", "Completed"];

  const filteredProjects = projects.filter(
    (p) => statusFilter === "All" || p.status === statusFilter
  );

  const handleGenerateAiProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await recommendProjectsAi({
        targetRole: profile.targetRole,
        gaps: skillGap.gaps.map((g) => ({ skill: g.skill })),
        interests: profile.interests,
      });
      if (res.projects?.length) {
        const mapped: ProjectItem[] = res.projects.map((p, idx) => ({
          id: `ai-proj-${Date.now()}-${idx}`,
          title: p.title,
          difficulty: p.difficulty || "Intermediate",
          estimatedHours: p.estimatedHours || 16,
          summary: p.summary,
          whyRecommended: p.whyRecommended,
          skillsClosed: p.skillsClosed || [],
          techStack: p.techStack || [],
          deliverables: p.deliverables || [],
          completedDeliverables: (p.deliverables || []).map(() => false),
          status: "Recommended",
        }));
        onAddProjects(mapped);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to generate smart project recommendations."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const newProj: ProjectItem = {
      id: `custom-proj-${Date.now()}`,
      title: customTitle.trim(),
      difficulty: "Intermediate",
      estimatedHours: 14,
      summary:
        customSummary.trim() ||
        "Student-designed portfolio build demonstrating practical engineering depth.",
      whyRecommended: "Custom capstone aligned with your career portfolio.",
      skillsClosed: [profile.targetRole],
      techStack: customStack
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      deliverables: [
        "Core feature implementation & clean state architecture",
        "Automated tests and error handling",
        "Public README with screenshots and setup instructions",
      ],
      completedDeliverables: [false, false, false],
      status: "In Progress",
    };
    onAddProjects([newProj]);
    setCustomTitle("");
    setCustomSummary("");
    setCustomStack("");
    setShowCustomForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-violet-700">
            Module 04 · Smart Project Recommendations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1530]">
            Build Projects
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Portfolio blueprints selected to close your exact skill gaps and
            prove job readiness to engineering recruiters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowCustomForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B1530] hover:bg-slate-50 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Custom Project
          </button>
          <button
            type="button"
            onClick={handleGenerateAiProjects}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700 disabled:opacity-60 whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? "Generating Projects..." : "AI Project Recommendations"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {showCustomForm && (
        <form
          onSubmit={handleAddCustomProject}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <h2 className="font-display text-base font-semibold text-[#0B1530]">
            Add Custom Portfolio Project
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Project title..."
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
              required
            />
            <input
              type="text"
              value={customStack}
              onChange={(e) => setCustomStack(e.target.value)}
              placeholder="Tech stack (comma separated: React, Node.js, SQL)"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <textarea
            value={customSummary}
            onChange={(e) => setCustomSummary(e.target.value)}
            placeholder="Brief problem statement and scope..."
            rows={2}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0B1530] px-4 py-2 text-xs font-medium text-white hover:bg-[#13224A]"
            >
              Create Project
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? "bg-white text-[#0B1530] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {filteredProjects.length} projects
        </span>
      </div>

      {/* Project Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {filteredProjects.map((project) => {
          const doneCount = project.completedDeliverables.filter(Boolean).length;
          const totalDeliverables = project.deliverables.length;

          return (
            <article
              key={project.id}
              className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      {project.difficulty} ·{" "}
                      <span className="font-mono tabular-nums">
                        {project.estimatedHours}h
                      </span>{" "}
                      · Closes: {project.skillsClosed.join(", ")}
                    </p>
                    <h2 className="mt-1 font-display text-lg font-bold text-[#0B1530]">
                      {project.title}
                    </h2>
                  </div>

                  <select
                    value={project.status}
                    onChange={(e) =>
                      onUpdateProjectStatus(
                        project.id,
                        e.target.value as ProjectItem["status"]
                      )
                    }
                    aria-label={`Status for ${project.title}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-[#0B1530] focus:border-violet-500 focus:outline-none shrink-0"
                  >
                    <option value="Recommended">Recommended</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {project.summary}
                </p>
                <p className="mt-2 text-xs text-violet-800">
                  <span className="font-semibold">Smart match:</span>{" "}
                  {project.whyRecommended}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Tech stack: {project.techStack.join(" · ")}
                </p>

                {/* Deliverables Checklist */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span className="font-medium text-slate-700">
                      Deliverables Checklist
                    </span>
                    <span className="font-mono tabular-nums">
                      {doneCount}/{totalDeliverables}
                    </span>
                  </div>
                  <ul className="space-y-2">
                    {project.deliverables.map((item, idx) => {
                      const checked = Boolean(
                        project.completedDeliverables[idx]
                      );
                      return (
                        <li key={idx}>
                          <button
                            type="button"
                            onClick={() => onToggleDeliverable(project.id, idx)}
                            className="flex w-full items-start gap-2.5 text-left text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded"
                          >
                            <span
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                checked
                                  ? "border-violet-600 bg-violet-600 text-white"
                                  : "border-slate-300 bg-white"
                              }`}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                            <span
                              className={
                                checked
                                  ? "text-slate-400 line-through"
                                  : "text-slate-700"
                              }
                            >
                              {item}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                <input
                  type="url"
                  value={project.repoUrl ?? ""}
                  onChange={(e) =>
                    onUpdateProjectRepo(project.id, e.target.value)
                  }
                  placeholder="Attach GitHub repo or live demo URL..."
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
                />
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Open project repository"
                    className="rounded-lg border border-slate-200 p-2 text-violet-700 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
