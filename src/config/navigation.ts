import type { NavigationModuleId } from '../types/domain';

export interface ModuleConfig {
  id: NavigationModuleId;
  label: string;
  shortLabel: string;
  section: 'home' | 'core' | 'addon' | 'system';
  tagline: string;
  description: string;
}

export const NAVIGATION_MODULES: readonly ModuleConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Home',
    section: 'home',
    tagline: 'Your career universe, progress, and next step',
    description: 'See your chosen career, Career Constellation preview, progress, and next step.',
  },
  {
    id: 'discover',
    label: 'Discover',
    shortLabel: 'Discover',
    section: 'core',
    tagline: 'Explore the Career Constellation and choose a goal',
    description: 'Navigate career realms, specialisations, and pick a path that excites you.',
  },
  {
    id: 'roadmap',
    label: 'Roadmap',
    shortLabel: 'Roadmap',
    section: 'core',
    tagline: 'Your step-by-step career plan',
    description: 'Follow clear stages, check off tasks, and keep saved progress across careers.',
  },
  {
    id: 'learn',
    label: 'Learn',
    shortLabel: 'Learn',
    section: 'core',
    tagline: 'Skills and beginner-friendly resources',
    description: 'See what you know, what to learn next, and track your learning progress.',
  },
  {
    id: 'build',
    label: 'Build',
    shortLabel: 'Build',
    section: 'core',
    tagline: 'Projects and portfolio showcase',
    description: 'Start beginner projects, track your work, and build a clear portfolio.',
  },
  {
    id: 'launchpad',
    label: 'Career Launchpad',
    shortLabel: 'Launchpad',
    section: 'addon',
    tagline: 'Opportunities, resume, interview practice & assistant',
    description:
      'Explore internships and jobs, craft your ATS resume, practise interviews, and ask the Career Assistant.',
  },
  {
    id: 'saved',
    label: 'Saved Items',
    shortLabel: 'Saved',
    section: 'addon',
    tagline: 'Your bookmarked careers and tracked opportunities',
    description: 'Review and manage every career and opportunity you have saved across CareerOS.',
  },
  {
    id: 'settings',
    label: 'Settings',
    shortLabel: 'Settings',
    section: 'system',
    tagline: 'Account, theme, sound effects, and data export',
    description: 'Manage your account, Aurora/Midnight Galaxy theme, sound effects, and saved data.',
  },
];

export function getModuleConfig(id: NavigationModuleId): ModuleConfig {
  return (
    NAVIGATION_MODULES.find((m) => m.id === id) ?? NAVIGATION_MODULES[0]
  );
}
