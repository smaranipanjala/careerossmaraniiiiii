import React from "react";
import {
  Bot,
  Briefcase,
  Compass,
  FileBadge2,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Map,
  Trophy,
  X,
} from "lucide-react";
import { ModuleId, ReadinessBreakdown, StudentProfile } from "../types/career";
import { STUDENT_AVATAR_URL } from "../data/initialCareerData";

interface SidebarProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  profile: StudentProfile;
  readiness: ReadinessBreakdown;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: ModuleId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "Core" | "Growth" | "Career";
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard, group: "Core" },
  { id: "discover", label: "Discover", icon: Compass, group: "Core" },
  { id: "roadmap", label: "Career Roadmap", icon: Map, group: "Core" },
  { id: "learn", label: "Learn & Upskill", icon: GraduationCap, group: "Growth" },
  { id: "projects", label: "Build Projects", icon: FolderGit2, group: "Growth" },
  { id: "opportunities", label: "Opportunities", icon: Trophy, group: "Growth" },
  { id: "identity", label: "Professional Identity", icon: FileBadge2, group: "Career" },
  { id: "internships", label: "Internships & Jobs", icon: Briefcase, group: "Career" },
  { id: "agent", label: "AI Career Agent", icon: Bot, group: "Career" },
];

export function Sidebar({
  activeModule,
  onSelectModule,
  profile,
  readiness,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const groups: Array<"Core" | "Growth" | "Career"> = ["Core", "Growth", "Career"];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1530] text-slate-100">
      {/* Brand Zone */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-6">
        <button
          type="button"
          onClick={() => {
            onSelectModule("dashboard");
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-sm font-bold text-white">
            C
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
            CareerOS
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Modules */}
      <nav aria-label="CareerOS Modules" className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
        {groups.map((group) => (
          <div key={group}>
            <p className="px-3 pb-2 text-xs font-medium tracking-wide text-slate-400">
              {group}
            </p>
            <ul className="space-y-1">
              {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectModule(item.id);
                        onCloseMobile();
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                        isActive
                          ? "bg-violet-600 text-white"
                          : "text-slate-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Readiness Summary & Student Footer */}
      <div className="border-t border-white/10 p-4 space-y-4">
        <div className="rounded-xl bg-[#13224A] p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Career Readiness</span>
            <span className="font-mono font-semibold text-violet-300 tabular-nums">
              {readiness.overall}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-violet-500 transition-all duration-300"
              style={{ width: `${readiness.overall}%` }}
            />
          </div>
          <p className="mt-2 truncate text-xs text-slate-400">
            Target: {profile.targetRole}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onSelectModule("identity");
            onCloseMobile();
          }}
          className="flex w-full items-center gap-3 rounded-lg p-1.5 text-left transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <img
            src={STUDENT_AVATAR_URL}
            alt={profile.name}
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 rounded-lg object-cover bg-navy-800"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {profile.name}
            </p>
            <p className="truncate text-xs text-slate-400">
              {profile.major} · &apos;{profile.gradYear.slice(-2)}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Rail */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[260px]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
