import React from 'react';
import { ArrowLeft, Layers, UserPen } from 'lucide-react';
import { motion } from 'motion/react';
import { getModuleConfig } from '../../config/navigation';
import { useCareerOS } from '../../context/CareerOSContext';
import type { NavigationModuleId } from '../../types/domain';
import { ActionButton, Panel, SectionHeader } from '../ui/Primitives';

interface ModuleComingSoonViewProps {
  moduleId: NavigationModuleId;
}

export function ModuleComingSoonView({ moduleId }: ModuleComingSoonViewProps) {
  const { workspace, careerTwin, setActiveModule, openOnboarding } =
    useCareerOS();
  const config = getModuleConfig(moduleId);
  const { studentProfile } = workspace;

  return (
    <motion.div
      key={moduleId}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveModule('overview')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B132B] dark:text-slate-400 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Overview</span>
        </button>
        <span className="text-xs font-medium text-violet-700 dark:text-violet-400">
          {config.plannedPhase}
        </span>
      </div>

      <Panel className="p-6 sm:p-8">
        <SectionHeader
          meta={`${config.plannedPhase} · Shared CareerOS architecture ready`}
          title={config.label}
          subtitle={config.tagline}
        />

        <p className="mt-5 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
          {config.description}
        </p>

        {/* Planned capabilities */}
        <div className="mt-7 pt-6 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-sm font-semibold text-[#0B132B] dark:text-slate-100 font-display mb-3">
              Planned Module Capabilities
            </h3>
            <ul className="space-y-3">
              {config.plannedCapabilities.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-[#0B132B] dark:text-slate-100 font-display mb-2">
                Connected Shared Data Models
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                This module connects directly into the unified Phase 1 schema so no profile or skill data is duplicated:
              </p>
              <p className="mt-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                {config.connectedEntities.join(' · ')}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                <Layers className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                <span>Your Profile Context Ready for Launch</span>
              </div>
              {studentProfile.onboardingCompleted ? (
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {studentProfile.name} · Targeting{' '}
                  <span className="font-medium text-[#0B132B] dark:text-white">
                    {careerTwin.targetRoleTitle}
                  </span>{' '}
                  ({studentProfile.currentSkills.length} skills ·{' '}
                  <span className="font-mono tabular-nums">
                    {studentProfile.availableStudyHoursPerWeek} hrs/wk
                  </span>
                  ).
                </p>
              ) : (
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Complete your student profile now so {config.label} launches pre-calibrated with your real skills, degree, and target career domain.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
          <ActionButton variant="primary" onClick={openOnboarding}>
            <UserPen className="w-4 h-4" />
            <span>
              {studentProfile.onboardingCompleted
                ? 'Update Student Profile'
                : 'Complete Profile Onboarding'}
            </span>
          </ActionButton>
          <ActionButton
            variant="secondary"
            onClick={() => setActiveModule('overview')}
          >
            Return to Overview Dashboard
          </ActionButton>
        </div>
      </Panel>
    </motion.div>
  );
}
