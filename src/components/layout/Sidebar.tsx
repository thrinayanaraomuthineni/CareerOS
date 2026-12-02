import React from 'react';
import {
  Bookmark,
  BookOpen,
  Compass,
  FolderGit2,
  Home,
  Map,
  Rocket,
  Settings,
  X,
} from 'lucide-react';
import { NAVIGATION_MODULES } from '../../config/navigation';
import { useCareerOS } from '../../context/CareerOSContext';
import type { NavigationModuleId } from '../../types/domain';
import { CareerOSLogo, UserAvatar } from '../ui/Primitives';

const MODULE_ICONS: Record<
  NavigationModuleId,
  React.ComponentType<{ className?: string }>
> = {
  overview: Home,
  discover: Compass,
  roadmap: Map,
  learn: BookOpen,
  build: FolderGit2,
  launchpad: Rocket,
  saved: Bookmark,
  settings: Settings,
};

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const {
    activeModule,
    setActiveModule,
    isOnboardingOpen,
    openOnboarding,
    workspace,
    authUser,
  } = useCareerOS();

  const { studentProfile } = workspace;
  const savedCount =
    (workspace.discoveryState?.savedCareerIds?.length ?? 0) +
    (workspace.jobApplications?.length ?? 0);

  const homeItems = NAVIGATION_MODULES.filter((m) => m.section === 'home');
  const coreItems = NAVIGATION_MODULES.filter((m) => m.section === 'core');
  const addonItems = NAVIGATION_MODULES.filter((m) => m.section === 'addon');
  const systemItems = NAVIGATION_MODULES.filter((m) => m.section === 'system');

  const handleNavClick = (id: NavigationModuleId) => {
    setActiveModule(id);
    onCloseMobile();
  };

  const renderNavButton = (item: (typeof NAVIGATION_MODULES)[number]) => {
    const Icon = MODULE_ICONS[item.id];
    const isActive = !isOnboardingOpen && activeModule === item.id;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavClick(item.id)}
        aria-current={isActive ? 'page' : undefined}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 min-h-[42px] ${
          isActive
            ? 'bg-gradient-to-r from-[#2563EB]/14 via-[#4F46E5]/14 to-[#7C3AED]/16 text-indigo-800 dark:text-cyan-200 border border-indigo-300/75 dark:border-indigo-400/30 shadow-[0_4px_14px_-6px_rgba(79,70,229,0.28)]'
            : 'text-slate-700 hover:text-[#0B132B] hover:bg-white/65 dark:text-slate-300/80 dark:hover:text-white dark:hover:bg-indigo-500/12 border border-transparent'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon
            className={`w-[18px] h-[18px] shrink-0 ${
              isActive
                ? 'text-indigo-600 dark:text-cyan-300'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          />
          <span className="truncate whitespace-nowrap">{item.label}</span>
        </span>
        {item.id === 'saved' && savedCount > 0 ? (
          <span className="px-1.5 py-0.5 rounded-md text-[11px] font-mono tabular-nums font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-500/25 dark:text-cyan-200 shrink-0">
            {savedCount}
          </span>
        ) : null}
      </button>
    );
  };

  const displayName =
    studentProfile.name?.trim() || authUser?.name || 'Student Account';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#EAF1FF]/94 via-[#EFEAFF]/92 to-[#E5EEFF]/94 dark:bg-none dark:bg-[#080E24]/94 backdrop-blur-md border-r border-indigo-200/85 dark:border-indigo-400/18">
      {/* Brand header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-indigo-200/70 dark:border-indigo-400/15 shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl cursor-pointer"
        >
          <CareerOSLogo size="sm" showTagline />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-indigo-50 dark:text-slate-400 dark:hover:bg-indigo-500/15 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Primary navigation"
        className="flex-1 overflow-y-auto px-3 py-5 space-y-5"
      >
        <div className="space-y-1">{homeItems.map(renderNavButton)}</div>

        <div className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-indigo-300/60">
            Your Career Journey
          </p>
          {coreItems.map(renderNavButton)}
        </div>

        <div className="space-y-1 pt-2 border-t border-indigo-100/80 dark:border-indigo-400/15">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-indigo-300/60">
            Launch & Shortlist
          </p>
          {addonItems.map(renderNavButton)}
        </div>

        <div className="space-y-1 pt-2 border-t border-indigo-100/80 dark:border-indigo-400/15">
          {systemItems.map(renderNavButton)}
        </div>
      </nav>

      {/* Student Profile Footer */}
      <div className="p-3.5 border-t border-indigo-200/70 dark:border-indigo-400/15 shrink-0">
        <button
          type="button"
          onClick={() => {
            openOnboarding();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-xl bg-white/75 hover:bg-white/95 dark:bg-[#101A3B]/80 dark:hover:bg-[#162350] border border-indigo-200/80 dark:border-indigo-400/20 shadow-[0_4px_14px_-8px_rgba(79,70,229,0.2)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <UserAvatar
            name={displayName}
            avatarUrl={studentProfile.avatarUrl}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#0B132B] dark:text-slate-100 truncate">
              {displayName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-indigo-200/70 mt-0.5 truncate">
              {studentProfile.onboardingCompleted
                ? `${studentProfile.degree || 'Student'} · Edit profile`
                : 'Complete My Profile'}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[256px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {mobileOpen ? (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#050816]/55"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-[276px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      ) : null}
    </>
  );
}
