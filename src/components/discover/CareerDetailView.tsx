import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Scale,
  Target,
} from 'lucide-react';
import { getRelatedCareers } from '../../data/careerCatalog';
import { useCareerOS } from '../../context/CareerOSContext';
import { getEducationStageProfile } from '../../domain/educationHelper';
import type { CareerCompatibilityEvaluation } from '../../types/domain';
import { ActionButton, Panel } from '../ui/Primitives';

interface CareerDetailViewProps {
  evaluation: CareerCompatibilityEvaluation;
  onBack: () => void;
  onOpenComparison: () => void;
  onSelectRelatedCareer?: (careerId: string) => void;
}

export function CareerDetailView({
  evaluation,
  onBack,
  onOpenComparison,
  onSelectRelatedCareer,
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

  const [showProgression, setShowProgression] = useState(false);

  const { career, gapAnalysis } = evaluation;
  const { discoveryState } = workspace;

  const isSaved = discoveryState?.savedCareerIds.includes(career.id) ?? false;
  const isCompared =
    discoveryState?.comparedCareerIds.includes(career.id) ?? false;
  const isPrimary = discoveryState?.primaryCareerId === career.id;

  const eduProfile = getEducationStageProfile(workspace.studentProfile.academicYear);
  const relatedCareers = getRelatedCareers(career, 3);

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
          {career.subArea ? ` · ${career.subArea}` : ''}
          {isPrimary ? ' · Your current career goal' : ''}
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
          {career.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {career.shortDescription}
        </p>

        {isPrimary ? (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Your 5-stage Roadmap, Learn skills, and Build projects are ready for {career.title}.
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

      {/* 1. What this career involves */}
      <Panel className="p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
            1. What this career involves
          </h2>
          <p className="mt-2 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {career.roleDescription}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            What someone in this role does day to day
          </p>
          <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {career.dayToDayResponsibilities.slice(0, 4).map((item, idx) => (
              <li key={item} className="flex items-start gap-3">
                <span className="font-mono text-xs text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums shrink-0">
                  0{idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </Panel>

      {/* 2. Useful subjects & qualifications */}
      <Panel className="p-6 space-y-3.5">
        <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
          2. Useful subjects & qualifications
        </h2>

        {career.usefulSubjects && career.usefulSubjects.length > 0 ? (
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Helpful school & college subjects
            </p>
            <p className="mt-1 text-sm font-medium text-[#0B132B] dark:text-slate-100">
              {career.usefulSubjects.join(' · ')}
            </p>
          </div>
        ) : null}

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Common degrees or study paths include{' '}
          <span className="font-medium text-[#0B132B] dark:text-slate-100">
            {career.relevantDegrees
              .slice(0, 4)
              .map((raw) => {
                const acronyms: Record<string, string> = {
                  mbbs: 'MBBS',
                  md: 'MD',
                  llb: 'LLB',
                  ca: 'CA',
                  cfa: 'CFA',
                  mba: 'MBA',
                  bba: 'BBA',
                  ba: 'B.A.',
                  ma: 'M.A.',
                  bs: 'B.S.',
                  ms: 'M.S.',
                  cs: 'CS',
                  it: 'IT',
                  ai: 'AI',
                  ml: 'ML',
                  ux: 'UX',
                  ui: 'UI',
                  bds: 'BDS',
                  phd: 'PhD',
                  btech: 'B.Tech',
                  'b.tech': 'B.Tech',
                  bsc: 'B.Sc',
                  'b.sc': 'B.Sc',
                  bcom: 'B.Com',
                  'b.com': 'B.Com',
                  bdes: 'B.Des',
                  'b.des': 'B.Des',
                  barch: 'B.Arch',
                  'b.arch': 'B.Arch',
                  bpharm: 'B.Pharm',
                  'b.pharm': 'B.Pharm',
                  pharmd: 'Pharm.D',
                  'pharm.d': 'Pharm.D',
                  'pre-med': 'Pre-Med',
                };
                const lower = raw.trim().toLowerCase();
                if (acronyms[lower]) return acronyms[lower];
                return raw
                  .split(/(\s|-)/)
                  .map((part) => {
                    const pLower = part.toLowerCase();
                    if (acronyms[pLower]) return acronyms[pLower];
                    return part.length > 0
                      ? part[0].toUpperCase() + part.slice(1)
                      : part;
                  })
                  .join('');
              })
              .join(', ')}
          </span>
          .
        </p>

        <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
          {career.beginnerEntryRequirements.map((req) => (
            <li key={req}>· {req}</li>
          ))}
        </ul>

        <p className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          For your stage ({eduProfile.shortLabel}): {eduProfile.guidanceTone}
        </p>
      </Panel>

      {/* 3. Skills needed */}
      <Panel className="p-6">
        <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
          3. Skills needed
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
                    {knowsIt ? 'Already started' : 'Good to learn'}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Helpful communication & thinking habits
          </p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
            {career.requiredSoftSkills.join(' · ')}
          </p>
        </div>
      </Panel>

      {/* 4. How to get started & practical projects */}
      <Panel className="p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
            4. How to get started
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Take small, low-pressure steps at your own pace:
          </p>
          <ol className="mt-3.5 space-y-3">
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
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Starter projects you can try
            </p>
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
          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {career.suggestedBeginnerProjects.map((proj) => (
              <div key={proj.title} className="py-3 first:pt-0 last:pb-0">
                <p className="text-sm font-semibold text-[#0B132B] dark:text-white">
                  {proj.title}
                </p>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {proj.scope}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Optional expandable career progression */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowProgression((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
          >
            {showProgression ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
            <span>
              {showProgression
                ? 'Hide typical growth path'
                : 'See typical growth path & opportunities'}
            </span>
          </button>

          {showProgression ? (
            <div className="mt-3 space-y-3">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {career.marketContext.demandSummary}
              </p>
              <ol className="space-y-2.5">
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
            </div>
          ) : null}
        </div>
      </Panel>

      {/* 5. Related careers */}
      {relatedCareers.length > 0 ? (
        <Panel className="p-6">
          <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
            5. Related careers you might also like
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Click any related career to compare paths and keep your options open.
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {relatedCareers.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectRelatedCareer?.(rel.id)}
                className="group text-left p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors cursor-pointer flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B132B] dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 truncate font-display">
                    {rel.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {rel.domain}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
              </button>
            ))}
          </div>
        </Panel>
      ) : null}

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
