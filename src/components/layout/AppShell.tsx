import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Compass,
  FolderGit2,
  Home,
  Map,
  X,
} from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import type { NavigationModuleId } from '../../types/domain';
import { AssistantDrawer } from '../assistant/AssistantDrawer';
import { AmbientCanvas } from '../ui/AmbientCanvas';
import { Footer } from './Footer';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';

const MOBILE_BOTTOM_TABS: Array<{
  id: NavigationModuleId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Home', icon: Home },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'build', label: 'Build', icon: FolderGit2 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    statusBanner,
    clearStatusBanner,
    errorMessage,
    activeModule,
    setActiveModule,
    isOnboardingOpen,
  } = useCareerOS();

  return (
    <div className="relative min-h-screen flex bg-gradient-to-br from-[#DFECFF] via-[#EDE9FF] to-[#E1EAFF] text-[#0B132B] dark:bg-none dark:bg-[#050816] dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-indigo-600 focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white dark:focus:bg-cyan-400 dark:focus:text-[#050816]"
      >
        Skip to main content
      </a>
      <AmbientCanvas />
      <div className="relative z-10 flex w-full min-h-screen">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <TopNav onOpenMobileMenu={() => setMobileMenuOpen(true)} />

          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 focus:outline-none"
          >
            {errorMessage ? (
              <div
                role="alert"
                className="mb-6 flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 dark:bg-rose-950/50 dark:border-rose-900/70 dark:text-rose-200 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              </div>
            ) : null}

            {statusBanner ? (
              <div
                role="status"
                className="mb-6 flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-indigo-50/95 border border-indigo-200/90 text-indigo-950 dark:bg-indigo-950/60 dark:border-indigo-400/30 dark:text-cyan-100 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-indigo-600 dark:text-cyan-300" />
                  <span>{statusBanner}</span>
                </div>
                <button
                  type="button"
                  onClick={clearStatusBanner}
                  aria-label="Dismiss message"
                  className="p-1 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900/60 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : null}

            {children}
          </main>

          <Footer showNavigation />
        </div>
      </div>

      {/* Dedicated Mobile Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#EEF2FF]/92 dark:bg-[#080E24]/95 backdrop-blur-md border-t border-indigo-200/85 dark:border-indigo-400/20 px-1 grid grid-cols-5"
      >
        {MOBILE_BOTTOM_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = !isOnboardingOpen && activeModule === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveModule(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer min-h-[44px] ${
                isActive
                  ? 'text-indigo-600 dark:text-cyan-300'
                  : 'text-slate-500 dark:text-slate-400 hover:text-[#0B132B] dark:hover:text-white'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <AssistantDrawer />
    </div>
  );
}
