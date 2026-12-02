import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialWorkspace } from '../services/seedData';
import { selectPrimaryCareerInWorkspace } from './discoverEngine';
import { toggleRoadmapTaskInWorkspace } from './journeyEngine';
import {
  buildCategoryOrbitPlanets,
  buildConstellationHubs,
  getSpecialisationsForCareer,
} from './constellationEngine';
import {
  parseGeneratedInterviewQuestion,
  parseInterviewFeedback,
} from './interviewEngine';

test('constellationEngine builds 8 balanced hubs and includes Surgeon specialisations', () => {
  const hubs = buildConstellationHubs();
  assert.equal(hubs.length, 8);

  for (const hub of hubs) {
    assert.ok(hub.careerCount > 0, `Hub ${hub.id} should have careers`);
    assert.ok(hub.x > 0 && hub.x < 1000);
    assert.ok(hub.y > 0 && hub.y < 640);
  }

  const healthcarePlanets = buildCategoryOrbitPlanets('healthcare');
  const surgeonPlanet = healthcarePlanets.find((p) => p.career.id === 'health_surgeon');
  assert.ok(surgeonPlanet, 'Surgeon planet should exist in Medicine & Healthcare constellation');

  const surgeonSpecs = getSpecialisationsForCareer(surgeonPlanet.career);
  const specLabels = surgeonSpecs.map((s) => s.label);
  assert.ok(specLabels.includes('General Surgery'));
  assert.ok(specLabels.includes('Neurosurgery'));
  assert.ok(specLabels.includes('Cardiothoracic Surgery'));
  assert.ok(specLabels.includes('Orthopedic Surgery'));
  assert.ok(specLabels.includes('Vascular Surgery'));
});

test('selectPrimaryCareerInWorkspace archives and restores previous roadmap progress cleanly', () => {
  const base = createInitialWorkspace();
  const withSurgeon = selectPrimaryCareerInWorkspace(base, 'health_surgeon');
  const firstStage = withSurgeon.roadmap.milestones[0];
  const firstTask = firstStage.tasks![0];
  const withCompletedTask = toggleRoadmapTaskInWorkspace(
    withSurgeon,
    firstStage.id,
    firstTask.id
  );
  const savedPercent = withCompletedTask.roadmap.completionPercent;
  assert.ok(savedPercent > 0);

  // Switch to another career
  const withDesign = selectPrimaryCareerInWorkspace(withCompletedTask, 'ux_product_designer');
  assert.equal(withDesign.roadmap.targetCareerId, 'ux_product_designer');
  assert.equal(withDesign.roadmap.completionPercent, 0);
  assert.ok(withDesign.archivedRoadmaps?.['health_surgeon']);

  // Switch back to Surgeon — prior progress must be restored!
  const restoredSurgeon = selectPrimaryCareerInWorkspace(withDesign, 'health_surgeon');
  assert.equal(restoredSurgeon.roadmap.targetCareerId, 'health_surgeon');
  assert.equal(restoredSurgeon.roadmap.completionPercent, savedPercent);
  assert.equal(restoredSurgeon.roadmap.milestones[0].tasks![0].completed, true);
});

test('interviewEngine parses valid MCQ and subjective Gemini JSON outputs accurately', () => {
  const mcqRaw =
    '```json\n{"prompt":"Which branch of law deals with constitutional rights?","hint":"Focus on foundational legal domains.","options":["Constitutional Law","Maritime Law","Tax Law","Patent Law"],"correctOptionIndex":0,"keyPointsExpected":["Fundamental rights","Constitutional structure"]}\n```';
  const mcq = parseGeneratedInterviewQuestion(mcqRaw, {
    careerTitle: 'Corporate Lawyer',
    domain: 'Arts, Humanities & Law',
    educationLevel: 'High School (Class 11–12)',
    focusType: 'Quick Multiple-Choice Check',
    difficulty: 'Beginner',
  });
  assert.ok(mcq);
  assert.equal(mcq.questionType, 'multiple-choice');
  assert.equal(mcq.options?.length, 4);
  assert.equal(mcq.correctOptionIndex, 0);

  const mcqFeedback = parseInterviewFeedback(
    JSON.stringify({
      summary: 'Correctly identified Constitutional Law.',
      whatWentWell: ['Accurate match to fundamental rights'],
      whatToImprove: ['Review landmark constitutional cases next'],
      modelAnswer: 'Constitutional Law governs fundamental rights and the framework of governance.',
    }),
    mcq,
    0
  );
  assert.ok(mcqFeedback);
  assert.equal(mcqFeedback.isObjective, true);
  assert.equal(mcqFeedback.isCorrect, true);
  assert.equal(mcqFeedback.scoreValue, 1);

  const openQuestion = parseGeneratedInterviewQuestion(
    JSON.stringify({
      prompt: 'How does version control help software teams work together safely?',
      hint: 'Think about tracking edits and undoing mistakes.',
      keyPointsExpected: ['History tracking', 'Parallel branches', 'Code review'],
    }),
    {
      careerTitle: 'Software Engineer',
      domain: 'Software Engineering',
      educationLevel: 'College Undergraduate',
      focusType: 'Conceptual & Basics',
      difficulty: 'Beginner',
    }
  );
  assert.ok(openQuestion);
  assert.equal(openQuestion.questionType, 'open-ended');

  const openFeedback = parseInterviewFeedback(
    JSON.stringify({
      summary: 'Clear explanation with room for a concrete branching example.',
      whatWentWell: ['Explained change history clearly'],
      whatToImprove: ['Mention branching and pull requests'],
      modelAnswer:
        'Version control tracks every edit over time, lets teammates work on separate branches safely, and supports peer review before merging.',
      indicativeScore: 7,
    }),
    openQuestion
  );
  assert.ok(openFeedback);
  assert.equal(openFeedback.isObjective, false);
  assert.equal(openFeedback.scoreValue, 7);
  assert.ok(openFeedback.disclaimer?.toLowerCase().includes('indicative'));
});
