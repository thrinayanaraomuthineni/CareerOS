import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import { ActionButton, Panel } from '../ui/Primitives';

export function NextBestMoveCard() {
  const { nextBestMove, openOnboarding, setActiveModule, workspace } = useCareerOS();

  const handleAction = () => {
    if (
      nextBestMove.actionType === 'open-onboarding' ||
      nextBestMove.actionType === 'edit-profile'
    ) {
      openOnboarding();
      return;
    }
    if (nextBestMove.targetModule) {
      setActiveModule(nextBestMove.targetModule);
    }
  };

  return (
    <Panel
      aria-labelledby="next-best-move-heading"
      className="p-6 flex flex-col justify-between bg-gradient-to-br from-white via-white to-blue-50/50 dark:from-[#111827] dark:via-[#111827] dark:to-blue-950/25"
    >
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-blue-700 dark:text-blue-400">
            Next Best Move
          </span>
          <span>
            {workspace.studentProfile.onboardingCompleted
              ? 'Profile-calibrated guidance'
              : 'Onboarding priority'}
          </span>
        </div>

        <h2
          id="next-best-move-heading"
          className="mt-3 text-xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display text-balance"
        >
          {nextBestMove.title}
        </h2>

        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {nextBestMove.rationale}
        </p>

        <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 space-y-2.5 text-xs">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400 shrink-0">
              Expected impact
            </span>
            <span className="font-medium text-[#0B132B] dark:text-slate-100 text-right">
              {nextBestMove.impactLabel}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400 shrink-0">
              Engine mode
            </span>
            <span className="font-medium text-slate-700 dark:text-slate-300 text-right whitespace-nowrap">
              Rule-based · AI-ready
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-2">
        <ActionButton
          variant="primary"
          className="w-full"
          onClick={handleAction}
        >
          <span>{nextBestMove.actionLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </ActionButton>
      </div>
    </Panel>
  );
}
