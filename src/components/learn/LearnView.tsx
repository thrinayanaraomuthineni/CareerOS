import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  Plus,
} from 'lucide-react';
import { motion } from 'motion/react';
import { getResourcesForSkill } from '../../data/learningResources';
import { useCareerOS } from '../../context/CareerOSContext';
import { ActionButton, Panel, ProgressBar } from '../ui/Primitives';

export function LearnView() {
  const {
    workspace,
    primaryCareer,
    dashboardSummary,
    addKnownSkill,
    toggleLearningActivity,
    setActiveModule,
  } = useCareerOS();

  const [newSkillDraft, setNewSkillDraft] = useState('');

  const knownSkillNames = useMemo(() => {
    const names = new Set<string>();
    workspace.studentProfile.currentSkills.forEach((s) => names.add(s));
    workspace.skills
      .filter(
        (s) =>
          s.source !== 'discover-gap' &&
          !(workspace.studentProfile.onboardingCompleted && s.source === 'illustrative') &&
          s.proficiency > 0
      )
      .forEach((s) => names.add(s.name));
    return Array.from(names);
  }, [workspace.studentProfile, workspace.skills]);

  const knownLowerSet = useMemo(
    () => knownSkillNames.map((s) => s.toLowerCase()),
    [knownSkillNames]
  );

  const careerSkillsStatus = useMemo(() => {
    if (!primaryCareer) return [];
    return primaryCareer.requiredTechnicalSkills.map((req) => {
      const aliases = [req.name.toLowerCase(), ...req.aliases.map((a) => a.toLowerCase())];
      const knows = knownLowerSet.some((userSkill) =>
        aliases.some(
          (alias) =>
            userSkill === alias ||
            userSkill.includes(alias) ||
            alias.includes(userSkill)
        )
      );
      const resources = getResourcesForSkill(req.name, primaryCareer.domain);
      return {
        req,
        knows,
        resources,
      };
    });
  }, [primaryCareer, knownLowerSet]);

  const skillsToLearnNext = careerSkillsStatus.filter((s) => !s.knows);
  const skillsAlreadyAligned = careerSkillsStatus.filter((s) => s.knows);

  const completedActivityIds = useMemo(
    () =>
      new Set(
        workspace.learningProgress
          .filter((item) => item.completed || item.completionPercent >= 100)
          .map((item) => item.id)
      ),
    [workspace.learningProgress]
  );

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillDraft.trim()) return;
    addKnownSkill(newSkillDraft);
    setNewSkillDraft('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
            Learn & Skills
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300">
            {primaryCareer
              ? `Build the skills you need for ${primaryCareer.title} with free beginner resources.`
              : 'Track skills you already know and pick a career to see what to learn next.'}
          </p>
        </div>

        {!primaryCareer ? (
          <ActionButton
            variant="primary"
            size="sm"
            onClick={() => setActiveModule('discover')}
          >
            <Compass className="w-4 h-4" />
            <span>Choose a Career</span>
          </ActionButton>
        ) : null}
      </div>

      {/* Learning Progress Summary */}
      <Panel className="p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
            Your Learning Progress
          </p>
          <p className="text-sm font-mono tabular-nums font-semibold text-violet-700 dark:text-violet-400">
            {dashboardSummary.learningPercent}% · {knownSkillNames.length} skill
            {knownSkillNames.length === 1 ? '' : 's'} known ·{' '}
            {dashboardSummary.learningActivitiesCompleted} completed
          </p>
        </div>
        <div className="mt-3">
          <ProgressBar
            value={dashboardSummary.learningPercent}
            tone="violet"
            label={`Learning progress ${dashboardSummary.learningPercent} percent`}
          />
        </div>
      </Panel>

      {/* Skills You Already Know + Quick Add */}
      <Panel className="p-6">
        <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
          Skills You Already Know
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Add any skill you have practiced in school, tutorials, or projects. This updates your profile and career plan.
        </p>

        <form onSubmit={handleAddSkill} className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <label htmlFor="learn-add-skill-input" className="sr-only">
            Add a skill you know
          </label>
          <input
            id="learn-add-skill-input"
            type="text"
            value={newSkillDraft}
            onChange={(e) => setNewSkillDraft(e.target.value)}
            placeholder="Add a skill (e.g., Python, HTML, Figma, Excel)..."
            className="flex-1 h-10 px-3.5 text-sm rounded-lg bg-slate-50 border border-slate-200 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
          />
          <ActionButton type="submit" variant="primary" size="sm">
            <Plus className="w-4 h-4" />
            <span>Add Skill</span>
          </ActionButton>
        </form>

        <div className="mt-4">
          {knownSkillNames.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {knownSkillNames.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 text-[#0B132B] dark:bg-slate-800 dark:text-slate-200"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{skill}</span>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No skills added yet. Add your first skill above or check off a lesson below.
            </p>
          )}
        </div>
      </Panel>

      {/* Career-Connected Skills to Learn Next & Free Resources */}
      {primaryCareer ? (
        <>
          <Panel className="p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
                  Skills to Learn Next for {primaryCareer.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Check off beginner practice activities as you complete them. All links go to real, free learning platforms.
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {skillsAlreadyAligned.length}/{careerSkillsStatus.length} started
              </span>
            </div>

            <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
              {(skillsToLearnNext.length > 0
                ? [...skillsToLearnNext, ...skillsAlreadyAligned]
                : careerSkillsStatus
              ).map(({ req, knows, resources }) => {
                const activityId = `learn_${primaryCareer.id}_${req.name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '_')}`;
                const isActivityDone = completedActivityIds.has(activityId);

                return (
                  <div key={req.name} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2.5">
                          <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white">
                            {req.name}
                          </h3>
                          <span
                            className={`text-xs font-medium ${
                              knows
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-blue-700 dark:text-blue-400'
                            }`}
                          >
                            {knows ? 'Already in your skills' : 'Learn next'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {req.whyItMatters}
                        </p>
                      </div>

                      {!knows ? (
                        <ActionButton
                          variant="secondary"
                          size="sm"
                          onClick={() => addKnownSkill(req.name)}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>I Know This</span>
                        </ActionButton>
                      ) : null}
                    </div>

                    {/* Beginner Activity Checkbox */}
                    <label className="flex items-start gap-2.5 text-sm cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={isActivityDone}
                        onChange={() =>
                          toggleLearningActivity({
                            id: activityId,
                            skillName: req.name,
                            moduleTitle: req.suggestedLearningActivity,
                            platform: resources[0]?.platform,
                            resourceUrl: resources[0]?.url,
                          })
                        }
                        className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer shrink-0"
                      />
                      <span
                        className={`text-xs sm:text-sm leading-relaxed ${
                          isActivityDone
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <strong className="font-medium">Practice activity:</strong>{' '}
                        {req.suggestedLearningActivity}
                      </span>
                    </label>

                    {/* Real Free Platform Links */}
                    <div className="pl-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        Free platform:
                      </span>
                      {resources.map((res) => (
                        <a
                          key={res.id}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline"
                        >
                          <span>
                            {res.platform} — {res.title}
                          </span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </>
      ) : (
        <Panel className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                Want a skill checklist for your dream career?
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Pick a career in Discover and Learn will show you the exact beginner skills and free resources to start with.
              </p>
            </div>
          </div>
          <ActionButton
            variant="primary"
            size="sm"
            onClick={() => setActiveModule('discover')}
            className="shrink-0"
          >
            <span>Explore Careers</span>
            <ArrowRight className="w-4 h-4" />
          </ActionButton>
        </Panel>
      )}
    </motion.div>
  );
}
