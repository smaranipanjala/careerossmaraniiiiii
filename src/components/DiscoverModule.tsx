import React, { useState } from "react";
import { CheckCircle2, Compass, Plus, Sparkles, Trash2 } from "lucide-react";
import { CareerTrack, StudentProfile, StudentSkill } from "../types/career";
import { discoverCareersAi } from "../services/aiClient";

interface DiscoverModuleProps {
  profile: StudentProfile;
  careers: CareerTrack[];
  onUpdateProfile: (updater: (prev: StudentProfile) => StudentProfile) => void;
  onSetCareers: (careers: CareerTrack[]) => void;
  onSelectTargetRole: (roleTitle: string) => void;
}

const INTEREST_OPTIONS = [
  "Web Applications",
  "Applied AI & LLMs",
  "Data Science",
  "Mobile Development",
  "Cloud & DevOps",
  "Cybersecurity",
  "Developer Productivity",
  "Product Design",
  "Open Source",
];

export function DiscoverModule({
  profile,
  careers,
  onUpdateProfile,
  onSetCareers,
  onSelectTargetRole,
}: DiscoverModuleProps) {
  const [workStyle, setWorkStyle] = useState("Hands-on building & collaborative teams");
  const [careerGoal, setCareerGoal] = useState(
    "Land a high-impact summer internship and transition into a full-time engineering role"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New Skill Form
  const [skillName, setSkillName] = useState("");
  const [skillCategory, setSkillCategory] =
    useState<StudentSkill["category"]>("Language");
  const [skillLevel, setSkillLevel] = useState(3);

  const toggleInterest = (interest: string) => {
    onUpdateProfile((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((i) => i !== interest)
          : [...prev.interests, interest],
      };
    });
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = skillName.trim();
    if (!trimmed) return;
    onUpdateProfile((prev) => {
      if (
        prev.skills.some(
          (s) => s.name.toLowerCase() === trimmed.toLowerCase()
        )
      ) {
        return prev;
      }
      return {
        ...prev,
        skills: [
          ...prev.skills,
          {
            id: `sk-${Date.now()}`,
            name: trimmed,
            level: skillLevel,
            category: skillCategory,
          },
        ],
      };
    });
    setSkillName("");
  };

  const handleSkillLevelChange = (id: string, level: number) => {
    onUpdateProfile((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === id ? { ...s, level } : s)),
    }));
  };

  const handleRemoveSkill = (id: string) => {
    onUpdateProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id),
    }));
  };

  const handleDiscoverAi = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await discoverCareersAi({
        major: profile.major,
        interests: profile.interests,
        skills: profile.skills,
        workStyle,
        goal: careerGoal,
      });
      if (res.careers?.length) {
        const mapped: CareerTrack[] = res.careers.map((c, idx) => ({
          id: `ai-car-${Date.now()}-${idx}`,
          ...c,
          isAiGenerated: true,
        }));
        onSetCareers(mapped);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Discovery request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-violet-700">
            Module 01 · Career Discovery &amp; Skill Profile
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1530]">
            Discover Suitable Careers
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Calibrate your academic background, interests, and skill proficiency
            to uncover matching career paths.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDiscoverAi}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          {loading ? "Generating Matches..." : "Run AI Career Discovery"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Profile Calibration + Skill Inventory */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Background & Interests */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <h2 className="font-display text-base font-semibold text-[#0B1530]">
            Student Calibration
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Major / Track
              </label>
              <input
                type="text"
                value={profile.major}
                onChange={(e) =>
                  onUpdateProfile((prev) => ({ ...prev, major: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Weekly Study Hours
              </label>
              <input
                type="number"
                min={2}
                max={45}
                value={profile.weeklyHours}
                onChange={(e) =>
                  onUpdateProfile((prev) => ({
                    ...prev,
                    weeklyHours: Math.max(2, Number(e.target.value)),
                  }))
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Preferred Work Style
            </label>
            <input
              type="text"
              value={workStyle}
              onChange={(e) => setWorkStyle(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Near-Term Career Goal
            </label>
            <input
              type="text"
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600 mb-2">
              Select Focus Interests
            </p>
            <div className="flex flex-wrap gap-1.5">
              {INTEREST_OPTIONS.map((item) => {
                const active = profile.interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? "bg-[#0B1530] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Skill Inventory */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#0B1530]">
                  Current Skill Inventory
                </h2>
                <p className="text-xs text-slate-500">
                  Adjust proficiency (1 = Novice, 5 = Production-ready). Live
                  changes update your Career Readiness Score.
                </p>
              </div>
              <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                {profile.skills.length} skills
              </span>
            </div>

            <div className="mt-4 divide-y divide-slate-100 max-h-[300px] overflow-y-auto pr-1">
              {profile.skills.map((skill) => (
                <div
                  key={skill.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-[140px]">
                    <p className="text-sm font-medium text-slate-900">
                      {skill.name}
                    </p>
                    <p className="text-xs text-slate-500">{skill.category}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1" role="group" aria-label={`Level for ${skill.name}`}>
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => handleSkillLevelChange(skill.id, lvl)}
                          className={`h-7 w-7 rounded-md font-mono text-xs font-medium tabular-nums transition-colors ${
                            skill.level >= lvl
                              ? "bg-violet-600 text-white"
                              : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill.id)}
                      aria-label={`Remove ${skill.name}`}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddSkill}
            className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row"
          >
            <input
              type="text"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              placeholder="Add skill (e.g., GraphQL, PyTorch, Figma)..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
            />
            <select
              value={skillCategory}
              onChange={(e) =>
                setSkillCategory(e.target.value as StudentSkill["category"])
              }
              aria-label="Skill category"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
            >
              <option value="Language">Language</option>
              <option value="Framework">Framework</option>
              <option value="Data & AI">Data &amp; AI</option>
              <option value="Tools">Tools</option>
              <option value="Core CS">Core CS</option>
            </select>
            <select
              value={skillLevel}
              onChange={(e) => setSkillLevel(Number(e.target.value))}
              aria-label="Skill proficiency"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs text-slate-700"
            >
              <option value={1}>Lv 1</option>
              <option value={2}>Lv 2</option>
              <option value={3}>Lv 3</option>
              <option value={4}>Lv 4</option>
              <option value={5}>Lv 5</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B1530] px-4 py-2 text-xs font-medium text-white hover:bg-[#13224A] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Skill
            </button>
          </form>
        </div>
      </div>

      {/* Career Track Matches */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#0B1530]">
            Recommended Career Tracks
          </h2>
          <span className="text-xs text-slate-500">
            Active target:{" "}
            <strong className="text-[#0B1530]">{profile.targetRole}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {careers.map((track) => {
            const isTarget =
              profile.targetRole.toLowerCase() === track.title.toLowerCase();
            return (
              <article
                key={track.id}
                className={`rounded-xl border bg-white p-6 flex flex-col justify-between transition-colors ${
                  isTarget ? "border-violet-500" : "border-slate-200"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        {track.domain} · {track.entrySalaryRange}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#0B1530]">
                        {track.title}
                      </h3>
                    </div>
                    <span className="font-mono text-sm font-semibold text-violet-700 tabular-nums whitespace-nowrap">
                      {track.matchScore}% fit
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {track.summary}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
                    <span className="font-semibold text-slate-700">
                      Why it fits:
                    </span>{" "}
                    {track.whyItFits}
                  </p>

                  <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    Core skills: {track.coreSkills.join(" · ")}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-500 truncate">
                    {track.demandOutlook}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTargetRole(track.title)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isTarget
                        ? "bg-violet-50 text-violet-800 border border-violet-200"
                        : "bg-[#0B1530] text-white hover:bg-[#13224A]"
                    }`}
                  >
                    {isTarget ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-violet-700" />
                        Active Target
                      </>
                    ) : (
                      <>
                        <Compass className="h-3.5 w-3.5" />
                        Set Target Role
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
