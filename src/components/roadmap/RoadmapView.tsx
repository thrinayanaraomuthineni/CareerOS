import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Compass,
  ExternalLink,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCareerOS } from '../../context/CareerOSContext';
import { ActionButton, Panel, ProgressBar } from '../ui/Primitives';

export function RoadmapView() {
  const {
    workspace,
    primaryCareer,
    dashboardSummary,
    toggleRoadmapTask,
    setActiveModule,
  } = useCareerOS();

  const { roadmap } = workspace;

  if (!primaryCareer || !roadmap.isPersonalized) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="max-w-3xl mx-auto space-y-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
            My Roadmap
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300">
            Your step-by-step plan to learn skills and build projects.
          </p>
        </div>

        <Panel className="p-8 text-center">
          <div className="w-12 h-12 mx-auto rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#0B132B] dark:text-white font-display">
            Choose a career first to unlock your personal roadmap
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
            Once you pick a career goal in Discover, CareerOS creates a simple 6-step plan tailored to that career and the skills you already know.
          </p>
          <div className="mt-6">
            <ActionButton
              variant="primary"
              onClick={() => setActiveModule('discover')}
            >
              <span>Explore Careers</span>
              <ArrowRight className="w-4 h-4" />
            </ActionButton>
          </div>
        </Panel>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Header & Overall Progress */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            {primaryCareer.domain} · Personalized 6-Step Plan
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
            {primaryCareer.title} Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Work through each step at your own pace and check off tasks as you finish them.
          </p>
        </div>

        <ActionButton
          variant="secondary"
          size="sm"
          onClick={() => setActiveModule('discover')}
          className="self-start sm:self-auto"
        >
          <span>Change Career Goal</span>
        </ActionButton>
      </div>

      {/* Progress Summary Panel */}
      <Panel className="p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
            Overall Progress
          </p>
          <p className="text-sm font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400">
            {dashboardSummary.roadmapCompletedTasks} of{' '}
            {dashboardSummary.roadmapTotalTasks} tasks done (
            {dashboardSummary.roadmapPercent}%)
          </p>
        </div>
        <div className="mt-3">
          <ProgressBar
            value={dashboardSummary.roadmapPercent}
            tone="blue"
            label={`Roadmap completion ${dashboardSummary.roadmapPercent} percent`}
          />
        </div>
      </Panel>

      {/* 6 Roadmap Steps */}
      <div className="space-y-4">
        {roadmap.milestones.map((step) => {
          const tasks = step.tasks ?? [];
          const doneCount = tasks.filter((t) => t.completed).length;
          const isCompleted = step.status === 'completed';
          const isInProgress = step.status === 'in-progress';

          const shortcutModule =
            step.order === 2 || step.order === 3
              ? { label: 'Practice in Learn', target: 'learn' as const }
              : step.order === 4 || step.order === 5
              ? { label: 'Open Build & Portfolio', target: 'build' as const }
              : step.order === 6
              ? { label: 'Open Career Launchpad', target: 'launchpad' as const }
              : null;

          return (
            <Panel
              key={step.id}
              className={`p-6 ${
                isInProgress
                  ? 'border-blue-300 dark:border-blue-800'
                  : isCompleted
                  ? 'border-emerald-200 dark:border-emerald-900/70'
                  : ''
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        isInProgress
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  )}
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
                      {step.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {step.summary}
                    </p>
                  </div>
                </div>

                <span
                  className={`pl-8 sm:pl-0 text-xs font-medium whitespace-nowrap shrink-0 sm:mt-0.5 ${
                    isCompleted
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : isInProgress
                      ? 'text-blue-700 dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isCompleted
                    ? 'Completed'
                    : isInProgress
                    ? 'Current step'
                    : 'Up next'}{' '}
                  · {doneCount}/{tasks.length}
                </span>
              </div>

              {/* Interactive Checklist */}
              {tasks.length > 0 ? (
                <div className="mt-4 pl-8 space-y-2.5">
                  {tasks.map((task) => (
                    <label
                      key={task.id}
                      className="flex items-start gap-3 text-sm cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleRoadmapTask(step.id, task.id)}
                        className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer shrink-0"
                      />
                      <span
                        className={`leading-relaxed transition-colors ${
                          task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-[#0B132B] dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-300'
                        }`}
                      >
                        {task.title}
                      </span>
                    </label>
                  ))}
                </div>
              ) : null}

              {/* Free Resources & Helpful Shortcut */}
              <div className="mt-4 pl-8 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                  {step.resources && step.resources.length > 0 ? (
                    <>
                      <span className="text-slate-500 dark:text-slate-400">
                        Free resources:
                      </span>
                      {step.resources.map((res) => (
                        <a
                          key={res.id}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline"
                        >
                          <span>{res.platform}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </>
                  ) : null}
                </div>

                {shortcutModule ? (
                  <button
                    type="button"
                    onClick={() => setActiveModule(shortcutModule.target)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 cursor-pointer"
                  >
                    <span>{shortcutModule.label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : null}
              </div>
            </Panel>
          );
        })}
      </div>
    </motion.div>
  );
}
