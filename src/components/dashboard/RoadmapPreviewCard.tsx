import React, { useState } from 'react';
import { ArrowRight, Check, Circle, Clock } from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import { ActionButton, Panel, ProgressBar, SectionHeader } from '../ui/Primitives';

export function RoadmapPreviewCard() {
  const { workspace, setActiveModule } = useCareerOS();
  const { roadmap } = workspace;

  const [selectedId, setSelectedId] = useState<string>(
    roadmap.milestones[0]?.id ?? 'ms_1'
  );

  const selectedMilestone =
    roadmap.milestones.find((m) => m.id === selectedId) ??
    roadmap.milestones[0];

  return (
    <Panel className="p-6" aria-labelledby="roadmap-preview-heading">
      <SectionHeader
        id="roadmap-preview-heading"
        meta="Awaiting personalized roadmap generation · Interactive preview"
        title="My Career Roadmap"
        subtitle={`${roadmap.title} — preview the 4-stage execution architecture before Phase 2 personalized scheduling activates.`}
        action={
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => setActiveModule('roadmap')}
          >
            <span>Open Roadmap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </ActionButton>
        }
      />

      <div className="mt-5">
        <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span>Overall roadmap completion</span>
          <span className="font-mono tabular-nums font-medium text-[#0B132B] dark:text-slate-200">
            {roadmap.completionPercent}% · Blueprint preview
          </span>
        </div>
        <ProgressBar
          value={roadmap.completionPercent}
          tone="violet"
          label={`Roadmap completion ${roadmap.completionPercent} percent`}
        />
      </div>

      {/* Interactive horizontal/vertical milestone timeline */}
      <div
        className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-3"
        role="tablist"
        aria-label="Career roadmap milestone stages"
      >
        {roadmap.milestones.map((milestone) => {
          const isSelected = milestone.id === selectedMilestone?.id;
          return (
            <button
              key={milestone.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(milestone.id)}
              className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/30'
                  : 'border-slate-200/80 hover:border-slate-300 bg-slate-50/40 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono tabular-nums">0{milestone.order}</span>
                {milestone.status === 'completed' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : milestone.status === 'in-progress' ? (
                  <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                ) : (
                  <Circle className="w-3 h-3 text-slate-300 dark:text-slate-600" />
                )}
              </div>
              <p className="mt-2 text-sm font-semibold text-[#0B132B] dark:text-slate-100 leading-snug">
                {milestone.title}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {milestone.phaseLabel}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected milestone detail panel */}
      {selectedMilestone ? (
        <div
          role="tabpanel"
          className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {selectedMilestone.phaseLabel} · Estimated{' '}
              <span className="font-mono tabular-nums">
                {selectedMilestone.estimatedWeeks} weeks
              </span>{' '}
              · Status:{' '}
              {selectedMilestone.status === 'in-progress'
                ? 'Active foundation'
                : selectedMilestone.status === 'completed'
                ? 'Completed'
                : 'Awaiting personalized schedule'}
            </p>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {selectedMilestone.summary}
            </p>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
            Focus areas: {selectedMilestone.linkedSkillNames.join(' · ')}
          </div>
        </div>
      ) : null}
    </Panel>
  );
}
