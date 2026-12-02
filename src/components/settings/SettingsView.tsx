import React, { useState } from 'react';
import { Download, Moon, RotateCcw, Sun, UserPen } from 'lucide-react';
import { motion } from 'motion/react';
import { useCareerOS } from '../../context/CareerOSContext';
import { ActionButton, Panel, SectionHeader } from '../ui/Primitives';

export function SettingsView() {
  const {
    workspace,
    theme,
    setThemeMode,
    openOnboarding,
    resetWorkspaceData,
    isSaving,
  } = useCareerOS();

  const [confirmReset, setConfirmReset] = useState(false);
  const { studentProfile } = workspace;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `careeros-my-data.json`;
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
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Manage your profile, choose light or dark mode, and download or reset your saved progress.
        </p>
      </div>

      {/* My Profile */}
      <Panel className="p-6">
        <SectionHeader
          title="My Profile"
          subtitle="Your details are used to suggest matching careers and personalize your learning plan."
          action={
            <ActionButton variant="primary" size="sm" onClick={openOnboarding}>
              <UserPen className="w-4 h-4" />
              <span>
                {studentProfile.onboardingCompleted
                  ? 'Edit Profile'
                  : 'Complete Profile'}
              </span>
            </ActionButton>
          }
        />

        <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-5 text-sm">
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Name</dt>
            <dd className="mt-1 font-medium text-[#0B132B] dark:text-slate-100">
              {studentProfile.name || 'Not added yet'}
            </dd>
          </div>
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
              Weekly Study Time
            </dt>
            <dd className="mt-1 font-mono tabular-nums font-medium text-[#0B132B] dark:text-slate-100">
              {studentProfile.onboardingCompleted
                ? `${studentProfile.availableStudyHoursPerWeek} hrs/week`
                : 'Not set yet'}
            </dd>
          </div>
        </dl>
      </Panel>

      {/* Appearance */}
      <Panel className="p-6">
        <SectionHeader
          title="Appearance"
          subtitle="Choose how CareerOS looks on your screen."
        />

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setThemeMode('light')}
            aria-pressed={theme === 'light'}
            className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
              theme === 'light'
                ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-200'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>Light Mode</span>
          </button>

          <button
            type="button"
            onClick={() => setThemeMode('dark')}
            aria-pressed={theme === 'dark'}
            className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
              theme === 'dark'
                ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-200'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>Dark Mode</span>
          </button>
        </div>
      </Panel>

      {/* My Saved Data */}
      <Panel className="p-6">
        <SectionHeader
          title="My Saved Data"
          subtitle="Download a copy of your career goal, roadmap progress, skills, and projects, or start fresh anytime."
        />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <ActionButton variant="secondary" size="sm" onClick={handleExportJson}>
            <Download className="w-4 h-4" />
            <span>Download My Data</span>
          </ActionButton>

          {confirmReset ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                Clear all saved progress?
              </span>
              <ActionButton
                variant="danger"
                size="sm"
                disabled={isSaving}
                onClick={async () => {
                  await resetWorkspaceData();
                  setConfirmReset(false);
                }}
              >
                Yes, Start Fresh
              </ActionButton>
              <ActionButton
                variant="ghost"
                size="sm"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </ActionButton>
            </div>
          ) : (
            <ActionButton
              variant="danger"
              size="sm"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Start Fresh</span>
            </ActionButton>
          )}
        </div>
      </Panel>
    </motion.div>
  );
}
