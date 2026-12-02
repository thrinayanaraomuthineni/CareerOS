import type { NavigationModuleId } from '../types/domain';

export interface ModuleConfig {
  id: NavigationModuleId;
  label: string;
  shortLabel: string;
  section: 'core' | 'modules' | 'system';
  implementedInPhase1: boolean;
  plannedPhase: string;
  tagline: string;
  description: string;
  connectedEntities: string[];
  plannedCapabilities: string[];
}

export const NAVIGATION_MODULES: readonly ModuleConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Overview',
    section: 'core',
    implementedInPhase1: true,
    plannedPhase: 'Phase 1 · Live',
    tagline: 'Your unified career command center',
    description:
      'Live Career Readiness Index, Career Twin skill benchmarks, roadmap preview, and next best move.',
    connectedEntities: ['StudentProfile', 'CareerGoals', 'Skills', 'CareerRecommendations'],
    plannedCapabilities: [],
  },
  {
    id: 'discover',
    label: 'Discover',
    shortLabel: 'Discover',
    section: 'modules',
    implementedInPhase1: false,
    plannedPhase: 'Phase 2 · Planned',
    tagline: 'Explore high-fit roles calibrated to your degree and interests',
    description:
      'Compare engineering, AI, product, and analytical career tracks with transparent salary bands, day-to-day responsibilities, and skill overlap against your saved student profile.',
    connectedEntities: ['StudentProfile', 'CareerGoals', 'Skills'],
    plannedCapabilities: [
      'Role-to-profile compatibility matrix powered by your saved skills and interests',
      'Side-by-side domain comparisons with hiring demand and entry barriers',
      'One-click selection to set your primary Career Goal and update Career Twin',
    ],
  },
  {
    id: 'roadmap',
    label: 'Roadmap',
    shortLabel: 'Roadmap',
    section: 'modules',
    implementedInPhase1: false,
    plannedPhase: 'Phase 2 · Planned',
    tagline: 'Week-by-week career execution milestones tailored to your schedule',
    description:
      'Transform your weekly study hours, preferred learning style, and target career domain into an interactive milestone plan with measurable checkpoints.',
    connectedEntities: ['CareerRoadmap', 'CareerGoals', 'Skills', 'LearningProgress'],
    plannedCapabilities: [
      'Personalized milestone generation anchored to your available study hours per week',
      'Interactive dependency graph linking skills, projects, and application windows',
      'Dynamic re-pacing when your academic workload changes across semesters',
    ],
  },
  {
    id: 'learn',
    label: 'Learn & Upskill',
    shortLabel: 'Learn & Upskill',
    section: 'modules',
    implementedInPhase1: false,
    plannedPhase: 'Phase 3 · Planned',
    tagline: 'Structured skill sprints that directly close your Career Twin gaps',
    description:
      'Track curated technical courses, practice modules, and skill verification checkpoints that automatically update your Skill Intelligence proficiency scores.',
    connectedEntities: ['Skills', 'LearningProgress', 'CareerRoadmap'],
    plannedCapabilities: [
      'Curated study tracks matched to your preferred learning style',
      'Verified proficiency check-ins synced directly to your dashboard Skill Intelligence',
      'Weekly study hour logging and consistency analytics',
    ],
  },
  {
    id: 'build',
    label: 'Build & Showcase',
    shortLabel: 'Build & Showcase',
    section: 'modules',
    implementedInPhase1: false,
    plannedPhase: 'Phase 3 · Planned',
    tagline: 'Turn skill mastery into verifiable engineering and product proof-of-work',
    description:
      'Scope portfolio-grade projects matched to your target domain, track implementation milestones, and publish structured case studies.',
    connectedEntities: ['Projects', 'Skills', 'ProfessionalProfile'],
    plannedCapabilities: [
      'Role-aligned project briefs calibrated to close specific Career Twin gaps',
      'Architecture checklists, repository links, and milestone progress tracking',
      'Automatic inclusion of shipped projects into your Professional Identity showcase',
    ],
  },
  {
    id: 'opportunities',
    label: 'Opportunities',
    shortLabel: 'Opportunities',
    section: 'modules',
    implementedInPhase1: false,
    plannedPhase: 'Phase 4 · Planned',
    tagline: 'Curated hackathons, fellowships, research programs, and competitions',
    description:
      'Discover high-signal student accelerators, open-source programs, and research fellowships aligned to your academic year and location.',
    connectedEntities: ['Opportunities', 'StudentProfile', 'CareerGoals'],
    plannedCapabilities: [
      'Deadline radar filtered by academic year, location, and target career domain',
      'One-click bookmarking that surfaces upcoming deadlines on your Overview dashboard',
      'Eligibility and readiness matching based on your active skills and projects',
    ],
  },
  {
    id: 'identity',
    label: 'Professional Identity',
    shortLabel: 'Identity',
    section: 'modules',
    implementedInPhase1: false,
    plannedPhase: 'Phase 4 · Planned',
    tagline: 'Engineer a cohesive resume, portfolio narrative, and technical profile',
    description:
      'Synthesize your degree, verified skills, and shipped projects into ATS-ready resumes and clean recruiter-facing narratives.',
    connectedEntities: ['ProfessionalProfile', 'StudentProfile', 'Projects', 'Skills'],
    plannedCapabilities: [
      'Role-specific resume tailoring tied to your active Career Goals',
      'Impact bullet refinement grounded in your actual completed projects',
      'GitHub, LinkedIn, and portfolio consistency readiness audit',
    ],
  },
  {
    id: 'jobs',
    label: 'Internships & Jobs',
    shortLabel: 'Internships & Jobs',
    section: 'modules',
    implementedInPhase1: false,
    plannedPhase: 'Phase 5 · Planned',
    tagline: 'Structured recruiting pipeline from target list to signed offer',
    description:
      'Manage internship and entry-level applications, interview loops, role fit scores, and follow-up cadence in one workspace.',
    connectedEntities: ['JobApplications', 'Opportunities', 'ProfessionalProfile'],
    plannedCapabilities: [
      'Pipeline tracker across Saved, Applied, Interview, and Offer stages',
      'Role-specific readiness check comparing job requirements against your Career Twin',
      'Interview preparation plans linked to company-specific competencies',
    ],
  },
  {
    id: 'agent',
    label: 'AI Career Agent',
    shortLabel: 'AI Agent',
    section: 'modules',
    implementedInPhase1: false,
    plannedPhase: 'Phase 5 · Planned',
    tagline: 'Context-aware career strategist powered by server-side Gemini models',
    description:
      'A deeply grounded advisor connected to your real profile, skills, roadmap progress, and applications—ready to guide tradeoffs, mock interviews, and weekly prioritization.',
    connectedEntities: [
      'StudentProfile',
      'CareerGoals',
      'Skills',
      'CareerRoadmap',
      'CareerRecommendations',
    ],
    plannedCapabilities: [
      'Grounded strategic guidance using your live workspace entities (no generic advice)',
      'Server-side Gemini integration via secure /api/ai/* routes',
      'Actionable Next Best Move updates written directly into your Overview dashboard',
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    shortLabel: 'Settings',
    section: 'system',
    implementedInPhase1: true,
    plannedPhase: 'Phase 1 · Live',
    tagline: 'Profile preferences, appearance, and integration readiness',
    description:
      'Manage your student profile, light/dark workspace theme, local data persistence, and Firebase / Gemini configuration status.',
    connectedEntities: ['StudentProfile', 'WorkspaceState'],
    plannedCapabilities: [],
  },
];

export function getModuleConfig(id: NavigationModuleId): ModuleConfig {
  return (
    NAVIGATION_MODULES.find((m) => m.id === id) ?? NAVIGATION_MODULES[0]
  );
}
