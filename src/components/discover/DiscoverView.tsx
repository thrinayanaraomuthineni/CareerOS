import React, { useMemo, useState } from 'react';
import { Scale, Search, Sparkles, UserPen } from 'lucide-react';
import { motion } from 'motion/react';
import { ALL_CAREER_DOMAINS } from '../../data/careerCatalog';
import { useCareerOS } from '../../context/CareerOSContext';
import { filterAndSortEvaluations } from '../../domain/discoverEngine';
import type { CareerDomainName } from '../../types/domain';
import { ActionButton, EmptyState, Panel } from '../ui/Primitives';
import { CareerCard } from './CareerCard';
import { CareerComparisonView } from './CareerComparisonView';
import { CareerDetailView } from './CareerDetailView';

type DiscoverSubView = 'explorer' | 'detail' | 'compare';

export function DiscoverView() {
  const {
    workspace,
    isLoading,
    discoverEvaluations,
    openOnboarding,
    searchQuery,
    setSearchQuery,
  } = useCareerOS();

  const [subView, setSubView] = useState<DiscoverSubView>('explorer');
  const [selectedCareerId, setSelectedCareerId] = useState<string | null>(null);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | 'Saved' | CareerDomainName
  >('All');

  const savedIds = workspace.discoveryState?.savedCareerIds ?? [];
  const comparedIds = workspace.discoveryState?.comparedCareerIds ?? [];
  const primaryCareerId = workspace.discoveryState?.primaryCareerId ?? null;
  const isOnboarded = workspace.studentProfile.onboardingCompleted;

  const topRecommended = useMemo(
    () => (isOnboarded ? discoverEvaluations.slice(0, 3) : []),
    [discoverEvaluations, isOnboarded]
  );

  const filteredCareers = useMemo(
    () =>
      filterAndSortEvaluations(discoverEvaluations, {
        search: localSearch,
        domain: selectedCategory,
        skillQuery: '',
        sortBy: isOnboarded ? 'compatibility' : 'title',
        savedCareerIds: savedIds,
      }),
    [discoverEvaluations, localSearch, selectedCategory, savedIds, isOnboarded]
  );

  const activeDetailEvaluation = useMemo(() => {
    if (!selectedCareerId) return null;
    return (
      discoverEvaluations.find((e) => e.career.id === selectedCareerId) ?? null
    );
  }, [selectedCareerId, discoverEvaluations]);

  const handleOpenCareerDetail = (careerId: string) => {
    setSelectedCareerId(careerId);
    setSubView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse" aria-label="Loading careers">
        <div className="h-16 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div
              key={idx}
              className="h-20 rounded-xl bg-slate-200/70 dark:bg-slate-800/70"
            />
          ))}
        </div>
      </div>
    );
  }

  if (subView === 'detail' && activeDetailEvaluation) {
    return (
      <CareerDetailView
        evaluation={activeDetailEvaluation}
        onBack={() => setSubView('explorer')}
        onOpenComparison={() => setSubView('compare')}
      />
    );
  }

  if (subView === 'compare') {
    return (
      <CareerComparisonView
        onBack={() => setSubView('explorer')}
        onViewDetails={handleOpenCareerDetail}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Simple Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
            Explore Careers
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300">
            Find a career that interests you.
          </p>
        </div>

        <ActionButton
          variant="secondary"
          size="sm"
          onClick={() => setSubView('compare')}
          className="self-start sm:self-auto"
        >
          <Scale className="w-4 h-4" />
          <span>
            Compare Careers
            {comparedIds.length > 0 ? ` (${comparedIds.length})` : ''}
          </span>
        </ActionButton>
      </div>

      {/* Recommendations section: Honest prompt if profile incomplete, clean top-3 if complete */}
      {!isOnboarded ? (
        <Panel className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-blue-50/40 border-blue-200/80 dark:bg-blue-950/20 dark:border-blue-900/60">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                Want personal career suggestions?
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Complete your profile first so we can suggest careers that match your interests and skills.
              </p>
            </div>
          </div>
          <ActionButton
            variant="primary"
            size="sm"
            onClick={openOnboarding}
            className="shrink-0 self-start sm:self-center"
          >
            <UserPen className="w-4 h-4" />
            <span>Complete My Profile</span>
          </ActionButton>
        </Panel>
      ) : (
        <section aria-labelledby="recommended-for-you-heading" className="space-y-3">
          <div>
            <h2
              id="recommended-for-you-heading"
              className="text-sm font-semibold text-[#0B132B] dark:text-white font-display"
            >
              Suggested for You
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Based on your saved interests, studies, and skills. Click any career to learn more.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {topRecommended.map((ev) => (
              <CareerCard
                key={ev.career.id}
                career={ev.career}
                isSaved={savedIds.includes(ev.career.id)}
                isPrimary={primaryCareerId === ev.career.id}
                onSelect={handleOpenCareerDetail}
              />
            ))}
          </div>
        </section>
      )}

      {/* Search & Simple Category Filters */}
      <section aria-labelledby="all-careers-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2
            id="all-careers-heading"
            className="text-sm font-semibold text-[#0B132B] dark:text-white font-display"
          >
            All Careers{' '}
            <span className="font-mono tabular-nums font-normal text-slate-400">
              ({filteredCareers.length})
            </span>
          </h2>

          <div className="relative w-full sm:w-80">
            <label htmlFor="discover-career-search" className="sr-only">
              Search careers
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="discover-career-search"
              type="search"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                if (searchQuery) setSearchQuery('');
              }}
              placeholder="Search careers (e.g., UX Designer, AI)..."
              className="w-full h-10 pl-10 pr-3.5 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 dark:bg-[#111827] dark:border-slate-800 dark:text-white"
            />
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter careers by category"
        >
          {(['All', 'Saved', ...ALL_CAREER_DOMAINS] as const).map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-[#0B132B] dark:bg-[#111827] dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-100'
                }`}
              >
                {category === 'Saved'
                  ? `Saved (${savedIds.length})`
                  : category}
              </button>
            );
          })}
        </div>

        {/* Clean Compact Career Name Grid */}
        {filteredCareers.length === 0 ? (
          <Panel className="p-6">
            <EmptyState
              title={
                selectedCategory === 'Saved'
                  ? 'No saved careers yet'
                  : 'No careers found'
              }
              description={
                selectedCategory === 'Saved'
                  ? 'Click any career to read about it and press "Save Career" to keep it in your list.'
                  : 'Try another search word or choose "All" categories.'
              }
              actionLabel="Show All Careers"
              onAction={() => {
                setLocalSearch('');
                setSelectedCategory('All');
              }}
            />
          </Panel>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredCareers.map((ev) => (
              <CareerCard
                key={ev.career.id}
                career={ev.career}
                isSaved={savedIds.includes(ev.career.id)}
                isPrimary={primaryCareerId === ev.career.id}
                onSelect={handleOpenCareerDetail}
              />
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
}
