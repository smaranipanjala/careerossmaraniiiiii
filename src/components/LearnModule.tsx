import React, { useState } from "react";
import { Check, ExternalLink, RefreshCw, Search } from "lucide-react";
import {
  LearningResource,
  SkillGapAnalysis,
  StudentProfile,
} from "../types/career";

interface LearnModuleProps {
  profile: StudentProfile;
  skillGap: SkillGapAnalysis;
  resources: LearningResource[];
  onRunSkillGapScan: () => Promise<void>;
  isScanningGaps: boolean;
  gapError: string | null;
  onUpdateResourceProgress: (id: string, progress: number) => void;
}

export function LearnModule({
  profile,
  skillGap,
  resources,
  onRunSkillGapScan,
  isScanningGaps,
  gapError,
  onUpdateResourceProgress,
}: LearnModuleProps) {
  const [formatFilter, setFormatFilter] = useState<string>("All");
  const [query, setQuery] = useState("");

  const formats = ["All", "Course", "Interactive Lab", "Documentation"];

  const filteredResources = resources.filter((res) => {
    const matchesFormat =
      formatFilter === "All" || res.format === formatFilter;
    const matchesQuery =
      !query.trim() ||
      res.title.toLowerCase().includes(query.toLowerCase()) ||
      res.skillTag.toLowerCase().includes(query.toLowerCase()) ||
      res.provider.toLowerCase().includes(query.toLowerCase());
    return matchesFormat && matchesQuery;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-violet-700">
            Module 03 · Skill Gap Detection &amp; Free Courses
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1530]">
            Learn &amp; Upskill
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Inspect AI-detected gaps against{" "}
            <strong className="text-[#0B1530]">{profile.targetRole}</strong> and
            study using vetted, zero-cost learning tracks.
          </p>
        </div>

        <button
          type="button"
          onClick={onRunSkillGapScan}
          disabled={isScanningGaps}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <RefreshCw
            className={`h-4 w-4 ${isScanningGaps ? "animate-spin" : ""}`}
          />
          {isScanningGaps ? "Running Gap Scan..." : "Refresh AI Skill Gap Scan"}
        </button>
      </div>

      {gapError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {gapError}
        </div>
      )}

      {/* Skill Gap Detection Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0B1530]">
              Skill Gap Matrix
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {skillGap.summary}
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
            Est. {skillGap.estimatedWeeksToReady} weeks to close
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2.5 pr-4">Missing / Target Skill</th>
                <th className="py-2.5 px-4">Priority</th>
                <th className="py-2.5 px-4 text-right">Current / Target</th>
                <th className="py-2.5 pl-4">Recommended Free Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {skillGap.gaps.map((gap) => {
                const priorityStyle =
                  gap.priority === "High"
                    ? "text-red-700"
                    : gap.priority === "Medium"
                    ? "text-amber-700"
                    : "text-emerald-700";

                return (
                  <tr key={gap.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 pr-4 align-top">
                      <p className="font-medium text-slate-900">{gap.skill}</p>
                      <p className="mt-0.5 text-xs text-slate-500 max-w-xs">
                        {gap.reason}
                      </p>
                    </td>
                    <td className={`py-3.5 px-4 align-top text-xs font-semibold ${priorityStyle}`}>
                      {gap.priority} Priority
                    </td>
                    <td className="py-3.5 px-4 align-top text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      Lv {gap.currentLevel} / Lv {gap.targetLevel}
                    </td>
                    <td className="py-3.5 pl-4 align-top">
                      <p className="text-xs font-medium text-slate-800">
                        {gap.actionStep}
                      </p>
                      <p className="mt-0.5 text-xs text-violet-700">
                        Free resource: {gap.freeResource}
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Free Learning Resources */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-lg font-semibold text-[#0B1530]">
            Curated Free Learning Library
          </h2>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search skill or provider..."
                className="w-full sm:w-56 rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {formats.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormatFilter(fmt)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    formatFilter === fmt
                      ? "bg-white text-[#0B1530] shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredResources.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No free resources match your current search. Clear the filter to
            view all tracks.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((res) => (
              <article
                key={res.id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs text-slate-500">
                    {res.provider} · {res.format} · {res.cost}
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#0B1530]">
                    {res.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600">
                    Focus: {res.skillTag} ·{" "}
                    <span className="font-mono tabular-nums">
                      {res.durationHours}h
                    </span>
                  </p>
                </div>

                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">Progress</span>
                    <span className="font-mono font-medium text-[#0B1530] tabular-nums">
                      {res.progressPercent}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={res.progressPercent}
                    onChange={(e) =>
                      onUpdateResourceProgress(res.id, Number(e.target.value))
                    }
                    aria-label={`Progress for ${res.title}`}
                    className="w-full accent-violet-600 cursor-pointer"
                  />

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateResourceProgress(
                          res.id,
                          res.completed ? 0 : 100
                        )
                      }
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        res.completed
                          ? "text-emerald-700"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {res.completed ? "Completed" : "Mark Complete"}
                    </button>

                    <a
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 hover:text-violet-800 whitespace-nowrap"
                    >
                      Open Free Course
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
