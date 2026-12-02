import React, { useState } from 'react';
import { Download, Moon, RotateCcw, Sun, UserPen } from 'lucide-react';
import { motion } from 'motion/react';
import { useCareerOS } from '../../context/CareerOSContext';
import { inspectFirebaseReadiness } from '../../services/firebaseConfig';
import { ActionButton, Panel, SectionHeader } from '../ui/Primitives';

export function SettingsView() {
  const {
    workspace,
    theme,
    setThemeMode,
    openOnboarding,
    resetWorkspaceData,
    systemReadiness,
    isSaving,
  } = useCareerOS();

  const [confirmReset, setConfirmReset] = useState(false);
  const firebaseReport = inspectFirebaseReadiness();
  const { studentProfile } = workspace;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `careeros-workspace-${studentProfile.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Profile summary */}
      <Panel className="p-6">
        <SectionHeader
          meta="Student Identity"
          title="Profile & Career Calibration"
          subtitle="Your student profile serves as the shared source of truth across all CareerOS modules."
          action={
            <ActionButton variant="primary" size="sm" onClick={openOnboarding}>
              <UserPen className="w-4 h-4" />
              <span>
                {studentProfile.onboardingCompleted
                  ? 'Edit Profile'
                  : 'Complete Onboarding'}
              </span>
            </ActionButton>
          }
        />

        <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Name</dt>
            <dd className="mt-1 font-medium text-[#0B132B] dark:text-slate-100">
              {studentProfile.name || 'Not set'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              College & Degree
            </dt>
            <dd className="mt-1 font-medium text-[#0B132B] dark:text-slate-100">
              {studentProfile.college
                ? `${studentProfile.degree} · ${studentProfile.college}`
                : 'Not set'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Study Bandwidth
            </dt>
            <dd className="mt-1 font-mono tabular-nums font-medium text-[#0B132B] dark:text-slate-100">
              {studentProfile.onboardingCompleted
                ? `${studentProfile.availableStudyHoursPerWeek} hrs/week`
                : 'Illustrative baseline'}
            </dd>
          </div>
        </dl>
      </Panel>

      {/* Appearance */}
      <Panel className="p-6">
        <SectionHeader
          meta="Interface"
          title="Theme Preference"
          subtitle="CareerOS uses a theme-ready token architecture. Light mode is the primary default."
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
            <span>Light Theme</span>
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
            <span>Dark Theme</span>
          </button>
        </div>
      </Panel>

      {/* Architecture & Integration Readiness */}
      <Panel className="p-6">
        <SectionHeader
          meta="Architecture & Storage"
          title="Data Layer & Integration Readiness"
          subtitle="Phase 1 uses a replaceable local development data repository while Firebase Auth, Firestore, and server-side Gemini interfaces stand ready."
        />

        <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800 text-sm">
          <div className="py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-medium text-[#0B132B] dark:text-slate-100">
                Active Persistence Layer
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Node.js Express `/api/workspace` + resilient browser cache
              </p>
            </div>
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {systemReadiness.backendConnected
                ? 'Local API active'
                : 'Browser storage fallback'}
            </span>
          </div>

          <div className="py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-medium text-[#0B132B] dark:text-slate-100">
                Firebase Authentication & Firestore
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {firebaseReport.isConfigured
                  ? 'Environment configuration detected — ready for Firestore repository adapter'
                  : 'Optional in Phase 1 — add VITE_FIREBASE_* keys when enabling cloud persistence'}
              </p>
            </div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {firebaseReport.isConfigured
                ? 'Configured'
                : 'Awaiting configuration'}
            </span>
          </div>

          <div className="py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-medium text-[#0B132B] dark:text-slate-100">
                Server-Side Gemini AI Interface
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Reserved `/api/ai/*` namespace — keys stay strictly server-side in `process.env.GEMINI_API_KEY`
              </p>
            </div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {systemReadiness.geminiConfigured
                ? 'Server key detected · Phase 2+ activation'
                : 'Interface ready · Phase 2+'}
            </span>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <ActionButton variant="secondary" size="sm" onClick={handleExportJson}>
            <Download className="w-4 h-4" />
            <span>Export Workspace JSON</span>
          </ActionButton>

          {confirmReset ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                Reset profile to illustrative baseline?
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
                Confirm Reset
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
              <span>Reset Local Workspace</span>
            </ActionButton>
          )}
        </div>
      </Panel>
    </motion.div>
  );
}
