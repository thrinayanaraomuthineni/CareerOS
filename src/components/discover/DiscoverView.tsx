import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  ChevronRight,
  Cpu,
  FlaskConical,
  HeartPulse,
  LayoutGrid,
  Orbit,
  Palette,
  Scale,
  Search,
  Video,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  BROAD_CAREER_CATEGORIES,
  getBroadCategoryMeta,
  getCareersByBroadCategory,
} from '../../data/careerCatalog';
import { useCareerOS } from '../../context/CareerOSContext';
import { findCategoryForCareerId } from '../../domain/constellationEngine';
import { filterAndSortEvaluations } from '../../domain/discoverEngine';
import { getEducationStageProfile } from '../../domain/educationHelper';
import type { BroadCareerCategoryId } from '../../types/domain';
import { ActionButton, EmptyState, Panel } from '../ui/Primitives';
import { CareerCard } from './CareerCard';
import { CareerComparisonView } from './CareerComparisonView';
import { CareerConstellation } from './CareerConstellation';
import { CareerDetailView } from './CareerDetailView';

type DiscoverSubView = 'explorer' | 'detail' | 'compare';
type DiscoverViewMode = 'constellation' | 'grid';

const CATEGORY_ICONS: Record<
  BroadCareerCategoryId,
  React.ComponentType<{ className?: string }>
> = {
  science: FlaskConical,
  healthcare: HeartPulse,
  commerce: Briefcase,
  arts: Scale,
  design: Palette,
  engineering: Wrench,
  technology: Cpu,
  vocational: Video,
};

const CATEGORY_ICON_STYLES: Record<BroadCareerCategoryId, string> = {
  science: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  healthcare: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  commerce: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  arts: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
  design: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  engineering: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300',
  technology: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  vocational: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
};

const INITIAL_VISIBLE_COUNT = 6;

export function DiscoverView() {
  const {
    workspace,
    isLoading,
    discoverEvaluations,
    searchQuery,
    setSearchQuery,
    pendingConstellationCategory,
    clearPendingConstellationCategory,
    selectPrimaryCareer,
    toggleSaveCareer,
    toggleCompareCareer,
  } = useCareerOS();

  const [subView, setSubView] = useState<DiscoverSubView>('explorer');
  const [viewMode, setViewMode] = useState<DiscoverViewMode>('constellation');
  const [selectedCareerId, setSelectedCareerId] = useState<string | null>(null);
  const [selectedPlanetId, setSelectedPlanetId] = useState<string | null>(null);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [selectedBroadCategory, setSelectedBroadCategory] = useState<
    BroadCareerCategoryId | null
  >(null);
  const [selectedSubArea, setSelectedSubArea] = useState<string>('All');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [showAllInList, setShowAllInList] = useState(false);

  // Sync external jump requests from the Overview Constellation preview
  useEffect(() => {
    if (pendingConstellationCategory) {
      setSelectedBroadCategory(pendingConstellationCategory);
      setSelectedPlanetId(null);
      setSelectedSubArea('All');
      setShowSavedOnly(false);
      setLocalSearch('');
      setViewMode('constellation');
      setSubView('explorer');
      clearPendingConstellationCategory();
    }
  }, [pendingConstellationCategory, clearPendingConstellationCategory]);

  // Sync global TopNav search query into Discover search
  useEffect(() => {
    if (searchQuery && searchQuery !== localSearch) {
      setLocalSearch(searchQuery);
    }
  }, [searchQuery]);

  const savedIds = workspace.discoveryState?.savedCareerIds ?? [];
  const comparedIds = workspace.discoveryState?.comparedCareerIds ?? [];
  const primaryCareerId = workspace.discoveryState?.primaryCareerId ?? null;
  const isOnboarded = workspace.studentProfile.onboardingCompleted;
  const eduProfile = getEducationStageProfile(workspace.studentProfile.academicYear);

  const topRecommended = useMemo(
    () => (isOnboarded ? discoverEvaluations.slice(0, 3) : []),
    [discoverEvaluations, isOnboarded]
  );

  const isSearchingOrSaved = localSearch.trim().length > 0 || showSavedOnly;
  const showingGridCareerList =
    viewMode === 'grid' && (Boolean(selectedBroadCategory) || isSearchingOrSaved);

  const filteredCareers = useMemo(() => {
    if (!isSearchingOrSaved && !showingGridCareerList) return [];
    return filterAndSortEvaluations(discoverEvaluations, {
      search: localSearch,
      domain: showSavedOnly ? 'Saved' : 'All',
      broadCategory: isSearchingOrSaved ? 'All' : selectedBroadCategory ?? 'All',
      subArea: isSearchingOrSaved ? 'All' : selectedSubArea,
      skillQuery: '',
      sortBy: isOnboarded ? 'compatibility' : 'title',
      savedCareerIds: savedIds,
    });
  }, [
    isSearchingOrSaved,
    showingGridCareerList,
    discoverEvaluations,
    localSearch,
    showSavedOnly,
    selectedBroadCategory,
    selectedSubArea,
    isOnboarded,
    savedIds,
  ]);

  const visibleCareers = showAllInList
    ? filteredCareers
    : filteredCareers.slice(0, INITIAL_VISIBLE_COUNT);

  const activeCategoryMeta = selectedBroadCategory
    ? getBroadCategoryMeta(selectedBroadCategory)
    : null;

  const activeDetailEvaluation = useMemo(() => {
    if (!selectedCareerId) return null;
    return (
      discoverEvaluations.find((e) => e.career.id === selectedCareerId) ?? null
    );
  }, [selectedCareerId, discoverEvaluations]);

  const handleOpenCareerDetail = (careerId: string) => {
    // Remember the constellation realm & planet so returning preserves focus
    const cat = findCategoryForCareerId(careerId);
    if (cat && !selectedBroadCategory) {
      setSelectedBroadCategory(cat);
    }
    setSelectedPlanetId(careerId);
    setSelectedCareerId(careerId);
    setSubView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (categoryId: BroadCareerCategoryId) => {
    setSelectedBroadCategory(categoryId);
    setSelectedPlanetId(null);
    setSelectedSubArea('All');
    setShowSavedOnly(false);
    setShowAllInList(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToCategories = () => {
    setSelectedBroadCategory(null);
    setSelectedPlanetId(null);
    setSelectedSubArea('All');
    setShowSavedOnly(false);
    setLocalSearch('');
    setShowAllInList(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse" aria-label="Loading careers">
        <div className="h-16 rounded-xl bg-indigo-200/40 dark:bg-indigo-950/50" />
        <div className="h-[440px] rounded-2xl bg-indigo-200/40 dark:bg-indigo-950/50" />
      </div>
    );
  }

  if (subView === 'detail' && activeDetailEvaluation) {
    return (
      <CareerDetailView
        evaluation={activeDetailEvaluation}
        onBack={() => setSubView('explorer')}
        onOpenComparison={() => setSubView('compare')}
        onSelectRelatedCareer={handleOpenCareerDetail}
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
      {/* Header + View Switcher + Saved/Compare Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0D1229] dark:text-white font-display">
            Explore Careers
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-slate-600 dark:text-[#A5B1D4]">
            Navigate the Career Constellation across 8 realms — click any hub to explore orbiting careers and specialisations, or switch to Grid View anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto shrink-0">
          {/* Constellation / Grid Toggle */}
          <div
            role="group"
            aria-label="Career view mode"
            className="inline-flex items-center p-1 rounded-xl bg-indigo-50/80 dark:bg-[#0D132B] border border-indigo-200/70 dark:border-indigo-500/25"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'constellation'}
              onClick={() => {
                setViewMode('constellation');
                setShowSavedOnly(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                viewMode === 'constellation'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-[#A5B1D4] hover:text-indigo-700 dark:hover:text-white'
              }`}
            >
              <Orbit className="w-3.5 h-3.5" />
              <span>Constellation</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-[#A5B1D4] hover:text-indigo-700 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid View</span>
            </button>
          </div>

          <ActionButton
            variant={showSavedOnly ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => {
              setShowSavedOnly((prev) => !prev);
              setShowAllInList(false);
            }}
          >
            <Bookmark className="w-4 h-4" />
            <span>Saved ({savedIds.length})</span>
          </ActionButton>

          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => setSubView('compare')}
          >
            <Scale className="w-4 h-4" />
            <span>
              Compare
              {comparedIds.length > 0 ? ` (${comparedIds.length})` : ''}
            </span>
          </ActionButton>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-xl">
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
            setShowAllInList(false);
            if (searchQuery) setSearchQuery('');
          }}
          placeholder="Search any career (e.g., Surgeon, Doctor, Architect, Chartered Accountant, Lawyer, AI)..."
          className="w-full h-11 pl-10 pr-4 text-sm rounded-xl bg-white/95 border border-indigo-200/80 text-[#0D1229] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:bg-[#0D132B]/90 dark:border-indigo-500/25 dark:text-white shadow-sm"
        />
      </div>

      {/* ACTIVE SEARCH OR SAVED RESULTS */}
      {isSearchingOrSaved ? (
        <section aria-labelledby="filtered-careers-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBackToCategories}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800 dark:text-indigo-300 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>
                Back to {viewMode === 'constellation' ? 'Constellation' : 'All Career Areas'}
              </span>
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B1D4]">
              {filteredCareers.length} career{filteredCareers.length === 1 ? '' : 's'}
            </span>
          </div>

          <h2
            id="filtered-careers-heading"
            className="text-lg font-bold tracking-tight text-[#0D1229] dark:text-white font-display"
          >
            {showSavedOnly
              ? 'Saved Careers'
              : `Search results for “${localSearch.trim()}”`}
          </h2>

          {filteredCareers.length === 0 ? (
            <Panel className="p-6">
              <EmptyState
                title={
                  showSavedOnly
                    ? 'No saved careers yet'
                    : 'No matching careers found'
                }
                description={
                  showSavedOnly
                    ? 'Open any career to learn about it and click "Save" to keep it here.'
                    : 'Try another search word or return to the Career Constellation to explore all 8 realms.'
                }
                actionLabel="Return to Career Constellation"
                onAction={handleBackToCategories}
              />
            </Panel>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {visibleCareers.map((ev) => (
                  <CareerCard
                    key={ev.career.id}
                    career={ev.career}
                    isSaved={savedIds.includes(ev.career.id)}
                    isPrimary={primaryCareerId === ev.career.id}
                    onSelect={handleOpenCareerDetail}
                  />
                ))}
              </div>
              {filteredCareers.length > INITIAL_VISIBLE_COUNT ? (
                <div className="pt-2 flex justify-center">
                  <ActionButton
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowAllInList((prev) => !prev)}
                  >
                    {showAllInList
                      ? 'Show Fewer Careers'
                      : `Explore More (${filteredCareers.length - INITIAL_VISIBLE_COUNT} more)`}
                  </ActionButton>
                </div>
              ) : null}
            </>
          )}
        </section>
      ) : viewMode === 'constellation' ? (
        /* CONSTELLATION MODE (Default Signature Experience) */
        <div className="space-y-6">
          <CareerConstellation
            selectedCategory={selectedBroadCategory}
            selectedPlanetId={selectedPlanetId}
            primaryCareerId={primaryCareerId}
            savedCareerIds={savedIds}
            comparedCareerIds={comparedIds}
            onSelectCategory={setSelectedBroadCategory}
            onSelectPlanet={setSelectedPlanetId}
            onOpenCareerDetail={handleOpenCareerDetail}
            onSelectPrimaryGoal={(careerId) => {
              void selectPrimaryCareer(careerId);
            }}
            onToggleSaveCareer={(careerId) => {
              void toggleSaveCareer(careerId);
            }}
            onToggleCompareCareer={toggleCompareCareer}
          />

          {/* Personalized Suggested Possibilities (shown quietly below constellation once onboarded) */}
          {isOnboarded && topRecommended.length > 0 ? (
            <section aria-labelledby="recommended-for-you-heading" className="space-y-3">
              <div>
                <h2
                  id="recommended-for-you-heading"
                  className="text-sm font-semibold text-[#0D1229] dark:text-white font-display"
                >
                  Suggested Possibilities for Your Profile
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#A5B1D4] mt-0.5">
                  {eduProfile.discoverHint}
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
          ) : null}
        </div>
      ) : !showingGridCareerList ? (
        /* GRID VIEW STEP 1: 8 Broad Career Areas */
        <div className="space-y-6">
          {isOnboarded && topRecommended.length > 0 ? (
            <section aria-labelledby="recommended-grid-heading" className="space-y-3">
              <div>
                <h2
                  id="recommended-grid-heading"
                  className="text-sm font-semibold text-[#0D1229] dark:text-white font-display"
                >
                  Suggested Possibilities for You
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#A5B1D4] mt-0.5">
                  {eduProfile.discoverHint}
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
          ) : null}

          <section aria-labelledby="career-areas-heading" className="space-y-3.5">
            <div>
              <h2
                id="career-areas-heading"
                className="text-base font-semibold text-[#0D1229] dark:text-white font-display"
              >
                Choose a Career Area
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-[#A5B1D4] mt-0.5">
                Pick any field to browse careers inside it at your own pace.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {BROAD_CAREER_CATEGORIES.map((category) => {
                const Icon = CATEGORY_ICONS[category.id];
                const count = getCareersByBroadCategory(category.id).length;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => handleSelectCategory(category.id)}
                    className="group text-left rounded-2xl bg-white/95 dark:bg-[#0D132B]/90 border border-indigo-200/70 dark:border-indigo-500/20 hover:border-indigo-400 dark:hover:border-indigo-400/60 p-5 shadow-sm transition-all duration-150 cursor-pointer flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${CATEGORY_ICON_STYLES[category.id]}`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-[#A5B1D4]">
                          {count} paths
                        </span>
                      </div>
                      <div>
                        <h3 className="text-[15px] font-semibold tracking-tight text-[#0D1229] dark:text-white group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors font-display">
                          {category.label}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 dark:text-[#A5B1D4] leading-relaxed">
                          {category.shortTagline}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs font-medium text-indigo-600 dark:text-indigo-300 pt-1">
                      <span>Explore area</span>
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        /* GRID VIEW STEP 2: Focused Category Career List */
        <section aria-labelledby="step2-careers-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBackToCategories}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800 dark:text-indigo-300 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Career Areas</span>
            </button>

            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B1D4]">
              {filteredCareers.length} career
              {filteredCareers.length === 1 ? '' : 's'}
            </span>
          </div>

          {activeCategoryMeta ? (
            <div>
              <h2
                id="step2-careers-heading"
                className="text-lg font-bold tracking-tight text-[#0D1229] dark:text-white font-display"
              >
                {activeCategoryMeta.label}
              </h2>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-[#A5B1D4]">
                {activeCategoryMeta.shortTagline}. Click any career to see its full guide.
              </p>
            </div>
          ) : null}

          {activeCategoryMeta && activeCategoryMeta.subAreas.length > 0 ? (
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter by sub-area"
            >
              {(['All', ...activeCategoryMeta.subAreas] as const).map((sub) => {
                const active = selectedSubArea === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedSubArea(sub);
                      setShowAllInList(false);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-200'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 dark:bg-[#0D132B] dark:border-indigo-500/20 dark:text-[#A5B1D4] dark:hover:text-white'
                    }`}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {visibleCareers.map((ev) => (
              <CareerCard
                key={ev.career.id}
                career={ev.career}
                isSaved={savedIds.includes(ev.career.id)}
                isPrimary={primaryCareerId === ev.career.id}
                onSelect={handleOpenCareerDetail}
              />
            ))}
          </div>

          {filteredCareers.length > INITIAL_VISIBLE_COUNT ? (
            <div className="pt-2 flex justify-center">
              <ActionButton
                variant="secondary"
                size="sm"
                onClick={() => setShowAllInList((prev) => !prev)}
              >
                {showAllInList
                  ? 'Show Fewer Careers'
                  : `Explore More (${filteredCareers.length - INITIAL_VISIBLE_COUNT} more)`}
              </ActionButton>
            </div>
          ) : null}
        </section>
      )}
    </motion.div>
  );
}
