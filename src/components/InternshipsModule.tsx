import React, { useState } from "react";
import { Search, Sparkles, X } from "lucide-react";
import {
  InternshipJob,
  ProjectItem,
  StudentProfile,
} from "../types/career";
import { computeJobMatch } from "../data/initialCareerData";
import { generateCoverLetterAi } from "../services/aiClient";

interface InternshipsModuleProps {
  profile: StudentProfile;
  projects: ProjectItem[];
  internships: InternshipJob[];
  onUpdateApplyStatus: (
    jobId: string,
    status: InternshipJob["applyStatus"]
  ) => void;
}

export function InternshipsModule({
  profile,
  projects,
  internships,
  onUpdateApplyStatus,
}: InternshipsModuleProps) {
  const [workModeFilter, setWorkModeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [query, setQuery] = useState("");

  const [selectedJob, setSelectedJob] = useState<InternshipJob | null>(null);
  const [pitchLoading, setPitchLoading] = useState(false);
  const [pitchError, setPitchError] = useState<string | null>(null);
  const [pitchResult, setPitchResult] = useState<{
    subjectLine: string;
    pitch: string;
    interviewTalkingPoints: string[];
  } | null>(null);

  const enriched = internships
    .map((job) => ({
      job,
      match: computeJobMatch(job, profile.skills),
    }))
    .filter(({ job }) => {
      if (workModeFilter !== "All" && job.workMode !== workModeFilter)
        return false;
      if (statusFilter !== "All" && job.applyStatus !== statusFilter)
        return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          job.roleTitle.toLowerCase().includes(q) ||
          job.company.toLowerCase().includes(q) ||
          job.requiredSkills.some((s) => s.toLowerCase().includes(q))
        );
      }
      return true;
    })
    .sort((a, b) => b.match.score - a.match.score);

  const handleTailorApplication = async (job: InternshipJob) => {
    setSelectedJob(job);
    setPitchLoading(true);
    setPitchError(null);
    setPitchResult(null);

    try {
      const res = await generateCoverLetterAi({
        studentName: profile.name,
        university: profile.university,
        major: profile.major,
        targetRole: profile.targetRole,
        company: job.company,
        roleTitle: job.roleTitle,
        skills: profile.skills.map((s) => s.name),
        projects: projects
          .filter((p) => p.status !== "Recommended")
          .map((p) => p.title),
      });
      setPitchResult(res);
    } catch (err) {
      setPitchError(
        err instanceof Error
          ? err.message
          : "Could not generate application pitch."
      );
    } finally {
      setPitchLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-violet-700">
          Module 07 · Live Skill-Matched Roles &amp; Application Tracker
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1530]">
          Internships &amp; Jobs
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">
          Match percentages update automatically based on your Skill Inventory.
          Track applications and generate tailored recruiter pitches.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
            {["All", "Remote", "Hybrid", "On-site"].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setWorkModeFilter(mode)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  workModeFilter === mode
                    ? "bg-white text-[#0B1530] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
            {["All", "Saved", "Applied", "Interviewing"].map((st) => (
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
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search role, company, or skill..."
            className="w-full sm:w-64 rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-sm focus:border-violet-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Jobs List + AI Pitch Drawer/Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className={`${
            selectedJob ? "lg:col-span-7" : "lg:col-span-12"
          } space-y-4`}
        >
          {enriched.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No internships match your filters. Try resetting work mode or
              application status.
            </div>
          ) : (
            enriched.map(({ job, match }) => (
              <article
                key={job.id}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs text-slate-500">
                      {job.company} · {job.location} ({job.workMode}) ·{" "}
                      {job.compensation} · {job.postedAgo}
                    </p>
                    <h2 className="mt-1 font-display text-lg font-bold text-[#0B1530]">
                      {job.roleTitle}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-sm font-semibold text-violet-700 tabular-nums whitespace-nowrap">
                      {match.score}% match
                    </span>
                    <select
                      value={job.applyStatus}
                      onChange={(e) =>
                        onUpdateApplyStatus(
                          job.id,
                          e.target.value as InternshipJob["applyStatus"]
                        )
                      }
                      aria-label={`Application status for ${job.roleTitle}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-[#0B1530]"
                    >
                      <option value="None">Not Applied</option>
                      <option value="Saved">Saved</option>
                      <option value="Applied">Applied</option>
                      <option value="Interviewing">Interviewing</option>
                    </select>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {job.description}
                </p>

                <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-xs space-y-1">
                    <p className="text-slate-600">
                      <span className="font-medium text-emerald-700">
                        Matched:
                      </span>{" "}
                      {match.matched.join(", ") || "None yet"}
                    </p>
                    {match.missing.length > 0 && (
                      <p className="text-slate-500">
                        <span className="font-medium text-amber-700">
                          Gap to build:
                        </span>{" "}
                        {match.missing.join(", ")}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTailorApplication(job)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1530] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#13224A] whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                    AI Tailor Application
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        {/* AI Tailored Application Panel */}
        {selectedJob && (
          <aside className="lg:col-span-5">
            <div className="sticky top-20 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-medium text-violet-700">
                    AI Application Pitch
                  </p>
                  <h2 className="mt-0.5 font-display text-base font-bold text-[#0B1530]">
                    {selectedJob.roleTitle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedJob.company}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  aria-label="Close application panel"
                  className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {pitchLoading && (
                <div className="py-8 text-center text-sm text-slate-500">
                  Drafting tailored pitch and interview talking points...
                </div>
              )}

              {pitchError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {pitchError}
                </div>
              )}

              {pitchResult && (
                <div className="space-y-4 text-sm">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Subject Line
                    </p>
                    <p className="mt-1 font-medium text-[#0B1530]">
                      {pitchResult.subjectLine}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Cover Note / Recruiter Message
                    </p>
                    <p className="mt-1 rounded-lg bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 whitespace-pre-line">
                      {pitchResult.pitch}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Interview Talking Points
                    </p>
                    <ul className="mt-1.5 list-disc pl-4 text-xs leading-relaxed text-slate-700 space-y-1">
                      {pitchResult.interviewTalkingPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateApplyStatus(selectedJob.id, "Applied")
                    }
                    className="w-full rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-700"
                  >
                    Mark as Applied
                  </button>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
