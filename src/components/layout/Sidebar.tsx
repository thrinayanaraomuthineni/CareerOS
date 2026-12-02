import React from 'react';
import {
  Bot,
  Briefcase,
  Compass,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Map,
  Settings,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { NAVIGATION_MODULES } from '../../config/navigation';
import { useCareerOS } from '../../context/CareerOSContext';
import type { NavigationModuleId } from '../../types/domain';
import { CareerOSMark } from '../ui/Primitives';

const MODULE_ICONS: Record<NavigationModuleId, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  discover: Compass,
  roadmap: Map,
  learn: GraduationCap,
  build: FolderGit2,
  opportunities: Sparkles,
  identity: UserCheck,
  jobs: Briefcase,
  agent: Bot,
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
  } = useCareerOS();

  const { studentProfile } = workspace;

  const coreItems = NAVIGATION_MODULES.filter((m) => m.section === 'core');
  const moduleItems = NAVIGATION_MODULES.filter((m) => m.section === 'modules');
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
        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
          isActive
            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
            : 'text-slate-600 hover:text-[#0B132B] hover:bg-slate-100/80 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/70'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon
            className={`w-[18px] h-[18px] shrink-0 ${
              isActive
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          />
          <span className="truncate whitespace-nowrap">{item.label}</span>
        </span>
        {!item.implementedInPhase1 ? (
          <span className="text-[11px] font-normal text-slate-400 dark:text-slate-500 shrink-0">
            Soon
          </span>
        ) : null}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0D1322] border-r border-slate-200/90 dark:border-slate-800">
      {/* Brand header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg cursor-pointer"
        >
          <CareerOSMark className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <span className="block font-display text-[15px] font-bold tracking-tight text-[#0B132B] dark:text-white leading-tight whitespace-nowrap">
              CareerOS
            </span>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400 leading-tight whitespace-nowrap">
              Your Career, Engineered.
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav
        aria-label="Primary workspace navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-6"
      >
        <div className="space-y-1">{coreItems.map(renderNavButton)}</div>

        <div className="space-y-1">
          <p className="px-3 pb-1 text-xs font-medium text-slate-400 dark:text-slate-500">
            Career Modules
          </p>
          {moduleItems.map(renderNavButton)}
        </div>

        <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          {systemItems.map(renderNavButton)}
        </div>
      </nav>

      {/* Profile status footer */}
      <div className="p-3.5 border-t border-slate-100 dark:border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={() => {
            openOnboarding();
            onCloseMobile();
          }}
          className="w-full text-left px-3 py-2.5 rounded-lg bg-slate-50 hover:bg-slate-100/90 dark:bg-slate-800/50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <p className="text-xs font-semibold text-[#0B132B] dark:text-slate-100 truncate">
            {studentProfile.onboardingCompleted
              ? studentProfile.name
              : 'Complete Student Profile'}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {studentProfile.onboardingCompleted
              ? `${studentProfile.degree} · Edit profile`
              : 'Unlock live readiness metrics'}
          </p>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Workspace navigation">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-[276px] max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </div>
        </div>
      ) : null}
    </>
  );
}
