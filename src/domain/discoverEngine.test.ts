import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_CAREER_DOMAINS, CAREER_CATALOG } from '../data/careerCatalog';
import { createInitialWorkspace } from '../services/seedData';
import type { StudentProfileInput } from '../types/domain';
import {
  buildCareerTwinComparison,
  syncProfileIntoWorkspace,
} from './careerEngine';
import {
  evaluateAllCareers,
  evaluateCareerCompatibility,
  filterAndSortEvaluations,
  SCORE_WEIGHTS,
  selectPrimaryCareerInWorkspace,
  summarizeDomains,
  toggleSavedCareerInWorkspace,
  transferSkillGapsToWorkspace,
} from './discoverEngine';

test('career catalog covers all 8 required domains and 34 distinct structured careers', () => {
  assert.equal(ALL_CAREER_DOMAINS.length, 8);
  assert.equal(CAREER_CATALOG.length, 34);

  const ids = new Set(CAREER_CATALOG.map((c) => c.id));
  assert.equal(ids.size, CAREER_CATALOG.length);

  for (const domain of ALL_CAREER_DOMAINS) {
    const count = CAREER_CATALOG.filter((c) => c.domain === domain).length;
    assert.ok(count >= 3, `Expected at least 3 careers in ${domain}, got ${count}`);
  }

  for (const career of CAREER_CATALOG) {
    assert.ok(career.requiredTechnicalSkills.length >= 5);
    assert.ok(career.requiredSoftSkills.length >= 3);
    assert.ok(career.suggestedBeginnerProjects.length >= 2);
    assert.ok(career.careerProgression.length >= 4);
    assert.equal(
      career.marketContext.datasetLabel,
      'Curated CareerOS Reference Dataset (Non-Live Estimate)'
    );
  }
});

test('scoring weights sum to 100% exactly (35/25/15/15/10)', () => {
  const sum =
    SCORE_WEIGHTS.skillAlignment +
    SCORE_WEIGHTS.interestAlignment +
    SCORE_WEIGHTS.academicAlignment +
    SCORE_WEIGHTS.careerGoalAlignment +
    SCORE_WEIGHTS.learningCapacityAlignment;
  assert.equal(Number(sum.toFixed(2)), 1.0);
});

test('incomplete profile clearly communicates low confidence and illustrative baseline', () => {
  const initial = createInitialWorkspace();
  const evaluations = evaluateAllCareers(initial.studentProfile, initial.skills);
  assert.equal(evaluations.length, 34);
  assert.equal(evaluations[0].isIllustrativeBaseline, true);
  assert.equal(evaluations[0].confidenceLevel, 'Low');
});

test('compatibility engine evaluates non-SWE domains fairly without default bias', () => {
  const initial = createInitialWorkspace();

  // UX / Product Design student
  const uxInput: StudentProfileInput = {
    name: 'Elena Park',
    college: 'Rhode Island School of Design',
    degree: 'B.F.A. Interaction Design',
    academicYear: 'Junior (Year 3)',
    currentSkills: ['Figma', 'User Research', 'Design Systems', 'Accessibility', 'CSS'],
    interests: ['Design Systems', 'Interfaces', 'User Research', 'Accessibility'],
    preferredCareerDomains: ['UX & Product Design'],
    careerGoals: 'Become a Product Designer crafting accessible design systems and intuitive user workflows.',
    preferredLearningStyle: 'Project-Based Building',
    availableStudyHoursPerWeek: 12,
    location: 'Providence, RI',
  };

  const uxWorkspace = syncProfileIntoWorkspace(initial, uxInput);
  const uxEvals = evaluateAllCareers(uxWorkspace.studentProfile, uxWorkspace.skills);
  const uxDomains = summarizeDomains(uxEvals);

  assert.equal(uxEvals[0].career.domain, 'UX & Product Design');
  assert.equal(uxDomains[0].domain, 'UX & Product Design');
  assert.equal(uxEvals[0].confidenceLevel, 'High');

  // Cybersecurity student
  const secInput: StudentProfileInput = {
    name: 'Devon Brooks',
    college: 'Purdue University',
    degree: 'B.S. Cybersecurity',
    academicYear: 'Senior (Year 4)',
    currentSkills: ['Linux', 'Networking', 'Python', 'SIEM', 'OWASP', 'Cloud Security'],
    interests: ['Cybersecurity', 'Security', 'Networking', 'Privacy'],
    preferredCareerDomains: ['Cybersecurity'],
    careerGoals: 'Start as a Cloud Security Engineer or Security Analyst defending cloud infrastructure.',
    preferredLearningStyle: 'Interactive Reading & Docs',
    availableStudyHoursPerWeek: 14,
    location: 'West Lafayette, IN',
  };

  const secWorkspace = syncProfileIntoWorkspace(initial, secInput);
  const secEvals = evaluateAllCareers(secWorkspace.studentProfile, secWorkspace.skills);
  assert.equal(secEvals[0].career.domain, 'Cybersecurity');

  // FinTech / Quant student
  const finInput: StudentProfileInput = {
    name: 'Rohan Patel',
    college: 'University of Chicago',
    degree: 'B.S. Mathematics & Economics',
    academicYear: 'Junior (Year 3)',
    currentSkills: ['Python', 'Statistics', 'Probability', 'Finance', 'SQL', 'C++'],
    interests: ['FinTech', 'Markets', 'Math', 'Optimization'],
    preferredCareerDomains: ['FinTech & Quantitative'],
    careerGoals: 'Pursue a Quantitative Analyst internship modeling portfolio risk and pricing.',
    preferredLearningStyle: 'Interactive Reading & Docs',
    availableStudyHoursPerWeek: 16,
    location: 'Chicago, IL',
  };

  const finWorkspace = syncProfileIntoWorkspace(initial, finInput);
  const finEvals = evaluateAllCareers(finWorkspace.studentProfile, finWorkspace.skills);
  assert.equal(finEvals[0].career.domain, 'FinTech & Quantitative');
});

test('filterAndSortEvaluations filters by search, domain, skill, saved list and sorts cleanly', () => {
  const initial = createInitialWorkspace();
  const evals = evaluateAllCareers(initial.studentProfile, initial.skills);

  const cloudOnly = filterAndSortEvaluations(evals, {
    search: '',
    domain: 'Cloud & DevOps',
    skillQuery: '',
    sortBy: 'compatibility',
    savedCareerIds: [],
  });
  assert.equal(cloudOnly.length, 4);
  assert.ok(cloudOnly.every((e) => e.career.domain === 'Cloud & DevOps'));

  const sqlSkill = filterAndSortEvaluations(evals, {
    search: '',
    domain: 'All',
    skillQuery: 'SQL',
    sortBy: 'title',
    savedCareerIds: [],
  });
  assert.ok(sqlSkill.length >= 5);
  assert.ok(sqlSkill[0].career.title.localeCompare(sqlSkill[1].career.title) <= 0);
});

test('save/unsave, skill gap transfer, and primary career selection sync all shared CareerOS entities', () => {
  const initial = createInitialWorkspace();
  const onboarded = syncProfileIntoWorkspace(initial, {
    name: 'Samira Chen',
    college: 'UC Berkeley',
    degree: 'B.A. Data Science',
    academicYear: 'Junior (Year 3)',
    currentSkills: ['Python', 'SQL'],
    interests: ['Applied AI', 'Data'],
    preferredCareerDomains: ['AI & Machine Learning'],
    careerGoals: 'Become a Machine Learning Engineer building reliable evaluation pipelines.',
    preferredLearningStyle: 'Project-Based Building',
    availableStudyHoursPerWeek: 12,
    location: 'Berkeley, CA',
  });

  // Save & unsave
  const saved = toggleSavedCareerInWorkspace(onboarded, 'ai_ml_engineer');
  assert.deepEqual(saved.discoveryState.savedCareerIds, ['ai_ml_engineer']);
  const unsaved = toggleSavedCareerInWorkspace(saved, 'ai_ml_engineer');
  assert.deepEqual(unsaved.discoveryState.savedCareerIds, []);

  // Select primary career -> updates CareerGoals, Career Twin, Roadmap, Skills
  const selected = selectPrimaryCareerInWorkspace(unsaved, 'ai_ml_engineer');
  assert.equal(selected.discoveryState.primaryCareerId, 'ai_ml_engineer');
  assert.equal(selected.careerGoals[0].targetCareerId, 'ai_ml_engineer');
  assert.equal(selected.careerGoals[0].targetCareerTitle, 'Machine Learning Engineer');
  assert.equal(selected.roadmap.targetCareerId, 'ai_ml_engineer');
  assert.ok(selected.roadmap.title.includes('Machine Learning Engineer'));

  // Missing skills transferred cleanly as 0% targets without fabricating mastery
  const gapSkills = selected.skills.filter((s) => s.source === 'discover-gap');
  assert.ok(gapSkills.length >= 2);
  assert.ok(gapSkills.every((s) => s.proficiency === 0 && s.level === 'Beginner'));

  // Career Twin now targets Machine Learning Engineer specifically
  const twin = buildCareerTwinComparison(
    selected.studentProfile,
    selected.skills,
    selected.discoveryState.primaryCareerId
  );
  assert.equal(twin.targetRoleTitle, 'Machine Learning Engineer');
  assert.equal(twin.targetDomain, 'AI & Machine Learning');

  // Re-evaluating after gap transfer must NOT inflate skill alignment with 0% gap records
  const beforeTransferEval = evaluateCareerCompatibility(
    CAREER_CATALOG.find((c) => c.id === 'ai_ml_engineer')!,
    onboarded.studentProfile,
    onboarded.skills
  );
  const afterTransfer = transferSkillGapsToWorkspace(onboarded, 'ai_ml_engineer');
  const afterTransferEval = evaluateCareerCompatibility(
    CAREER_CATALOG.find((c) => c.id === 'ai_ml_engineer')!,
    afterTransfer.studentProfile,
    afterTransfer.skills
  );
  assert.equal(
    afterTransferEval.dimensions.skillAlignment,
    beforeTransferEval.dimensions.skillAlignment
  );
});
