import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useCareerOS } from '../../context/CareerOSContext';
import { ActionButton, Panel, SectionHeader } from '../ui/Primitives';

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function ActivityOverviewCard() {
  const { workspace, weeklySeries, setActiveModule, theme } = useCareerOS();
  const { activities, projects, opportunities, jobApplications, studentProfile } =
    workspace;

  const savedOpportunitiesCount = opportunities.filter((o) => o.saved).length;

  return (
    <Panel className="p-6" aria-labelledby="activity-overview-heading">
      <SectionHeader
        id="activity-overview-heading"
        meta={
          studentProfile.onboardingCompleted
            ? `Weekly plan: ${studentProfile.availableStudyHoursPerWeek} hrs/wk · Live workspace telemetry`
            : 'Illustrative cadence preview · Workspace summary'
        }
        title="Activity Overview"
        subtitle="Projects, saved opportunities, weekly study trajectory, and recent workspace milestones."
      />

      {/* Projects & Saved Opportunities clean stat strip */}
      <div className="mt-5 grid grid-cols-3 divide-x divide-slate-100 dark:divide-slate-800 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="pr-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Projects</p>
          <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#0B132B] dark:text-white">
            {projects.length}
          </p>
          <button
            type="button"
            onClick={() => setActiveModule('build')}
            className="mt-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
          >
            Build & Showcase
          </button>
        </div>

        <div className="px-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Saved Opportunities
          </p>
          <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#0B132B] dark:text-white">
            {savedOpportunitiesCount}
          </p>
          <button
            type="button"
            onClick={() => setActiveModule('opportunities')}
            className="mt-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
          >
            Opportunities
          </button>
        </div>

        <div className="pl-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Applications
          </p>
          <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#0B132B] dark:text-white">
            {jobApplications.length}
          </p>
          <button
            type="button"
            onClick={() => setActiveModule('jobs')}
            className="mt-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
          >
            Internships & Jobs
          </button>
        </div>
      </div>

      {/* Progress visualization (Recharts) */}
      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-[#0B132B] dark:text-slate-100 font-display">
            6-Week Study Cadence Projection
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {studentProfile.onboardingCompleted
              ? 'Planned hrs/wk vs target peer benchmark'
              : 'Illustrative baseline (10 hrs/wk target)'}
          </p>
        </div>

        <div className="h-[190px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={weeklySeries}
              margin={{ top: 6, right: 6, left: -24, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={theme === 'dark' ? '#1F2937' : '#E2E8F0'}
              />
              <XAxis
                dataKey="week"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: theme === 'dark' ? '#94A3B8' : '#64748B',
                  fontSize: 12,
                }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: theme === 'dark' ? '#94A3B8' : '#64748B',
                  fontSize: 11,
                }}
              />
              <Tooltip
                cursor={{
                  fill:
                    theme === 'dark'
                      ? 'rgba(59,130,246,0.08)'
                      : 'rgba(37,99,235,0.06)',
                }}
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#111827' : '#FFFFFF',
                  borderColor: theme === 'dark' ? '#1F2937' : '#E2E8F0',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: theme === 'dark' ? '#F8FAFC' : '#0B132B',
                }}
              />
              <Bar
                dataKey="plannedHours"
                name="Your planned hrs"
                fill={studentProfile.onboardingCompleted ? '#2563EB' : '#6D28D9'}
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
              />
              <Bar
                dataKey="benchmarkHours"
                name="Role benchmark hrs"
                fill={theme === 'dark' ? '#334155' : '#CBD5E1'}
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-[#0B132B] dark:text-slate-100 font-display">
            Recent Activity
          </h3>
          <span className="text-xs text-slate-400 dark:text-slate-500 font-mono tabular-nums">
            {activities.length} event{activities.length === 1 ? '' : 's'}
          </span>
        </div>

        <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {activities.slice(0, 4).map((item) => (
            <li
              key={item.id}
              className="py-2.5 flex items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#0B132B] dark:text-slate-100">
                  {item.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {item.detail}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
                {formatRelativeTime(item.timestamp)}
              </span>
            </li>
          ))}
        </ul>

        {projects.length === 0 ? (
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Projects and saved opportunities will populate here as Phases 3–4 launch.
            </p>
            <ActionButton
              variant="ghost"
              size="sm"
              onClick={() => setActiveModule('build')}
            >
              View Build Module
            </ActionButton>
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
