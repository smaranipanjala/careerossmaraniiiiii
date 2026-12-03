import React, { useState } from "react";
import { Bookmark, ExternalLink, Plus, Search } from "lucide-react";
import { OpportunityItem } from "../types/career";

interface OpportunitiesModuleProps {
  opportunities: OpportunityItem[];
  onToggleSave: (id: string) => void;
  onAddOpportunity: (item: Omit<OpportunityItem, "id" | "saved">) => void;
}

export function OpportunitiesModule({
  opportunities,
  onToggleSave,
  onAddOpportunity,
}: OpportunitiesModuleProps) {
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [onlySaved, setOnlySaved] = useState(false);
  const [query, setQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const [title, setTitle] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [type, setType] = useState<OpportunityItem["type"]>("Hackathon");
  const [deadline, setDeadline] = useState("");
  const [benefit, setBenefit] = useState("");
  const [url, setUrl] = useState("");

  const categories = [
    "All",
    "Hackathon",
    "Open Source",
    "Scholarship",
    "Fellowship",
    "Competition",
  ];

  const filtered = opportunities.filter((item) => {
    if (onlySaved && !item.saved) return false;
    if (typeFilter !== "All" && item.type !== typeFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.organizer.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddOpportunity({
      title: title.trim(),
      organizer: organizer.trim() || "Campus / Community",
      type,
      deadline: deadline.trim() || "Rolling",
      location: "Online / Campus",
      prizeOrBenefit: benefit.trim() || "Portfolio experience & networking",
      tags: [type],
      url: url.trim() || "https://mlh.io/",
    });
    setTitle("");
    setOrganizer("");
    setDeadline("");
    setBenefit("");
    setUrl("");
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-violet-700">
            Module 05 · Hackathons, Open Source &amp; Scholarships
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1530]">
            Opportunities
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Curated free student programs, open-source stipends, and technical
            competitions to accelerate real-world experience.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1530] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#13224A] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Opportunity
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <h2 className="font-display text-base font-semibold text-[#0B1530]">
            Track a Campus or External Opportunity
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Program or hackathon name..."
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
              required
            />
            <input
              type="text"
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              placeholder="Organizer"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
            <select
              value={type}
              onChange={(e) =>
                setType(e.target.value as OpportunityItem["type"])
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="Hackathon">Hackathon</option>
              <option value="Open Source">Open Source</option>
              <option value="Scholarship">Scholarship</option>
              <option value="Fellowship">Fellowship</option>
              <option value="Competition">Competition</option>
            </select>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="text"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="Deadline (e.g., March 2027)"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
            <input
              type="text"
              value={benefit}
              onChange={(e) => setBenefit(e.target.value)}
              placeholder="Stipend / Benefit"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Website URL"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-700"
            >
              Save Opportunity
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setTypeFilter(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                typeFilter === cat
                  ? "bg-white text-[#0B1530] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search programs..."
              className="w-full sm:w-56 rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setOnlySaved((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              onlySaved
                ? "border-violet-600 bg-violet-50 text-violet-800"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Saved ({opportunities.filter((o) => o.saved).length})
          </button>
        </div>
      </div>

      {/* Opportunities Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No opportunities match your filter criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    {item.type} · {item.organizer}
                  </p>
                  <button
                    type="button"
                    onClick={() => onToggleSave(item.id)}
                    aria-label={
                      item.saved ? `Unsave ${item.title}` : `Save ${item.title}`
                    }
                    className={`rounded-md p-1.5 transition-colors ${
                      item.saved
                        ? "text-violet-700 bg-violet-50"
                        : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    }`}
                  >
                    <Bookmark
                      className={`h-4 w-4 ${item.saved ? "fill-violet-600" : ""}`}
                    />
                  </button>
                </div>

                <h2 className="mt-1.5 font-display text-lg font-bold text-[#0B1530]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {item.prizeOrBenefit}
                </p>
                <p className="mt-3 text-xs text-slate-500">
                  Deadline: <strong className="text-slate-700">{item.deadline}</strong> ·{" "}
                  {item.location}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                <span className="text-slate-500 truncate pr-2">
                  {item.tags.join(" · ")}
                </span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-violet-700 hover:text-violet-800 whitespace-nowrap shrink-0"
                >
                  Apply Info
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
