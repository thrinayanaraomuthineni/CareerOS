import React, { useState } from 'react';
import {
  Archive,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { motion } from 'motion/react';
import { getCareerById } from '../../data/careerCatalog';
import { useCareerOS } from '../../context/CareerOSContext';
import { getEducationStageProfile } from '../../domain/educationHelper';
import { ActionButton, Panel, ProgressBar } from '../ui/Primitives';

export function RoadmapView() {
  const {
    workspace,
    primaryCareer,
    dashboardSummary,
    toggleRoadmapTask,
    selectPrimaryCareer,
    setActiveModule,
  } = useCareerOS();

  const [expandedStepIds, setExpandedStepIds] = useState<Record<string, boolean>>({});

  const { roadmap, studentProfile } = workspace;
  const eduProfile = getEducationStageProfile(studentProfile.academicYear);
  const archivedEntries = Object.entries(workspace.archivedRoadmaps ?? {}).filter(
    ([careerId]) => careerId !== primaryCareer?.id
  );

  const toggleDetails = (stepId: string) => {
    setExpandedStepIds((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  if (!primaryCareer || !roadmap.isPersonalized) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="max-w-3xl mx-auto space-y-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0D1229] dark:text-white font-display">
            My Roadmap
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-slate-600 dark:text-[#A5B1D4]">
            Your clear 5-stage plan to explore, learn, practise, and build at your own pace.
          </p>
        </div>

        <Panel className="p-8 text-center">
          <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#0D1229] dark:text-white font-display">
            Choose a career first to unlock your personal roadmap
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#A5B1D4] max-w-md mx-auto leading-relaxed">
            Pick any career in Discover — whether Science, Medicine, Commerce, Arts, Design, Engineering, or Tech — and CareerOS will build a simple 5-stage plan tailored to your level.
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
            {primaryCareer.domain} · {eduProfile.shortLabel} · At your own pace
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#0D1229] dark:text-white font-display">
            {primaryCareer.title} Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#A5B1D4]">
            Follow these 5 practical stages in order and check off tasks whenever you complete them.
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

      {/* Preserved Archived Roadmaps Strip */}
      {archivedEntries.length > 0 ? (
        <Panel className="p-4 bg-indigo-50/45 dark:bg-indigo-950/30 border-indigo-200/80 dark:border-indigo-500/25">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Archive className="w-4 h-4 text-indigo-600 dark:text-indigo-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#0D1229] dark:text-white">
                  Saved Progress from Previous Career Goals
                </p>
                <p className="text-xs text-slate-600 dark:text-[#A5B1D4]">
                  Switch back anytime — your completed roadmap tasks are safely preserved.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {archivedEntries.map(([careerId, archivedPlan]) => {
                const careerMeta = getCareerById(careerId);
                const done = archivedPlan.milestones.reduce(
                  (acc, m) => acc + (m.tasks ?? []).filter((t) => t.completed).length,
                  0
                );
                const total = archivedPlan.milestones.reduce(
                  (acc, m) => acc + (m.tasks ?? []).length,
                  0
                );
                return (
                  <button
                    key={careerId}
                    type="button"
                    onClick={() => {
                      void selectPrimaryCareer(careerId);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#0D132B] border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-200 hover:border-indigo-400 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>
                      {careerMeta?.title ?? archivedPlan.targetCareerTitle ?? archivedPlan.title}
                    </span>
                    <span className="font-mono text-[11px] opacity-75">
                      ({done}/{total})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Panel>
      ) : null}

      {/* Visual Journey Progress & Interactive Stage Stepper */}
      <Panel className="p-5 sm:p-6 space-y-5">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
              Overall Roadmap Progress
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
        </div>

        {/* Visual Stage Stepper */}
        <div
          className="grid grid-cols-5 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"
          aria-label="Roadmap stages overview"
        >
          {roadmap.milestones.map((stage) => {
            const isDone = stage.status === 'completed';
            const isCurrent = stage.status === 'in-progress';
            const shortName = stage.title.replace(/^\d+\.\s*/, '');
            return (
              <a
                key={stage.id}
                href={`#${stage.id}`}
                className={`flex flex-col items-center text-center p-2 rounded-lg transition-colors ${
                  isCurrent
                    ? 'bg-blue-50/70 dark:bg-blue-950/30'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-semibold ${
                    isDone
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-950'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : stage.order}
                </span>
                <span className="mt-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 line-clamp-2 leading-tight">
                  {shortName}
                </span>
              </a>
            );
          })}
        </div>
      </Panel>

      {/* 5 Practical Stages */}
      <div className="space-y-4">
        {roadmap.milestones.map((step) => {
          const tasks = step.tasks ?? [];
          const doneCount = tasks.filter((t) => t.completed).length;
          const isCompleted = step.status === 'completed';
          const isInProgress = step.status === 'in-progress';
          const isExpanded = Boolean(expandedStepIds[step.id]);

          const shortcutModule =
            step.order === 2 || step.order === 3
              ? { label: 'Practice in Learn', target: 'learn' as const }
              : step.order === 4
              ? { label: 'Open Build & Portfolio', target: 'build' as const }
              : step.order === 5
              ? { label: 'Open Career Launchpad', target: 'launchpad' as const }
              : null;

          return (
            <Panel
              key={step.id}
              id={step.id}
              className={`p-5 sm:p-6 transition-colors ${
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
                    ? 'Current stage'
                    : 'Up next'}{' '}
                  · {doneCount}/{tasks.length}
                </span>
              </div>

              {/* Essential Plain-Language Checklist */}
              {tasks.length > 0 ? (
                <div className="mt-4 pl-8 space-y-2.5">
                  {tasks.map((task) => (
                    <label
                      key={task.id}
                      className="flex items-start gap-3 text-sm cursor-pointer group select-none"
                    >
                      <span className="relative mt-0.5 flex items-center justify-center shrink-0">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleRoadmapTask(step.id, task.id)}
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`w-4 h-4 rounded-[5px] border flex items-center justify-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500/60 peer-focus-visible:ring-offset-1 dark:peer-focus-visible:ring-offset-slate-900 ${
                            task.completed
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-white border-slate-300 group-hover:border-blue-400 dark:bg-slate-800/80 dark:border-slate-600 dark:group-hover:border-blue-400'
                          }`}
                        >
                          {task.completed ? (
                            <Check className="w-3 h-3 stroke-[3]" />
                          ) : null}
                        </span>
                      </span>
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

              {/* Expandable More Details & Resources + Module Shortcut */}
              <div className="mt-4 pl-8 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleDetails(step.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0B132B] dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isExpanded ? 'Hide details & resources' : 'More details & resources'}
                  </span>
                </button>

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

              {isExpanded ? (
                <div className="mt-3 ml-8 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-2.5 text-xs">
                  {step.linkedSkillNames.length > 0 ? (
                    <p className="text-slate-600 dark:text-slate-300">
                      <strong className="font-semibold text-[#0B132B] dark:text-slate-100">
                        Focus topics:
                      </strong>{' '}
                      {step.linkedSkillNames.join(' · ')}
                    </p>
                  ) : null}
                  {step.resources && step.resources.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                      <span className="font-semibold text-[#0B132B] dark:text-slate-100">
                        Helpful platforms:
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
                    </div>
                  ) : null}
                </div>
              ) : null}
            </Panel>
          );
        })}
      </div>
    </motion.div>
  );
}
