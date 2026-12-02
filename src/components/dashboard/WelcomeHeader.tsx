import React from 'react';
import { UserPen } from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import { ActionButton } from '../ui/Primitives';

export function WelcomeHeader() {
  const { workspace, openOnboarding, careerTwin } = useCareerOS();
  const { studentProfile, careerGoals } = workspace;

  const firstName = studentProfile.name.trim().split(/\s+/)[0] || '';
  const primaryGoal = careerGoals[0];

  const hour = new Date().getHours();
  const timeGreeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <section
      aria-labelledby="welcome-heading"
      className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2"
    >
      <div className="min-w-0 max-w-3xl">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {studentProfile.onboardingCompleted
            ? `${studentProfile.college} · ${studentProfile.degree} · ${studentProfile.academicYear} · ${studentProfile.location}`
            : 'Phase 1 Foundation Workspace · Illustrative baseline active'}
        </p>

        <h1
          id="welcome-heading"
          className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display text-balance"
        >
          {studentProfile.onboardingCompleted
            ? `${timeGreeting}, ${firstName}.`
            : `${timeGreeting}. Engineer your career with precision.`}
        </h1>

        <p className="mt-2 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
          {studentProfile.onboardingCompleted ? (
            <>
              <span className="font-medium text-[#0B132B] dark:text-slate-100">
                Current goal:
              </span>{' '}
              {studentProfile.careerGoals}
            </>
          ) : (
            'Every strong career compounds from deliberate skill gaps closed early. Complete your student profile to calibrate your Career Readiness Index and target role benchmarks.'
          )}
        </p>

        {studentProfile.onboardingCompleted ? (
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Target track: {careerTwin.targetRoleTitle} ({primaryGoal?.targetDomain}) ·{' '}
            <span className="font-mono tabular-nums">
              {studentProfile.availableStudyHoursPerWeek} hrs/wk
            </span>{' '}
            committed via {studentProfile.preferredLearningStyle}. Consistency beats intensity—one focused milestone each week builds undeniable proof-of-work.
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {studentProfile.onboardingCompleted ? (
          <ActionButton variant="secondary" size="sm" onClick={openOnboarding}>
            <UserPen className="w-4 h-4" />
            <span>Edit Profile</span>
          </ActionButton>
        ) : null}
      </div>
    </section>
  );
}
