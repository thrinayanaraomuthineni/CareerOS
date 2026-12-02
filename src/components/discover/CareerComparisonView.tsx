import React, { useMemo } from 'react';
import { ArrowLeft, Plus, Target, X } from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import { ActionButton, EmptyState, Panel, SectionHeader } from '../ui/Primitives';

interface CareerComparisonViewProps {
  onBack: () => void;
  onViewDetails: (careerId: string) => void;
}

export function CareerComparisonView({
  onBack,
  onViewDetails,
}: CareerComparisonViewProps) {
  const {
    workspace,
    discoverEvaluations,
    toggleCompareCareer,
    clearCompareCareers,
    selectPrimaryCareer,
    isSaving,
  } = useCareerOS();

  const comparedIds = workspace.discoveryState?.comparedCareerIds ?? [];
  const primaryId = workspace.discoveryState?.primaryCareerId;

  const selectedEvaluations = useMemo(() => {
    return comparedIds
      .map((id) => discoverEvaluations.find((e) => e.career.id === id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [comparedIds, discoverEvaluations]);

  const availableToAdd = useMemo(
    () => discoverEvaluations.filter((e) => !comparedIds.includes(e.career.id)),
    [discoverEvaluations, comparedIds]
  );

  const handleQuickAdd = () => {
    const needed = 3 - comparedIds.length;
    availableToAdd.slice(0, Math.max(0, needed)).forEach((ev) => {
      toggleCompareCareer(ev.career.id);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B132B] dark:text-slate-400 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Explore Careers</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {selectedEvaluations.length < 3 && availableToAdd.length > 0 ? (
            <div>
              <label htmlFor="compare-add-select" className="sr-only">
                Add a career to compare
              </label>
              <select
                id="compare-add-select"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    toggleCompareCareer(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="h-9 px-3 text-xs rounded-lg bg-white border border-slate-200 text-[#0B132B] focus:outline-none focus:border-blue-600 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
              >
                <option value="">
                  + Add a career ({selectedEvaluations.length}/3)...
                </option>
                {availableToAdd.map((ev) => (
                  <option key={ev.career.id} value={ev.career.id}>
                    {ev.career.title} ({ev.career.domain})
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {selectedEvaluations.length > 0 ? (
            <ActionButton
              variant="ghost"
              size="sm"
              onClick={clearCompareCareers}
            >
              Clear All
            </ActionButton>
          ) : null}
        </div>
      </div>

      <Panel className="p-6">
        <SectionHeader
          title="Compare Careers Side by Side"
          subtitle="Pick up to three careers to compare what they do, what skills you learn, and beginner projects."
          action={
            selectedEvaluations.length < 2 ? (
              <ActionButton
                variant="primary"
                size="sm"
                onClick={handleQuickAdd}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Compare 3 Careers</span>
              </ActionButton>
            ) : null
          }
        />

        {selectedEvaluations.length === 0 ? (
          <EmptyState
            title="No careers added to compare yet"
            description="Pick careers from the dropdown above or open any career in Explore Careers and press Compare."
            actionLabel="Compare 3 Sample Careers"
            onAction={handleQuickAdd}
          />
        ) : (
          <div className="mt-6 overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3 pr-4 w-40 text-xs font-semibold text-slate-500 dark:text-slate-400 align-top">
                    Details
                  </th>
                  {selectedEvaluations.map((ev) => (
                    <th
                      key={ev.career.id}
                      className="py-3 px-4 align-top min-w-[200px]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {ev.career.domain}
                          </p>
                          <button
                            type="button"
                            onClick={() => onViewDetails(ev.career.id)}
                            className="mt-0.5 text-sm font-semibold text-[#0B132B] dark:text-white hover:text-blue-600 dark:hover:text-blue-400 text-left cursor-pointer font-display"
                          >
                            {ev.career.title}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCompareCareer(ev.career.id)}
                          aria-label={`Remove ${ev.career.title} from comparison`}
                          className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                <tr>
                  <th className="py-3.5 pr-4 font-medium text-slate-600 dark:text-slate-400 align-top">
                    What it is
                  </th>
                  {selectedEvaluations.map((ev) => (
                    <td
                      key={ev.career.id}
                      className="py-3.5 px-4 align-top text-slate-600 dark:text-slate-300 leading-relaxed"
                    >
                      {ev.career.shortDescription}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th className="py-3.5 pr-4 font-medium text-slate-600 dark:text-slate-400 align-top">
                    Skills needed
                  </th>
                  {selectedEvaluations.map((ev) => (
                    <td
                      key={ev.career.id}
                      className="py-3.5 px-4 align-top text-slate-700 dark:text-slate-300"
                    >
                      {ev.career.requiredTechnicalSkills
                        .map((s) => s.name)
                        .join(' · ')}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th className="py-3.5 pr-4 font-medium text-slate-600 dark:text-slate-400 align-top">
                    Starter project
                  </th>
                  {selectedEvaluations.map((ev) => (
                    <td
                      key={ev.career.id}
                      className="py-3.5 px-4 align-top text-slate-600 dark:text-slate-300 leading-relaxed"
                    >
                      {ev.career.suggestedBeginnerProjects[0]?.title}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th className="py-3.5 pr-4 font-medium text-slate-600 dark:text-slate-400 align-top">
                    Helpful background
                  </th>
                  {selectedEvaluations.map((ev) => (
                    <td
                      key={ev.career.id}
                      className="py-3.5 px-4 align-top text-slate-600 dark:text-slate-300"
                    >
                      {ev.career.relevantDegrees.slice(0, 3).join(', ')}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th className="py-4 pr-4 font-medium text-slate-600 dark:text-slate-400 align-middle">
                    Action
                  </th>
                  {selectedEvaluations.map((ev) => {
                    const isPrimary = primaryId === ev.career.id;
                    return (
                      <td key={ev.career.id} className="py-4 px-4 align-middle">
                        <div className="flex flex-wrap gap-2">
                          <ActionButton
                            variant={isPrimary ? 'secondary' : 'primary'}
                            size="sm"
                            disabled={isSaving}
                            onClick={() =>
                              void selectPrimaryCareer(ev.career.id)
                            }
                          >
                            <Target className="w-3.5 h-3.5" />
                            <span>
                              {isPrimary ? 'My Goal' : 'Choose Goal'}
                            </span>
                          </ActionButton>
                          <ActionButton
                            variant="ghost"
                            size="sm"
                            onClick={() => onViewDetails(ev.career.id)}
                          >
                            Details
                          </ActionButton>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
