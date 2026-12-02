import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Scale,
  Target,
} from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import type { CareerCompatibilityEvaluation } from '../../types/domain';
import { ActionButton, Panel } from '../ui/Primitives';

interface CareerDetailViewProps {
  evaluation: CareerCompatibilityEvaluation;
  onBack: () => void;
  onOpenComparison: () => void;
}

export function CareerDetailView({
  evaluation,
  onBack,
  onOpenComparison,
}: CareerDetailViewProps) {
  const {
    workspace,
    isSaving,
    toggleSaveCareer,
    toggleCompareCareer,
    selectPrimaryCareer,
    markCareerViewed,
    setActiveModule,
  } = useCareerOS();

  const { career, gapAnalysis } = evaluation;
  const { discoveryState } = workspace;

  const isSaved = discoveryState?.savedCareerIds.includes(career.id) ?? false;
  const isCompared =
    discoveryState?.comparedCareerIds.includes(career.id) ?? false;
  const isPrimary = discoveryState?.primaryCareerId === career.id;

  useEffect(() => {
    markCareerViewed(career.id);
  }, [career.id, markCareerViewed]);

  const starterSkills = gapAnalysis.slice(0, 3);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar: Back + Primary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B132B] dark:text-slate-400 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Explore Careers</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <ActionButton
            variant="ghost"
            size="sm"
            onClick={() => toggleCompareCareer(career.id)}
          >
            {isCompared ? (
              <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            ) : (
              <Scale className="w-4 h-4" />
            )}
            <span>{isCompared ? 'Added to Compare' : 'Compare'}</span>
          </ActionButton>

          {(discoveryState?.comparedCareerIds.length ?? 0) >= 2 ? (
            <ActionButton
              variant="ghost"
              size="sm"
              onClick={onOpenComparison}
            >
              <span>View Comparison</span>
            </ActionButton>
          ) : null}

          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => void toggleSaveCareer(career.id)}
          >
            <Bookmark
              className={`w-4 h-4 ${
                isSaved ? 'fill-current text-blue-600 dark:text-blue-400' : ''
              }`}
            />
            <span>{isSaved ? 'Saved' : 'Save Career'}</span>
          </ActionButton>

          <ActionButton
            variant="primary"
            size="sm"
            disabled={isSaving}
            onClick={() => void selectPrimaryCareer(career.id)}
          >
            <Target className="w-4 h-4" />
            <span>
              {isPrimary ? 'My Career Goal' : 'Choose as My Career Goal'}
            </span>
          </ActionButton>
        </div>
      </div>

      {/* Career Title & Goal Confirmation */}
      <Panel className="p-6 sm:p-7">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {career.domain}
          {isPrimary ? ' · Your current career goal' : ''}
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
          {career.title}
        </h1>

        {isPrimary ? (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Your personal Roadmap, Learn skills, and Build projects are ready for {career.title}.
              </span>
            </p>
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={() => setActiveModule('roadmap')}
            >
              <span>Open My Roadmap</span>
              <ArrowRight className="w-4 h-4" />
            </ActionButton>
          </div>
        ) : null}
      </Panel>

      {/* 1. What is this career? */}
      <Panel className="p-6">
        <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
          What is this career?
        </h2>
        <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
          {career.roleDescription}
        </p>
      </Panel>

      {/* 2. What does someone in this role actually do? */}
      <Panel className="p-6">
        <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
          What does someone in this role actually do?
        </h2>
        <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {career.dayToDayResponsibilities.map((item, idx) => (
            <li key={item} className="flex items-start gap-3">
              <span className="font-mono text-xs text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums shrink-0">
                0{idx + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Panel>

      {/* 3. What skills are needed? */}
      <Panel className="p-6">
        <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
          What skills are needed?
        </h2>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {gapAnalysis.map((item) => {
            const knowsIt = item.currentProficiency > 0;
            return (
              <div
                key={item.skillName}
                className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5"
              >
                <div>
                  <p className="text-sm font-medium text-[#0B132B] dark:text-slate-100">
                    {item.skillName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.whyItMatters}
                  </p>
                </div>
                {workspace.studentProfile.onboardingCompleted ? (
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      knowsIt
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {knowsIt ? 'You have started this' : 'Good to learn'}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Helpful people & thinking skills
          </p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
            {career.requiredSoftSkills.join(' · ')}
          </p>
        </div>
      </Panel>

      {/* 4. What should a beginner learn first? */}
      <Panel className="p-6">
        <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
          What should a beginner learn first?
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Start with these beginner-friendly building blocks one step at a time:
        </p>
        <ol className="mt-4 space-y-3.5">
          {starterSkills.map((skill, idx) => (
            <li key={skill.skillName} className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <div>
                <p className="text-sm font-semibold text-[#0B132B] dark:text-white">
                  {skill.skillName}
                </p>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {skill.suggestedLearningActivity}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Panel>

      {/* 5. What projects can help? */}
      <Panel className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
            What projects can help?
          </h2>
          {isPrimary ? (
            <button
              type="button"
              onClick={() => setActiveModule('build')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
            >
              Start these in Build →
            </button>
          ) : null}
        </div>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {career.suggestedBeginnerProjects.map((proj) => (
            <div key={proj.title} className="py-3.5 first:pt-0 last:pb-0">
              <p className="text-sm font-semibold text-[#0B132B] dark:text-white">
                {proj.title}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {proj.scope}
              </p>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Skills you practice: {proj.skillsPracticed.join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </Panel>

      {/* 6. What education or background is useful? */}
      <Panel className="p-6">
        <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
          What education or background is useful?
        </h2>
        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Helpful study paths include{' '}
          <span className="font-medium text-[#0B132B] dark:text-slate-100">
            {career.relevantDegrees.slice(0, 4).join(', ')}
          </span>
          . Many students also enter from related fields by practicing skills and building small projects.
        </p>
        <ul className="mt-3.5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
          {career.beginnerEntryRequirements.map((req) => (
            <li key={req}>· {req}</li>
          ))}
        </ul>
      </Panel>

      {/* 7. What are the possible career opportunities? */}
      <Panel className="p-6">
        <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
          What are the possible career opportunities?
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {career.marketContext.demandSummary}
        </p>
        <ol className="mt-4 space-y-3">
          {career.careerProgression.map((step, idx) => (
            <li
              key={step.level}
              className="flex items-start justify-between gap-4 text-sm"
            >
              <div className="min-w-0">
                <p className="font-medium text-[#0B132B] dark:text-slate-100">
                  <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                    0{idx + 1}
                  </span>
                  {step.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 pl-6">
                  {step.focus}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                {step.typicalExperience}
              </span>
            </li>
          ))}
        </ol>
      </Panel>

      {/* Bottom CTA Bar */}
      <div className="flex flex-wrap items-center justify-end gap-3 pb-4">
        <ActionButton
          variant="secondary"
          onClick={() => void toggleSaveCareer(career.id)}
        >
          <Bookmark
            className={`w-4 h-4 ${
              isSaved ? 'fill-current text-blue-600 dark:text-blue-400' : ''
            }`}
          />
          <span>{isSaved ? 'Saved' : 'Save Career'}</span>
        </ActionButton>
        <ActionButton
          variant="primary"
          disabled={isSaving}
          onClick={() => void selectPrimaryCareer(career.id)}
        >
          <Target className="w-4 h-4" />
          <span>
            {isPrimary ? 'My Career Goal' : 'Choose as My Career Goal'}
          </span>
        </ActionButton>
      </div>
    </div>
  );
}
