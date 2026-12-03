import React, { useState } from "react";
import { Download, Plus, Printer, Sparkles, Trash2 } from "lucide-react";
import {
  ProjectItem,
  ResumeData,
  StudentProfile,
} from "../types/career";
import { improveResumeAi } from "../services/aiClient";

interface IdentityModuleProps {
  profile: StudentProfile;
  resume: ResumeData;
  projects: ProjectItem[];
  onUpdateProfile: (updater: (prev: StudentProfile) => StudentProfile) => void;
  onUpdateResume: (updater: (prev: ResumeData) => ResumeData) => void;
}

export function IdentityModule({
  profile,
  resume,
  projects,
  onUpdateProfile,
  onUpdateResume,
}: IdentityModuleProps) {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<{
    improvedSummary: string;
    linkedinHeadline: string;
    improvedBullets: string[];
    atsFeedback: string[];
  } | null>(null);

  const showcaseProjects = projects.filter(
    (p) => p.status === "Completed" || p.status === "In Progress"
  );

  const handleRunAiOptimizer = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const allBullets = resume.experiences.flatMap((e) => e.bullets);
      const res = await improveResumeAi({
        targetRole: profile.targetRole,
        summary: resume.summary,
        bullets: allBullets,
        skills: profile.skills.map((s) => s.name),
      });
      setAiSuggestion(res);
      if (res.atsFeedback?.length) {
        onUpdateResume((prev) => ({ ...prev, atsFeedback: res.atsFeedback }));
      }
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "Failed to optimize resume."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplySuggestion = () => {
    if (!aiSuggestion) return;
    onUpdateResume((prev) => {
      const updatedExp = [...prev.experiences];
      if (updatedExp[0] && aiSuggestion.improvedBullets.length > 0) {
        updatedExp[0] = {
          ...updatedExp[0],
          bullets: aiSuggestion.improvedBullets.slice(
            0,
            Math.max(2, updatedExp[0].bullets.length)
          ),
        };
      }
      return {
        ...prev,
        summary: aiSuggestion.improvedSummary || prev.summary,
        headline: aiSuggestion.linkedinHeadline || prev.headline,
        experiences: updatedExp,
      };
    });
    setAiSuggestion(null);
  };

  const handleAddExperience = () => {
    onUpdateResume((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        {
          id: `exp-${Date.now()}`,
          role: "Student Engineering Contributor",
          organization: "Campus Organization",
          timeframe: "2026",
          bullets: [
            "Designed and shipped a student-facing feature improving team workflow.",
          ],
        },
      ],
    }));
  };

  const handleDownloadMarkdown = () => {
    const md = `# ${profile.name}
${resume.headline}
${resume.email} | ${resume.location} | ${resume.github} | ${resume.linkedin}

## Summary
${resume.summary}

## Education
**${profile.university}** — ${profile.major} (Expected ${profile.gradYear}) · GPA: ${resume.gpa}

## Technical Skills
${profile.skills.map((s) => s.name).join(", ")}

## Experience
${resume.experiences
  .map(
    (e) =>
      `### ${e.role} — ${e.organization} (${e.timeframe})\n${e.bullets
        .map((b) => `- ${b}`)
        .join("\n")}`
  )
  .join("\n\n")}

## Selected Projects
${showcaseProjects
  .map(
    (p) =>
      `### ${p.title} (${p.techStack.join(", ")})\n- ${p.summary}`
  )
  .join("\n\n")}
`;

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${profile.name.toLowerCase().replace(/\s+/g, "_")}_resume.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-violet-700">
            Module 06 · Resume Builder &amp; Portfolio Identity
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1530]">
            Professional Identity
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Edit your recruiter-ready resume, auto-sync shipped projects, and
            run AI ATS optimization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRunAiOptimizer}
            disabled={aiLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-60 whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            {aiLoading ? "Optimizing..." : "AI Resume Optimizer"}
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B1530] hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Export MD
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1530] px-3.5 py-2.5 text-sm font-medium text-white hover:bg-[#13224A] whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Print / PDF
          </button>
        </div>
      </div>

      {aiError && (
        <div className="no-print rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {aiError}
        </div>
      )}

      {aiSuggestion && (
        <div className="no-print rounded-xl border border-violet-200 bg-violet-50/70 p-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B1530]">
                AI Optimization Ready
              </h2>
              <p className="text-xs text-slate-600">
                Suggested LinkedIn headline:{" "}
                <strong>{aiSuggestion.linkedinHeadline}</strong>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAiSuggestion(null)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={handleApplySuggestion}
                className="rounded-lg bg-violet-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-violet-700"
              >
                Apply to Resume
              </button>
            </div>
          </div>
          <p className="text-sm text-slate-700">
            <strong className="text-[#0B1530]">Enhanced Summary:</strong>{" "}
            {aiSuggestion.improvedSummary}
          </p>
          <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
            {aiSuggestion.improvedBullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Split Workspace: Editor (Left) + Live Resume Sheet (Right) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Editor Column */}
        <div className="no-print xl:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#0B1530]">
                Identity Details
              </h2>
              <select
                value={resume.template}
                onChange={(e) =>
                  onUpdateResume((prev) => ({
                    ...prev,
                    template: e.target.value as ResumeData["template"],
                  }))
                }
                aria-label="Resume template style"
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-[#0B1530]"
              >
                <option value="Modern Navy">Modern Navy</option>
                <option value="Classic Minimal">Classic Minimal</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    onUpdateProfile((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  University
                </label>
                <input
                  type="text"
                  value={profile.university}
                  onChange={(e) =>
                    onUpdateProfile((prev) => ({
                      ...prev,
                      university: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={resume.email}
                  onChange={(e) =>
                    onUpdateResume((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  GPA
                </label>
                <input
                  type="text"
                  value={resume.gpa}
                  onChange={(e) =>
                    onUpdateResume((prev) => ({ ...prev, gpa: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  GitHub
                </label>
                <input
                  type="text"
                  value={resume.github}
                  onChange={(e) =>
                    onUpdateResume((prev) => ({
                      ...prev,
                      github: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  LinkedIn
                </label>
                <input
                  type="text"
                  value={resume.linkedin}
                  onChange={(e) =>
                    onUpdateResume((prev) => ({
                      ...prev,
                      linkedin: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Professional Headline
              </label>
              <input
                type="text"
                value={resume.headline}
                onChange={(e) =>
                  onUpdateResume((prev) => ({
                    ...prev,
                    headline: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Executive Summary
              </label>
              <textarea
                rows={3}
                value={resume.summary}
                onChange={(e) =>
                  onUpdateResume((prev) => ({
                    ...prev,
                    summary: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Experience Editor */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#0B1530]">
                Experience &amp; Leadership
              </h2>
              <button
                type="button"
                onClick={handleAddExperience}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Role
              </button>
            </div>

            <div className="space-y-4 divide-y divide-slate-100">
              {resume.experiences.map((exp, expIdx) => (
                <div key={exp.id} className="pt-4 first:pt-0 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) =>
                        onUpdateResume((prev) => ({
                          ...prev,
                          experiences: prev.experiences.map((item, i) =>
                            i === expIdx
                              ? { ...item, role: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateResume((prev) => ({
                          ...prev,
                          experiences: prev.experiences.filter(
                            (_, i) => i !== expIdx
                          ),
                        }))
                      }
                      aria-label="Remove experience"
                      className="p-1.5 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={exp.organization}
                      onChange={(e) =>
                        onUpdateResume((prev) => ({
                          ...prev,
                          experiences: prev.experiences.map((item, i) =>
                            i === expIdx
                              ? { ...item, organization: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs"
                    />
                    <input
                      type="text"
                      value={exp.timeframe}
                      onChange={(e) =>
                        onUpdateResume((prev) => ({
                          ...prev,
                          experiences: prev.experiences.map((item, i) =>
                            i === expIdx
                              ? { ...item, timeframe: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs"
                    />
                  </div>

                  <textarea
                    rows={3}
                    value={exp.bullets.join("\n")}
                    onChange={(e) =>
                      onUpdateResume((prev) => ({
                        ...prev,
                        experiences: prev.experiences.map((item, i) =>
                          i === expIdx
                            ? {
                                ...item,
                                bullets: e.target.value.split("\n"),
                              }
                            : item
                        ),
                      }))
                    }
                    placeholder="One achievement bullet per line..."
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs leading-relaxed"
                  />
                </div>
              ))}
            </div>

            {resume.atsFeedback.length > 0 && (
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-[#0B1530]">
                  ATS Checklist Notes
                </p>
                <ul className="mt-1.5 list-disc pl-4 text-xs text-slate-600 space-y-1">
                  {resume.atsFeedback.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Live Resume Sheet Preview */}
        <div className="xl:col-span-7">
          <div className="print-only-sheet rounded-xl border border-slate-200 bg-white p-8 sm:p-10 text-slate-900">
            <header
              className={`border-b pb-5 ${
                resume.template === "Modern Navy"
                  ? "border-[#0B1530]"
                  : "border-slate-300"
              }`}
            >
              <h2
                className={`font-display text-2xl font-bold tracking-tight ${
                  resume.template === "Modern Navy"
                    ? "text-[#0B1530]"
                    : "text-slate-900"
                }`}
              >
                {profile.name}
              </h2>
              <p className="mt-1 text-sm font-medium text-violet-800">
                {resume.headline}
              </p>
              <p className="mt-2 text-xs text-slate-600">
                {resume.email} · {resume.location} · {resume.github} ·{" "}
                {resume.linkedin}
              </p>
            </header>

            <div className="mt-5 space-y-5 text-sm">
              <section>
                <h3 className="font-display text-xs font-bold tracking-wider uppercase text-[#0B1530] border-b border-slate-200 pb-1">
                  Summary
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  {resume.summary}
                </p>
              </section>

              <section>
                <h3 className="font-display text-xs font-bold tracking-wider uppercase text-[#0B1530] border-b border-slate-200 pb-1">
                  Education
                </h3>
                <div className="mt-2 flex items-baseline justify-between text-xs">
                  <div>
                    <strong className="text-slate-900">
                      {profile.university}
                    </strong>{" "}
                    — {profile.major}
                  </div>
                  <span className="font-mono text-slate-600 tabular-nums">
                    Expected {profile.gradYear} · GPA {resume.gpa}
                  </span>
                </div>
              </section>

              <section>
                <h3 className="font-display text-xs font-bold tracking-wider uppercase text-[#0B1530] border-b border-slate-200 pb-1">
                  Technical Skills
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  {profile.skills.map((s) => s.name).join(" · ")}
                </p>
              </section>

              <section>
                <h3 className="font-display text-xs font-bold tracking-wider uppercase text-[#0B1530] border-b border-slate-200 pb-1">
                  Experience
                </h3>
                <div className="mt-2 space-y-3.5">
                  {resume.experiences.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <p className="font-semibold text-slate-900">
                          {exp.role} · {exp.organization}
                        </p>
                        <span className="font-mono text-slate-500 whitespace-nowrap">
                          {exp.timeframe}
                        </span>
                      </div>
                      <ul className="mt-1 list-disc pl-4 text-xs leading-relaxed text-slate-700 space-y-0.5">
                        {exp.bullets
                          .filter((b) => b.trim())
                          .map((bullet, idx) => (
                            <li key={idx}>{bullet}</li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="font-display text-xs font-bold tracking-wider uppercase text-[#0B1530] border-b border-slate-200 pb-1">
                  Selected Engineering Projects
                </h3>
                <div className="mt-2 space-y-3">
                  {showcaseProjects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <p className="font-semibold text-slate-900">
                          {proj.title}
                        </p>
                        <span className="text-slate-500">
                          {proj.techStack.join(", ")}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                        {proj.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
