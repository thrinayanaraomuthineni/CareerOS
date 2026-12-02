import React from 'react';
import {
  Download,
  LogOut,
  Moon,
  Sparkles,
  Sun,
  UserPen,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCareerOS } from '../../context/CareerOSContext';
import {
  ActionButton,
  Panel,
  SectionHeader,
  UserAvatar,
} from '../ui/Primitives';

export function SettingsView() {
  const {
    authUser,
    logoutAccount,
    workspace,
    theme,
    setThemeMode,
    soundEnabled,
    toggleSound,
    triggerSuccessSound,
    openOnboarding,
    reopenProfileReminder,
  } = useCareerOS();

  const { studentProfile } = workspace;
  const displayName =
    studentProfile.name?.trim() || authUser?.name || 'Student Account';

  const handleExportJson = () => {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      account: authUser
        ? { name: authUser.name, email: authUser.email }
        : undefined,
      profile: workspace.studentProfile,
      careerGoals: workspace.careerGoals,
      discoveryState: workspace.discoveryState,
      roadmap: workspace.roadmap,
      archivedRoadmaps: workspace.archivedRoadmaps ?? {},
      skills: workspace.skills,
      learningProgress: workspace.learningProgress,
      projects: workspace.projects,
      savedOpportunities: workspace.jobApplications,
      resumeData: workspace.resumeData ?? null,
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `careeros-${(authUser?.name || 'student')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-data.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300/85">
          Manage your student account, profile photo, galaxy theme, sound effects, and saved data.
        </p>
      </div>

      {/* Account & Profile */}
      <Panel className="p-6">
        <SectionHeader
          title="My Account & Profile"
          subtitle="Your workspace is private to your account and stays saved whenever you log out."
          action={
            <ActionButton variant="primary" size="sm" onClick={openOnboarding}>
              <UserPen className="w-4 h-4" />
              <span>
                {studentProfile.onboardingCompleted
                  ? 'Edit Profile & Photo'
                  : 'Complete Profile'}
              </span>
            </ActionButton>
          }
        />

        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-indigo-100/80 dark:border-indigo-400/15">
          <div className="flex items-center gap-3.5 min-w-0">
            <UserAvatar
              name={displayName}
              avatarUrl={studentProfile.avatarUrl}
              size="lg"
            />
            <div className="min-w-0">
              <p className="text-base font-semibold text-[#0B132B] dark:text-white truncate font-display">
                {displayName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {authUser?.email || 'Signed in'}
              </p>
            </div>
          </div>

          <ActionButton
            variant="danger"
            size="sm"
            onClick={() => void logoutAccount()}
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </ActionButton>
        </div>

        <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-5 text-sm">
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              School / College
            </dt>
            <dd className="mt-1 font-medium text-[#0B132B] dark:text-slate-100">
              {studentProfile.college
                ? `${studentProfile.degree} · ${studentProfile.college}`
                : 'Not added yet'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Academic Level
            </dt>
            <dd className="mt-1 font-medium text-[#0B132B] dark:text-slate-100">
              {studentProfile.academicYear || 'Not set yet'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Profile Completion
            </dt>
            <dd className="mt-1 font-medium text-[#0B132B] dark:text-slate-100">
              {studentProfile.onboardingCompleted ? 'Completed' : 'In Progress'}
              {!studentProfile.onboardingCompleted &&
              studentProfile.profileReminderDismissed ? (
                <button
                  type="button"
                  onClick={reopenProfileReminder}
                  className="ml-2 text-xs text-indigo-600 dark:text-cyan-300 hover:underline cursor-pointer"
                >
                  Show reminder
                </button>
              ) : null}
            </dd>
          </div>
        </dl>
      </Panel>

      {/* Appearance */}
      <Panel className="p-6">
        <SectionHeader
          title="Galaxy Theme"
          subtitle="Switch seamlessly between Aurora Galaxy (Light) and Midnight Galaxy (Dark)."
        />

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setThemeMode('light')}
            aria-pressed={theme === 'light'}
            className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              theme === 'light'
                ? 'border-indigo-500 bg-indigo-50/90 text-indigo-950 dark:border-cyan-400 dark:bg-indigo-500/20 dark:text-white shadow-xs'
                : 'border-indigo-100 text-slate-700 hover:bg-indigo-50/50 dark:border-indigo-400/20 dark:text-slate-300 dark:hover:bg-indigo-500/10'
            }`}
          >
            <span className="flex items-center gap-3">
              <Sun className="w-5 h-5 text-amber-500 shrink-0" />
              <span>
                <span className="block text-sm font-semibold font-display">
                  Aurora Galaxy (Light)
                </span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Luminous white, ice blue & pale lavender
                </span>
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setThemeMode('dark')}
            aria-pressed={theme === 'dark'}
            className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              theme === 'dark'
                ? 'border-indigo-500 bg-indigo-50/90 text-indigo-950 dark:border-cyan-400 dark:bg-indigo-500/20 dark:text-white shadow-xs'
                : 'border-indigo-100 text-slate-700 hover:bg-indigo-50/50 dark:border-indigo-400/20 dark:text-slate-300 dark:hover:bg-indigo-500/10'
            }`}
          >
            <span className="flex items-center gap-3">
              <Moon className="w-5 h-5 text-indigo-500 dark:text-cyan-300 shrink-0" />
              <span>
                <span className="block text-sm font-semibold font-display">
                  Midnight Galaxy (Dark)
                </span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Deep cosmic navy, indigo & soft cyan
                </span>
              </span>
            </span>
          </button>
        </div>
      </Panel>

      {/* Audible Sound Effects */}
      <Panel className="p-6">
        <SectionHeader
          title="Sound Effects"
          subtitle="Crisp, pleasant audio cues when navigating, saving items, or checking off roadmap milestones. Muted by default."
        />

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (soundEnabled) toggleSound();
            }}
            aria-pressed={!soundEnabled}
            className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
              !soundEnabled
                ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-cyan-400 dark:bg-indigo-500/20 dark:text-cyan-200'
                : 'border-indigo-100 text-slate-700 hover:bg-indigo-50/50 dark:border-indigo-400/20 dark:text-slate-300 dark:hover:bg-indigo-500/10'
            }`}
          >
            <VolumeX className="w-4 h-4" />
            <span>Muted (Default)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!soundEnabled) toggleSound();
            }}
            aria-pressed={soundEnabled}
            className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
              soundEnabled
                ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-cyan-400 dark:bg-indigo-500/20 dark:text-cyan-200'
                : 'border-indigo-100 text-slate-700 hover:bg-indigo-50/50 dark:border-indigo-400/20 dark:text-slate-300 dark:hover:bg-indigo-500/10'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>Sounds On</span>
          </button>

          {soundEnabled ? (
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={triggerSuccessSound}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Test Chime</span>
            </ActionButton>
          ) : null}
        </div>
      </Panel>

      {/* My Saved Data (Export only — Start Fresh removed) */}
      <Panel className="p-6">
        <SectionHeader
          title="My Saved Data"
          subtitle="Download a clean JSON backup of your profile, career goals, roadmap progress, skills, projects, saved items, and resume."
        />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <ActionButton variant="secondary" size="sm" onClick={handleExportJson}>
            <Download className="w-4 h-4" />
            <span>Download My Data</span>
          </ActionButton>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Includes only your signed-in account data.
          </p>
        </div>
      </Panel>
    </motion.div>
  );
}
