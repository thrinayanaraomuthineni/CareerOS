import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import type { SkillCategory } from '../../types/domain';
import {
  ActionButton,
  EmptyState,
  Panel,
  ProgressBar,
  SectionHeader,
} from '../ui/Primitives';

export function SkillIntelligenceCard() {
  const { workspace, setActiveModule, openOnboarding } = useCareerOS();
  const { skills, studentProfile } = workspace;

  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>(
    'All'
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(skills.map((s) => s.category)));
    return ['All', ...unique] as Array<'All' | SkillCategory>;
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (selectedCategory === 'All') return skills;
    return skills.filter((s) => s.category === selectedCategory);
  }, [skills, selectedCategory]);

  return (
    <Panel className="p-6" aria-labelledby="skill-intelligence-heading">
      <SectionHeader
        id="skill-intelligence-heading"
        meta={
          studentProfile.onboardingCompleted
            ? `${skills.length} tracked skills · Syncs with Learn & Upskill module`
            : 'Illustrative skill matrix · Updates automatically from onboarding & learning'
        }
        title="Skill Intelligence"
        subtitle="Track current proficiencies and verify progress as you complete courses and portfolio projects."
        action={
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => setActiveModule('learn')}
          >
            <span>Learn & Upskill</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </ActionButton>
        }
      />

      {/* Interactive segmented filter bar */}
      {categories.length > 2 ? (
        <div
          className="mt-4 inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100/90 dark:bg-slate-800/80"
          role="group"
          aria-label="Filter skills by category"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#0B132B] shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-[#0B132B] dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      ) : null}

      {filteredSkills.length === 0 ? (
        <EmptyState
          title="No skills recorded in this category"
          description="Add your technical, analytical, or product skills in your student profile to populate Skill Intelligence."
          actionLabel="Update Skills in Profile"
          onAction={openOnboarding}
        />
      ) : (
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          {filteredSkills.map((skill) => {
            const barTone =
              skill.proficiency >= 75
                ? 'emerald'
                : skill.proficiency >= 50
                ? 'blue'
                : 'amber';

            return (
              <div
                key={skill.id}
                className="py-3 border-b border-slate-100 dark:border-slate-800/80 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#0B132B] dark:text-slate-100 truncate">
                      {skill.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {skill.category} · {skill.level}
                      {skill.source === 'illustrative'
                        ? ' · Illustrative'
                        : skill.source === 'discover-gap'
                        ? ` · Target gap (${skill.targetProficiency ?? 75}% goal)`
                        : ' · Profile baseline'}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#0B132B] dark:text-slate-100 shrink-0">
                    {skill.proficiency}%
                  </span>
                </div>
                <ProgressBar
                  value={skill.proficiency}
                  tone={
                    skill.source === 'illustrative'
                      ? 'slate'
                      : skill.source === 'discover-gap'
                      ? 'amber'
                      : barTone
                  }
                  label={`${skill.name} ${skill.proficiency} percent`}
                />
              </div>
            );
          })}
        </div>
      )}
    </Panel>
  );
}
