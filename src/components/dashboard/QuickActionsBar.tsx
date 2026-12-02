import React from 'react';
import {
  ArrowUpRight,
  Compass,
  FolderGit2,
  GraduationCap,
  Map,
} from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import type { NavigationModuleId } from '../../types/domain';

interface QuickActionItem {
  id: string;
  label: string;
  description: string;
  moduleId: NavigationModuleId;
  icon: React.ComponentType<{ className?: string }>;
}

const QUICK_ACTIONS: readonly QuickActionItem[] = [
  {
    id: 'qa_discover',
    label: 'Discover career paths',
    description: 'Explore high-fit tracks & domains',
    moduleId: 'discover',
    icon: Compass,
  },
  {
    id: 'qa_roadmap',
    label: 'Build my roadmap',
    description: 'Preview milestone scheduling',
    moduleId: 'roadmap',
    icon: Map,
  },
  {
    id: 'qa_skills',
    label: 'Explore skills',
    description: 'Map courses to Career Twin gaps',
    moduleId: 'learn',
    icon: GraduationCap,
  },
  {
    id: 'qa_project',
    label: 'Generate a project idea',
    description: 'Scope portfolio proof-of-work',
    moduleId: 'build',
    icon: FolderGit2,
  },
];

export function QuickActionsBar() {
  const { setActiveModule } = useCareerOS();

  return (
    <section aria-labelledby="quick-actions-heading">
      <div className="flex items-baseline justify-between mb-3">
        <h2
          id="quick-actions-heading"
          className="text-sm font-semibold text-[#0B132B] dark:text-slate-100 font-display"
        >
          Quick Actions
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Jump to CareerOS modules
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              type="button"
              onClick={() => setActiveModule(action.moduleId)}
              className="group text-left p-4 rounded-xl bg-white border border-slate-200/90 hover:border-blue-300 hover:bg-blue-50/30 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:bg-[#111827] dark:border-slate-800 dark:hover:border-blue-700/70 dark:hover:bg-blue-950/20 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div className="flex items-center justify-between gap-2">
                <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 dark:text-slate-600 dark:group-hover:text-blue-400 transition-colors shrink-0" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#0B132B] dark:text-slate-100 whitespace-nowrap truncate">
                {action.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                {action.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
