import React from 'react';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Compass,
  ExternalLink,
  Rocket,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getCareerById } from '../../data/careerCatalog';
import { sanitizeSafeHttpUrl } from '../../domain/urlSafety';
import { useCareerOS } from '../../context/CareerOSContext';
import { ActionButton, EmptyState, Panel, SectionHeader } from '../ui/Primitives';

export function SavedItemsView() {
  const {
    workspace,
    primaryCareer,
    setActiveModule,
    openDiscoverWithCategory,
    toggleSaveCareer,
    selectPrimaryCareer,
    deleteApplication,
  } = useCareerOS();

  const savedCareers = (workspace.discoveryState?.savedCareerIds ?? [])
    .map((id) => getCareerById(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const savedOpportunities = workspace.jobApplications ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-cyan-300 mb-1">
            Personal Shortlist
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white">
            Saved Items
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300/85 mt-1">
            Every career path and opportunity you bookmark across CareerOS stays organized here.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => setActiveModule('discover')}
          >
            <Compass className="w-4 h-4" />
            <span>Explore Constellation</span>
          </ActionButton>
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => setActiveModule('launchpad')}
          >
            <Rocket className="w-4 h-4" />
            <span>Open Launchpad</span>
          </ActionButton>
        </div>
      </div>

      {/* Saved Careers */}
      <Panel className="p-5 sm:p-6">
        <SectionHeader
          meta={`${savedCareers.length} saved career${savedCareers.length === 1 ? '' : 's'}`}
          title="Saved Careers"
          subtitle="Revisit careers that caught your curiosity, compare paths, or make one your active goal."
        />

        {savedCareers.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedCareers.map((career) => {
              const isGoal = primaryCareer?.id === career.id;
              return (
                <div
                  key={career.id}
                  className="rounded-xl p-4 bg-indigo-50/45 dark:bg-[#0A1128]/80 border border-indigo-100/90 dark:border-indigo-400/20 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-600 dark:text-cyan-300">
                          <Bookmark className="w-3 h-3 fill-current" />
                          <span>{career.domain}</span>
                        </span>
                        <h3 className="font-display text-base font-semibold text-[#0B132B] dark:text-white mt-0.5">
                          {career.title}
                        </h3>
                      </div>
                      {isGoal ? (
                        <span className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                          Active Goal
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300/85 mt-2 leading-relaxed">
                      {career.shortDescription}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-indigo-100/80 dark:border-indigo-400/15">
                    <div className="flex flex-wrap items-center gap-2">
                      {!isGoal ? (
                        <ActionButton
                          size="sm"
                          onClick={() => void selectPrimaryCareer(career.id)}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Set as Goal</span>
                        </ActionButton>
                      ) : (
                        <ActionButton
                          size="sm"
                          variant="secondary"
                          onClick={() => setActiveModule('roadmap')}
                        >
                          <span>View Roadmap</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </ActionButton>
                      )}
                      <ActionButton
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          openDiscoverWithCategory(career.broadCategory ?? null)
                        }
                      >
                        <span>Open in Discover</span>
                      </ActionButton>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleSaveCareer(career.id)}
                      aria-label={`Remove ${career.title} from saved careers`}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No saved careers yet"
            description="Bookmark any career inside Discover or the Career Constellation to compare and revisit it here anytime."
            actionLabel="Explore Career Constellation"
            onAction={() => setActiveModule('discover')}
          />
        )}
      </Panel>

      {/* Saved Opportunities */}
      <Panel className="p-5 sm:p-6">
        <SectionHeader
          meta={`${savedOpportunities.length} saved opportunit${savedOpportunities.length === 1 ? 'y' : 'ies'}`}
          title="Saved Opportunities & Applications"
          subtitle="Internships, scholarships, competitions, and roles you saved in Career Launchpad."
        />

        {savedOpportunities.length > 0 ? (
          <div className="mt-5 divide-y divide-indigo-100/80 dark:divide-indigo-400/15">
            {savedOpportunities.map((item) => {
              const safeItemUrl = sanitizeSafeHttpUrl(item.url);
              return (
                <div
                  key={item.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Briefcase className="w-4 h-4 text-indigo-500 dark:text-cyan-300 shrink-0" />
                      <span className="text-sm font-semibold text-[#0B132B] dark:text-white">
                        {item.roleTitle}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        at {item.company}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-indigo-100/80 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200">
                        {item.type} · {item.stage}
                      </span>
                    </div>
                    {item.notes ? (
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {item.notes}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {safeItemUrl ? (
                      <a
                        href={safeItemUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-700 dark:text-cyan-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
                      >
                        <span>Open Link</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : null}
                  <ActionButton
                    size="sm"
                    variant="secondary"
                    onClick={() => setActiveModule('launchpad')}
                  >
                    <span>Manage</span>
                  </ActionButton>
                  <button
                    type="button"
                    onClick={() => deleteApplication(item.id)}
                    aria-label={`Remove ${item.roleTitle}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No saved opportunities yet"
            description="Track internships, scholarships, competitions, or jobs inside Career Launchpad and they will automatically appear here."
            actionLabel="Go to Career Launchpad"
            onAction={() => setActiveModule('launchpad')}
          />
        )}
      </Panel>
    </div>
  );
}
