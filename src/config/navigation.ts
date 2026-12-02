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
    shortLabel: 'Overview',
    section: 'home',
    tagline: 'Your career goal, progress, and next step',
    description: 'See your chosen career, how far you have come, and what to do next.',
  },
  {
    id: 'discover',
    label: 'Discover',
    shortLabel: 'Discover',
    section: 'core',
    tagline: 'Explore careers and choose a goal',
    description: 'Browse careers, learn what each role does, and choose one as your goal.',
  },
  {
    id: 'roadmap',
    label: 'Roadmap',
    shortLabel: 'Roadmap',
    section: 'core',
    tagline: 'Your step-by-step career plan',
    description: 'Follow clear steps, check off tasks, and track progress toward your goal.',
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
    description: 'Start beginner projects, track your work, and build a simple portfolio.',
  },
  {
    id: 'launchpad',
    label: 'Career Launchpad',
    shortLabel: 'Launchpad',
    section: 'addon',
    tagline: 'Opportunities, resume, profile, and assistant',
    description:
      'Explore internships and jobs, prepare your resume and profile, and ask the Career Assistant.',
  },
  {
    id: 'settings',
    label: 'Settings',
    shortLabel: 'Settings',
    section: 'system',
    tagline: 'Profile, theme, and saved data',
    description: 'Update your profile, switch light or dark mode, and manage your saved data.',
  },
];

export function getModuleConfig(id: NavigationModuleId): ModuleConfig {
  return (
    NAVIGATION_MODULES.find((m) => m.id === id) ?? NAVIGATION_MODULES[0]
  );
}
