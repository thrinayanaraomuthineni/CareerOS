import React from 'react';
import { useCareerOS } from '../../context/CareerOSContext';
import type { NavigationModuleId } from '../../types/domain';
import { CareerOSLogo } from '../ui/Primitives';

interface FooterProps {
  showNavigation?: boolean;
}

const VERIFIED_TECH_STACK = [
  'React',
  'TypeScript',
  'Vite',
  'Tailwind CSS',
  'Node.js & Express',
  'Google Gemini API',
  'Motion',
  'jsPDF',
] as const;

const FOOTER_NAV_LINKS: Array<{ id: NavigationModuleId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'discover', label: 'Discover' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'learn', label: 'Learn' },
  { id: 'build', label: 'Build' },
  { id: 'launchpad', label: 'Career Launchpad' },
  { id: 'saved', label: 'Saved Items' },
  { id: 'settings', label: 'Settings' },
];

export function Footer({ showNavigation = true }: FooterProps) {
  const { setActiveModule } = useCareerOS();

  return (
    <footer className="mt-auto border-t border-indigo-200/85 dark:border-indigo-400/18 bg-gradient-to-r from-[#E6EEFF]/90 via-[#EFEAFF]/90 to-[#E5EEFF]/90 dark:bg-none dark:bg-[#070C1F]/90 backdrop-blur-md">
      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-9 pb-24 lg:pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand + Description */}
          <div className="md:col-span-5 space-y-3">
            <CareerOSLogo size="sm" showTagline />
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300/85 leading-relaxed max-w-md">
              An AI-powered career exploration platform helping students discover
              possibilities, build skills and navigate their career journeys.
            </p>
          </div>

          {/* Navigation Links */}
          {showNavigation ? (
            <div className="md:col-span-3 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-700/80 dark:text-indigo-200/70">
                Explore CareerOS
              </h3>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                {FOOTER_NAV_LINKS.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => setActiveModule(link.id)}
                      className="text-xs text-slate-700 hover:text-indigo-700 dark:text-slate-300 dark:hover:text-cyan-300 transition-colors cursor-pointer text-left"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Verified Technology Stack */}
          <div className={`${showNavigation ? 'md:col-span-4' : 'md:col-span-7'} space-y-2.5`}>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-700/80 dark:text-indigo-200/70">
              Built with
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {VERIFIED_TECH_STACK.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white/80 text-indigo-800 border border-indigo-200/85 shadow-[0_2px_8px_-4px_rgba(99,102,241,0.28)] dark:bg-[#111B3D]/90 dark:text-indigo-200 dark:border-indigo-400/20 dark:shadow-none"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-indigo-200/70 dark:border-indigo-500/15 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
          <p>© 2026 CareerOS — Your Future, Engineered.</p>
        </div>
      </div>
    </footer>
  );
}
