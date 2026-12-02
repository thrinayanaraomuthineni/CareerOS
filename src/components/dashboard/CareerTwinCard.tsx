import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import {
  ActionButton,
  Panel,
  ProgressBar,
  SectionHeader,
} from '../ui/Primitives';

export function CareerTwinCard() {
  const { careerTwin, workspace, openOnboarding } = useCareerOS();
  const { skills, studentProfile } = workspace;

  const displayedCurrentSkills = skills.slice(0, 6);

  return (
    <Panel className="p-6" aria-labelledby="career-twin-heading">
      <SectionHeader
        id="career-twin-heading"
        meta={
          careerTwin.isIllustrativeBaseline
            ? `Illustrative comparison · Target domain: ${careerTwin.targetDomain}`
            : `Target domain: ${careerTwin.targetDomain} · Role alignment ${careerTwin.alignmentPercent}%`
        }
        title="Career Twin"
        subtitle={careerTwin.readinessNote}
        action={
          <ActionButton variant="secondary" size="sm" onClick={openOnboarding}>
            {studentProfile.onboardingCompleted ? 'Update skills' : 'Add my skills'}
          </ActionButton>
        }
      />

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-0 lg:divide-x divide-slate-100 dark:divide-slate-800">
        {/* Left panel: Current Profile Skills */}
        <div className="lg:pr-6">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-[#0B132B] dark:text-slate-100 font-display">
              Current Skill Inventory
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {careerTwin.currentSkillsCount} tracked
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {displayedCurrentSkills.map((skill) => (
              <div
                key={skill.id}
                className="py-2.5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#0B132B] dark:text-slate-100 truncate">
                    {skill.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {skill.category} · {skill.level}
                    {skill.source === 'illustrative' ? ' · Sample' : ''}
                  </p>
                </div>
                <div className="w-24 shrink-0 text-right">
                  <span className="text-xs font-mono font-medium tabular-nums text-slate-700 dark:text-slate-300">
                    {skill.proficiency}%
                  </span>
                  <div className="mt-1">
                    <ProgressBar
                      value={skill.proficiency}
                      tone={skill.source === 'illustrative' ? 'slate' : 'blue'}
                      label={`${skill.name} proficiency ${skill.proficiency} percent`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel: Target Career Requirements & Gaps */}
        <div className="lg:pl-6">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-[#0B132B] dark:text-slate-100 font-display">
              Target Benchmark: {careerTwin.targetRoleTitle}
            </h3>
            <span className="text-xs font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400">
              {careerTwin.alignmentPercent}% match
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {[...careerTwin.matchedSkills, ...careerTwin.skillGaps].map((req) => {
              const statusText =
                req.status === 'matched'
                  ? 'Aligned'
                  : req.status === 'developing'
                  ? 'Developing'
                  : 'Priority Gap';
              const statusTone =
                req.status === 'matched'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : req.status === 'developing'
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-rose-700 dark:text-rose-400';

              return (
                <div
                  key={req.skillName}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0B132B] dark:text-slate-100 truncate">
                      {req.skillName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      Current {req.currentLevel}% · Target {req.requiredLevel}%
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium whitespace-nowrap shrink-0 ${statusTone}`}
                  >
                    {statusText}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {careerTwin.skillGaps.length === 0
                ? 'Zero baseline gaps detected across core requirements.'
                : `${careerTwin.skillGaps.length} gap${careerTwin.skillGaps.length > 1 ? 's' : ''} queued for Phase 2 AI Career Twin deep analysis.`}
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          </div>
        </div>
      </div>
    </Panel>
  );
}
