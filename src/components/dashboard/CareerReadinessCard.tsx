import React from 'react';
import { useCareerOS } from '../../context/CareerOSContext';
import {
  ActionButton,
  CircularProgressRing,
  Panel,
  ProgressBar,
  SectionHeader,
} from '../ui/Primitives';

export function CareerReadinessCard() {
  const { readiness, openOnboarding } = useCareerOS();

  return (
    <Panel className="p-6 flex flex-col justify-between" aria-labelledby="readiness-heading">
      <SectionHeader
        id="readiness-heading"
        meta={
          readiness.isIllustrativeBaseline
            ? 'Illustrative baseline · Sample weighting preview'
            : 'Live calculation · Derived from your saved profile'
        }
        title="Career Readiness Index"
        subtitle={readiness.summary}
        action={
          readiness.isIllustrativeBaseline ? (
            <ActionButton variant="secondary" size="sm" onClick={openOnboarding}>
              Calibrate with my data
            </ActionButton>
          ) : null
        }
      />

      <div className="pt-6 grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-6 sm:gap-8 items-center">
        <div className="flex flex-col items-center">
          <CircularProgressRing
            value={readiness.overallScore}
            isBaseline={readiness.isIllustrativeBaseline}
            caption={readiness.statusLabel}
          />
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 text-center max-w-[180px]">
            {readiness.isIllustrativeBaseline
              ? 'Illustrative baseline until onboarding is saved'
              : 'Dynamic index · Ready for module sync'}
          </p>
        </div>

        <div className="space-y-4 min-w-0">
          {readiness.factors.map((factor) => (
            <div key={factor.id} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-sm font-medium text-[#0B132B] dark:text-slate-100">
                    {factor.label}
                  </span>
                  <span className="ml-2 text-xs text-slate-400 dark:text-slate-500 font-mono tabular-nums">
                    {factor.weightPercent}% wt
                  </span>
                </div>
                <span className="text-sm font-mono font-semibold tabular-nums text-[#0B132B] dark:text-slate-100 shrink-0">
                  {factor.score}%
                </span>
              </div>
              <ProgressBar
                value={factor.score}
                tone={readiness.isIllustrativeBaseline ? 'violet' : 'blue'}
                label={`${factor.label} ${factor.score} percent`}
              />
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {factor.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}
