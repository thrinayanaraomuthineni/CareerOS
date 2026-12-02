import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FolderGit2,
  Map,
  Target,
  UserPen,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCareerOS } from '../../context/CareerOSContext';
import { ActionButton, Panel, ProgressBar } from '../ui/Primitives';

export function DashboardView() {
  const {
    workspace,
    isLoading,
    dashboardSummary,
    setActiveModule,
    openOnboarding,
  } = useCareerOS();

  const { studentProfile } = workspace;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse" aria-label="Loading overview">
        <div className="h-20 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="h-32 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="h-36 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
          <div className="h-36 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
          <div className="h-36 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
        </div>
      </div>
    );
  }

  const firstName = studentProfile.name.trim().split(/\s+/)[0];

  const handleNextAction = () => {
    if (dashboardSummary.nextAction.actionType === 'open-onboarding') {
      openOnboarding();
    } else if (dashboardSummary.nextAction.targetModule) {
      setActiveModule(dashboardSummary.nextAction.targetModule);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* 1. Welcome Message */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
            {studentProfile.onboardingCompleted && firstName
              ? `Hi, ${firstName}`
              : 'Welcome to CareerOS'}
          </h1>
          <p className="mt-1.5 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300">
            Explore careers, follow a simple step-by-step plan, learn new skills, and build projects at your own pace.
          </p>
        </div>

        <ActionButton variant="secondary" size="sm" onClick={openOnboarding}>
          <UserPen className="w-4 h-4" />
          <span>
            {studentProfile.onboardingCompleted
              ? 'Edit Profile'
              : 'Complete Profile'}
          </span>
        </ActionButton>
      </div>

      {/* 2. Selected Career Goal (Answers: What career am I interested in?) */}
      <Panel className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
              <Target className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                My Career Goal
              </p>
              {dashboardSummary.careerTitle ? (
                <>
                  <h2 className="mt-0.5 text-xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
                    {dashboardSummary.careerTitle}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                    {dashboardSummary.careerDomain}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="mt-0.5 text-lg font-semibold text-[#0B132B] dark:text-white font-display">
                    No career chosen yet
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                    Browse careers in Discover and pick one that interests you.
                  </p>
                </>
              )}
            </div>
          </div>

          <ActionButton
            variant={dashboardSummary.careerTitle ? 'secondary' : 'primary'}
            size="sm"
            onClick={() => setActiveModule('discover')}
          >
            <Compass className="w-4 h-4" />
            <span>
              {dashboardSummary.careerTitle ? 'Change Career' : 'Explore Careers'}
            </span>
          </ActionButton>
        </div>
      </Panel>

      {/* 3. Progress Summary (Answers: How far have I progressed?) */}
      <section aria-labelledby="progress-overview-heading" className="space-y-3">
        <h2
          id="progress-overview-heading"
          className="text-sm font-semibold text-slate-500 dark:text-slate-400"
        >
          Your Progress
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Roadmap Progress */}
          <button
            type="button"
            onClick={() => setActiveModule('roadmap')}
            className="flex flex-col justify-between h-full w-full text-left rounded-xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div className="w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                  <Map className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Roadmap Progress
                </span>
                <span className="font-mono tabular-nums text-base font-semibold text-[#0B132B] dark:text-white">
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
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {dashboardSummary.roadmapTotalTasks > 0
                ? `${dashboardSummary.roadmapCompletedTasks} of ${dashboardSummary.roadmapTotalTasks} tasks completed`
                : 'Choose a career in Discover to unlock your 6-step plan'}
            </p>
          </button>

          {/* Learning Progress */}
          <button
            type="button"
            onClick={() => setActiveModule('learn')}
            className="flex flex-col justify-between h-full w-full text-left rounded-xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div className="w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                  <BookOpen className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  Learning Progress
                </span>
                <span className="font-mono tabular-nums text-base font-semibold text-[#0B132B] dark:text-white">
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
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {dashboardSummary.knownSkillsCount}{' '}
              {dashboardSummary.knownSkillsCount === 1 ? 'skill' : 'skills'} known ·{' '}
              {dashboardSummary.learningActivitiesCompleted}{' '}
              {dashboardSummary.learningActivitiesCompleted === 1
                ? 'activity'
                : 'activities'}{' '}
              done
            </p>
          </button>

          {/* Current Projects */}
          <button
            type="button"
            onClick={() => setActiveModule('build')}
            className="flex flex-col justify-between h-full w-full text-left rounded-xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div className="w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                  <FolderGit2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Current Projects
                </span>
                <span className="font-mono tabular-nums text-base font-semibold text-[#0B132B] dark:text-white">
                  {dashboardSummary.activeProjectsCount +
                    dashboardSummary.completedProjectsCount}
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-4 text-xs text-slate-600 dark:text-slate-300">
                <span>
                  <strong className="font-mono tabular-nums text-sm text-[#0B132B] dark:text-white">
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
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {dashboardSummary.activeProjectsCount +
                dashboardSummary.completedProjectsCount >
              0
                ? 'Open Build to update projects and links'
                : 'Start a beginner project to practice your skills'}
            </p>
          </button>
        </div>
      </section>

      {/* 4. ONE Recommended Next Action (Answers: What should I do next?) */}
      <Panel className="p-6 border-blue-200/90 bg-blue-50/40 dark:border-blue-900/70 dark:bg-blue-950/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
              Recommended Next Step
            </p>
            <h2 className="mt-1 text-lg font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
              {dashboardSummary.nextAction.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {dashboardSummary.nextAction.description}
            </p>
          </div>

          <ActionButton
            variant="primary"
            onClick={handleNextAction}
            className="shrink-0 self-start sm:self-center"
          >
            <span>{dashboardSummary.nextAction.buttonLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </ActionButton>
        </div>
      </Panel>
    </motion.div>
  );
}
