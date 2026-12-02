import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  Compass,
  FolderGit2,
  Map as MapIcon,
  Rocket,
  Sparkles,
  Target,
  UserPen,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCareerOS } from '../../context/CareerOSContext';
import { buildConstellationHubs } from '../../domain/constellationEngine';
import { getEducationStageProfile } from '../../domain/educationHelper';
import type { NavigationModuleId } from '../../types/domain';
import { FloatingCareerCosmos } from '../ui/FloatingCareerCosmos';
import { ActionButton, CareerOSMark, Panel, ProgressBar } from '../ui/Primitives';

export function DashboardView() {
  const {
    workspace,
    isLoading,
    dashboardSummary,
    setActiveModule,
    openDiscoverWithCategory,
    openOnboarding,
    dismissProfileReminder,
  } = useCareerOS();

  const { studentProfile } = workspace;
  const constellationHubs = useMemo(() => buildConstellationHubs(), []);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse" aria-label="Loading overview">
        <div className="h-64 rounded-3xl bg-indigo-200/40 dark:bg-indigo-950/50" />
        <div className="h-32 rounded-2xl bg-indigo-200/40 dark:bg-indigo-950/50" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="h-36 rounded-2xl bg-indigo-200/40 dark:bg-indigo-950/50" />
          <div className="h-36 rounded-2xl bg-indigo-200/40 dark:bg-indigo-950/50" />
          <div className="h-36 rounded-2xl bg-indigo-200/40 dark:bg-indigo-950/50" />
        </div>
      </div>
    );
  }

  const firstName = studentProfile.name.trim().split(/\s+/)[0];
  const eduProfile = getEducationStageProfile(studentProfile.academicYear);
  const savedCareersCount = workspace.discoveryState?.savedCareerIds?.length ?? 0;
  const savedOpportunitiesCount = workspace.jobApplications.filter(
    (a) => a.stage === 'saved'
  ).length;
  const totalSavedItems = savedCareersCount + savedOpportunitiesCount;

  const showProfileInvitation =
    !studentProfile.onboardingCompleted && !studentProfile.profileReminderDismissed;

  const handleNextAction = () => {
    if (dashboardSummary.nextAction.actionType === 'open-onboarding') {
      openOnboarding();
    } else if (dashboardSummary.nextAction.targetModule) {
      setActiveModule(dashboardSummary.nextAction.targetModule);
    }
  };

  const scrollToJourney = () => {
    const el = document.getElementById('my-career-journey');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setActiveModule('roadmap');
    }
  };

  const journeyNodes: Array<{
    id: NavigationModuleId;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    done: boolean;
    active: boolean;
  }> = [
    {
      id: 'discover',
      label: 'Discover',
      subtitle: dashboardSummary.careerTitle ? 'Goal chosen' : 'Explore realms',
      icon: Compass,
      done: Boolean(dashboardSummary.careerTitle),
      active: !dashboardSummary.careerTitle,
    },
    {
      id: 'roadmap',
      label: 'Roadmap',
      subtitle:
        dashboardSummary.roadmapTotalTasks > 0
          ? `${dashboardSummary.roadmapPercent}% complete`
          : '5 clear stages',
      icon: MapIcon,
      done: dashboardSummary.roadmapPercent >= 50,
      active:
        Boolean(dashboardSummary.careerTitle) &&
        dashboardSummary.roadmapPercent < 50,
    },
    {
      id: 'learn',
      label: 'Learn',
      subtitle: `${dashboardSummary.knownSkillsCount} skills tracked`,
      icon: BookOpen,
      done: dashboardSummary.learningActivitiesCompleted > 0,
      active:
        dashboardSummary.roadmapPercent >= 50 &&
        dashboardSummary.learningActivitiesCompleted === 0,
    },
    {
      id: 'build',
      label: 'Build',
      subtitle: `${
        dashboardSummary.activeProjectsCount + dashboardSummary.completedProjectsCount
      } projects`,
      icon: FolderGit2,
      done: dashboardSummary.completedProjectsCount > 0,
      active:
        dashboardSummary.learningActivitiesCompleted > 0 &&
        dashboardSummary.completedProjectsCount === 0,
    },
    {
      id: 'launchpad',
      label: 'Launchpad',
      subtitle: 'Resume & Interview',
      icon: Rocket,
      done: Boolean(workspace.resumeData?.fullName?.trim()),
      active: dashboardSummary.completedProjectsCount > 0,
    },
  ];

  // Mini constellation connecting pairs for the preview banner
  const previewHubById = new Map(constellationHubs.map((h) => [h.id, h]));
  const previewEdges: Array<{ x1: number; y1: number; x2: number; y2: number; key: string }> = [];
  const seenEdges = new Set<string>();
  for (const hub of constellationHubs) {
    for (const targetId of hub.connectedHubIds) {
      const target = previewHubById.get(targetId);
      if (!target) continue;
      const key = [hub.id, target.id].sort().join('--');
      if (seenEdges.has(key)) continue;
      seenEdges.add(key);
      previewEdges.push({ x1: hub.x, y1: hub.y, x2: target.x, y2: target.y, key });
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* 1. DRAMATIC GALAXY HERO */}
      <section
        aria-label="CareerOS universe hero"
        className="relative overflow-hidden rounded-3xl border border-indigo-300/60 dark:border-indigo-500/30 shadow-[0_18px_50px_rgba(30,27,75,0.16)] dark:shadow-[0_22px_64px_rgba(2,4,15,0.72)]"
        style={{
          background:
            'radial-gradient(ellipse 75% 75% at 15% 15%, rgba(99, 102, 241, 0.36), transparent 60%), radial-gradient(ellipse 65% 70% at 88% 82%, rgba(56, 189, 248, 0.26), transparent 55%), linear-gradient(135deg, #090E26 0%, #131B42 52%, #1E194D 100%)',
        }}
      >
        {/* Floating multi-realm career SVGs */}
        <FloatingCareerCosmos density="hero" />

        {/* Subtle decorative orbital arcs */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 360"
          className="pointer-events-none absolute -right-12 -top-10 w-[420px] h-[280px] opacity-25"
        >
          <ellipse
            cx="320"
            cy="180"
            rx="220"
            ry="110"
            fill="none"
            stroke="#A5B4FC"
            strokeWidth="1.2"
            strokeDasharray="4 6"
            transform="rotate(-14 320 180)"
          />
          <ellipse
            cx="320"
            cy="180"
            rx="150"
            ry="74"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="1"
            transform="rotate(10 320 180)"
          />
          <circle cx="482" cy="128" r="4" fill="#38BDF8" />
          <circle cx="192" cy="214" r="3.5" fill="#C4B5FD" />
        </svg>

        <div className="relative z-10 px-6 py-8 sm:px-9 sm:py-11 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-indigo-200">
              <CareerOSMark className="w-6 h-6" />
              <span className="tracking-wide">CareerOS</span>
              <span className="text-indigo-400">·</span>
              <span className="text-cyan-300">Your Future, Engineered.</span>
            </div>

            <div>
              {firstName ? (
                <p className="text-sm font-medium text-indigo-200/90 mb-1.5">
                  Welcome back, {firstName}
                  {studentProfile.onboardingCompleted
                    ? ` · ${eduProfile.shortLabel}`
                    : ''}
                </p>
              ) : null}
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white font-display leading-[1.12]">
                Your future is a universe of possibilities.
              </h1>
            </div>

            <p className="text-sm sm:text-base text-indigo-100/85 leading-relaxed max-w-xl">
              Discover what excites you, explore the paths ahead, build your skills and turn your ambitions into opportunities.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ActionButton
                variant="primary"
                onClick={() => setActiveModule('discover')}
                className="shadow-[0_0_24px_rgba(99,102,241,0.5)]"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Careers</span>
                <ArrowRight className="w-4 h-4" />
              </ActionButton>

              <button
                type="button"
                onClick={scrollToJourney}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/20 backdrop-blur-sm transition cursor-pointer"
              >
                <MapIcon className="w-4 h-4 text-cyan-300" />
                <span>View My Journey</span>
              </button>
            </div>
          </div>

          <div className="hidden lg:flex flex-col items-end gap-2 shrink-0 text-right">
            <span className="text-[11px] font-mono uppercase tracking-widest text-indigo-300/80">
              8 Career Realms
            </span>
            <p className="text-xs text-indigo-100/75 max-w-[200px] leading-relaxed">
              Science · Medicine · Technology · Engineering · Commerce · Design · Arts & Law · Media & Skills
            </p>
          </div>
        </div>
      </section>

      {/* 2. DISMISSIBLE PROFILE COMPLETION INVITATION */}
      {showProfileInvitation ? (
        <Panel className="p-4 sm:p-5 border-indigo-200/90 dark:border-indigo-500/35 bg-indigo-50/50 dark:bg-indigo-950/35">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#0D1229] dark:text-white font-display">
                  Personalize your universe whenever you’re ready
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-[#A5B1D4]">
                  Share your class or degree, favorite subjects, and interests so CareerOS can tailor suggestions and roadmaps to your level.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
              <ActionButton variant="primary" size="sm" onClick={openOnboarding}>
                <UserPen className="w-4 h-4" />
                <span>Complete Profile</span>
              </ActionButton>
              <button
                type="button"
                onClick={dismissProfileReminder}
                aria-label="Dismiss profile invitation"
                className="inline-flex items-center gap-1 h-9 px-2.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-[#A5B1D4] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Not now</span>
              </button>
            </div>
          </div>
        </Panel>
      ) : null}

      {/* 3. MY CAREER JOURNEY */}
      <Panel id="my-career-journey" className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-[#0D1229] dark:text-white font-display">
              My Career Journey
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#A5B1D4]">
              Move step by step — completely at your own pace
            </p>
          </div>
          <button
            type="button"
            onClick={openOnboarding}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-300 dark:hover:text-indigo-200 cursor-pointer"
          >
            <UserPen className="w-3.5 h-3.5" />
            <span>{studentProfile.onboardingCompleted ? 'Edit Profile' : 'Profile'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {journeyNodes.map((node, index) => {
            const Icon = node.icon;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setActiveModule(node.id)}
                className={`group flex flex-col sm:flex-row items-start sm:items-center gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  node.done
                    ? 'border-emerald-200/90 bg-emerald-50/60 text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200'
                    : node.active
                    ? 'border-indigo-300 bg-indigo-50/70 text-indigo-950 dark:border-indigo-500/50 dark:bg-indigo-950/40 dark:text-indigo-100'
                    : 'border-slate-200/80 bg-slate-50/60 text-slate-700 hover:border-indigo-300 dark:border-indigo-500/15 dark:bg-[#111936]/60 dark:text-[#A5B1D4] dark:hover:border-indigo-400/40'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-mono ${
                    node.done
                      ? 'bg-emerald-600 text-white'
                      : node.active
                      ? 'bg-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.45)]'
                      : 'bg-white dark:bg-[#0D132B] text-slate-500 dark:text-indigo-300 border border-slate-200 dark:border-indigo-500/25'
                  }`}
                >
                  {node.done ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-mono opacity-65 leading-none">
                    0{index + 1}
                  </span>
                  <span className="block text-xs font-semibold truncate mt-0.5">
                    {node.label}
                  </span>
                  <span className="block text-[11px] opacity-75 truncate">
                    {node.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </Panel>

      {/* 4. MY CAREER GOAL + 5. INTERACTIVE CAREER CONSTELLATION PREVIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* My Career Goal */}
        <Panel className="lg:col-span-5 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                  My Career Goal
                </p>
                <h2 className="text-xl font-bold tracking-tight text-[#0D1229] dark:text-white font-display">
                  {dashboardSummary.careerTitle || 'No career chosen yet'}
                </h2>
              </div>
            </div>

            {dashboardSummary.careerTitle ? (
              <p className="text-sm text-slate-600 dark:text-[#A5B1D4] leading-relaxed">
                <strong className="font-semibold text-[#0D1229] dark:text-white">
                  {dashboardSummary.careerDomain}
                </strong>{' '}
                · Your 5-stage roadmap is personalized to this path. You can explore or switch goals anytime — your completed roadmap work is automatically archived and preserved.
              </p>
            ) : (
              <p className="text-sm text-slate-600 dark:text-[#A5B1D4] leading-relaxed">
                Explore the Career Constellation to discover careers across 8 realms and pick one possibility to start building your roadmap.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {dashboardSummary.careerTitle ? (
              <ActionButton
                variant="primary"
                size="sm"
                onClick={() => setActiveModule('roadmap')}
              >
                <MapIcon className="w-4 h-4" />
                <span>Open My Roadmap</span>
              </ActionButton>
            ) : null}
            <ActionButton
              variant={dashboardSummary.careerTitle ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => setActiveModule('discover')}
            >
              <Compass className="w-4 h-4" />
              <span>
                {dashboardSummary.careerTitle ? 'Explore Constellation' : 'Explore Careers'}
              </span>
            </ActionButton>
          </div>
        </Panel>

        {/* Interactive Career Constellation Preview */}
        <div
          className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-indigo-200/80 dark:border-indigo-500/30 p-5 flex flex-col justify-between gap-3 shadow-sm"
          style={{
            background:
              'radial-gradient(ellipse 80% 70% at 75% 25%, rgba(99, 102, 241, 0.25), transparent 60%), linear-gradient(155deg, #090E24 0%, #121A3C 100%)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Career Constellation Preview
              </p>
              <h2 className="text-base font-bold text-white font-display mt-0.5">
                Click any realm hub to enter its orbit
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openDiscoverWithCategory(null)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-200 hover:text-white transition cursor-pointer shrink-0"
            >
              <span>Full Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <svg
            viewBox="0 0 1000 620"
            role="img"
            aria-label="Interactive Career Constellation preview with 8 clickable hubs"
            className="w-full h-[200px] sm:h-[220px]"
          >
            {previewEdges.map((edge) => (
              <line
                key={edge.key}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                stroke="#818CF8"
                strokeOpacity="0.28"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />
            ))}
            {constellationHubs.map((hub) => (
              <g
                key={hub.id}
                transform={`translate(${hub.x}, ${hub.y})`}
                role="button"
                tabIndex={0}
                aria-label={`Open ${hub.label} in Career Constellation`}
                onClick={() => openDiscoverWithCategory(hub.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openDiscoverWithCategory(hub.id);
                  }
                }}
                className="cursor-pointer group focus:outline-none"
              >
                <circle
                  r={hub.radius + 10}
                  fill={hub.colorHex}
                  fillOpacity="0.16"
                  stroke={hub.colorHex}
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <circle
                  r={hub.radius}
                  fill="#0D1430"
                  stroke={hub.colorHex}
                  strokeWidth="2.6"
                />
                <text
                  y="4"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="15"
                  fontWeight="700"
                  style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}
                >
                  {hub.shortLabel}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* 6. MY PROGRESS */}
      <section aria-labelledby="progress-overview-heading" className="space-y-3">
        <h2
          id="progress-overview-heading"
          className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A5B1D4]"
        >
          My Progress
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Roadmap Progress */}
          <button
            type="button"
            onClick={() => setActiveModule('roadmap')}
            className="flex flex-col justify-between h-full w-full text-left rounded-2xl bg-white/86 backdrop-blur-md dark:bg-[#0D132B]/90 border border-indigo-200/80 dark:border-indigo-500/20 hover:border-indigo-400 dark:hover:border-indigo-400/60 transition-colors p-5 shadow-[0_10px_28px_-14px_rgba(79,70,229,0.22)] dark:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <div className="w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D1229] dark:text-white font-display">
                  <MapIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  Roadmap Progress
                </span>
                <span className="font-mono tabular-nums text-base font-semibold text-[#0D1229] dark:text-white">
                  {dashboardSummary.roadmapPercent}%
                </span>
              </div>
              <div className="mt-3">
                <ProgressBar
                  value={dashboardSummary.roadmapPercent}
                  tone="blue"
                  label="Roadmap progress"
                />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-[#A5B1D4]">
              {dashboardSummary.roadmapTotalTasks > 0
                ? `${dashboardSummary.roadmapCompletedTasks} of ${dashboardSummary.roadmapTotalTasks} tasks completed`
                : 'Choose a career in Discover to unlock your 5-stage plan'}
            </p>
          </button>

          {/* Learning Progress */}
          <button
            type="button"
            onClick={() => setActiveModule('learn')}
            className="flex flex-col justify-between h-full w-full text-left rounded-2xl bg-white/86 backdrop-blur-md dark:bg-[#0D132B]/90 border border-indigo-200/80 dark:border-indigo-500/20 hover:border-indigo-400 dark:hover:border-indigo-400/60 transition-colors p-5 shadow-[0_10px_28px_-14px_rgba(79,70,229,0.22)] dark:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <div className="w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D1229] dark:text-white font-display">
                  <BookOpen className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  Learning Progress
                </span>
                <span className="font-mono tabular-nums text-base font-semibold text-[#0D1229] dark:text-white">
                  {dashboardSummary.learningPercent}%
                </span>
              </div>
              <div className="mt-3">
                <ProgressBar
                  value={dashboardSummary.learningPercent}
                  tone="violet"
                  label="Learning progress"
                />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-[#A5B1D4] font-mono tabular-nums">
              {dashboardSummary.knownSkillsCount}{' '}
              {dashboardSummary.knownSkillsCount === 1 ? 'skill' : 'skills'} known ·{' '}
              {dashboardSummary.learningActivitiesCompleted}{' '}
              {dashboardSummary.learningActivitiesCompleted === 1
                ? 'activity'
                : 'activities'}{' '}
              done
            </p>
          </button>

          {/* Projects */}
          <button
            type="button"
            onClick={() => setActiveModule('build')}
            className="flex flex-col justify-between h-full w-full text-left rounded-2xl bg-white/86 backdrop-blur-md dark:bg-[#0D132B]/90 border border-indigo-200/80 dark:border-indigo-500/20 hover:border-indigo-400 dark:hover:border-indigo-400/60 transition-colors p-5 shadow-[0_10px_28px_-14px_rgba(79,70,229,0.22)] dark:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <div className="w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D1229] dark:text-white font-display">
                  <FolderGit2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Projects & Portfolio
                </span>
                <span className="font-mono tabular-nums text-base font-semibold text-[#0D1229] dark:text-white">
                  {dashboardSummary.activeProjectsCount +
                    dashboardSummary.completedProjectsCount}
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-4 text-xs text-slate-600 dark:text-[#A5B1D4]">
                <span>
                  <strong className="font-mono tabular-nums text-sm text-[#0D1229] dark:text-white">
                    {dashboardSummary.activeProjectsCount}
                  </strong>{' '}
                  in progress
                </span>
                <span>
                  <strong className="font-mono tabular-nums text-sm text-emerald-700 dark:text-emerald-400">
                    {dashboardSummary.completedProjectsCount}
                  </strong>{' '}
                  completed
                </span>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-[#A5B1D4]">
              {dashboardSummary.activeProjectsCount +
                dashboardSummary.completedProjectsCount >
              0
                ? 'Open Build to update projects and links'
                : 'Start a practical beginner project in your chosen field'}
            </p>
          </button>
        </div>
      </section>

      {/* 7. MY NEXT STEP & QUICK SHORTCUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Panel className="lg:col-span-7 p-6 border-indigo-200/90 bg-indigo-50/45 dark:border-indigo-500/30 dark:bg-indigo-950/30 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              My Next Step
            </p>
            <h2 className="mt-1.5 text-lg font-bold tracking-tight text-[#0D1229] dark:text-white font-display">
              {dashboardSummary.nextAction.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-[#A5B1D4] leading-relaxed">
              {dashboardSummary.nextAction.description}
            </p>
          </div>
          <div>
            <ActionButton variant="primary" size="sm" onClick={handleNextAction}>
              <span>{dashboardSummary.nextAction.buttonLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </ActionButton>
          </div>
        </Panel>

        <Panel className="lg:col-span-5 p-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A5B1D4]">
            Quick Shortcuts
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              {
                id: 'learn' as NavigationModuleId,
                label: 'Learn',
                meta: 'Skills & guides',
                icon: BookOpen,
              },
              {
                id: 'build' as NavigationModuleId,
                label: 'Build',
                meta: 'Projects',
                icon: FolderGit2,
              },
              {
                id: 'launchpad' as NavigationModuleId,
                label: 'Launchpad',
                meta: 'Resume & Interview',
                icon: Rocket,
              },
              {
                id: 'saved' as NavigationModuleId,
                label: 'Saved Items',
                meta: `${totalSavedItems} saved`,
                icon: Bookmark,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveModule(item.id)}
                  className="flex flex-col gap-1 p-3 rounded-xl text-left border border-slate-200/80 bg-slate-50/70 hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-indigo-500/20 dark:bg-[#111936]/75 dark:hover:border-indigo-400/50 transition cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-300" />
                  <span className="text-xs font-semibold text-[#0D1229] dark:text-white font-display mt-0.5">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-[#A5B1D4]">
                    {item.meta}
                  </span>
                </button>
              );
            })}
          </div>
        </Panel>
      </div>
    </motion.div>
  );
}
