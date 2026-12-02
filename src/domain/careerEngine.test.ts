import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCareerTwinComparison,
  buildNextBestMove,
  calculateCareerReadiness,
  syncProfileIntoWorkspace,
  validateStudentProfileInput,
} from './careerEngine';
import { createInitialWorkspace } from '../services/seedData';
import type { StudentProfileInput } from '../types/domain';

const VALID_INPUT: StudentProfileInput = {
  name: 'Aarav Mehta',
  college: 'Georgia Institute of Technology',
  degree: 'B.S. Computer Science',
  academicYear: 'Junior (Year 3)',
  currentSkills: ['TypeScript', 'React', 'Python', 'SQL'],
  interests: ['Distributed Systems', 'Developer Tools'],
  preferredCareerDomains: ['Software Engineering', 'Cloud & DevOps'],
  careerGoals: 'Land a backend-leaning full-stack software engineering internship at a high-growth tech company.',
  preferredLearningStyle: 'Project-Based Building',
  availableStudyHoursPerWeek: 12,
  location: 'Atlanta, GA',
};

test('validateStudentProfileInput catches all missing required fields', () => {
  const errors = validateStudentProfileInput({
    name: '',
    college: '',
    degree: '',
    academicYear: '',
    currentSkills: [],
    interests: [],
    preferredCareerDomains: [],
    careerGoals: 'short',
    preferredLearningStyle: '',
    availableStudyHoursPerWeek: 0,
    location: '',
  });

  assert.ok(errors.name);
  assert.ok(errors.college);
  assert.ok(errors.degree);
  assert.ok(errors.academicYear);
  assert.ok(errors.currentSkills);
  assert.ok(errors.interests);
  assert.ok(errors.preferredCareerDomains);
  assert.ok(errors.careerGoals);
  assert.ok(errors.preferredLearningStyle);
  assert.ok(errors.availableStudyHoursPerWeek);
  assert.ok(errors.location);
});

test('validateStudentProfileInput passes for complete profile input', () => {
  const errors = validateStudentProfileInput(VALID_INPUT);
  assert.deepEqual(errors, {});
});

test('initial workspace shows illustrative baseline readiness and onboarding next move', () => {
  const initial = createInitialWorkspace();
  const readiness = calculateCareerReadiness(initial);
  const nextMove = buildNextBestMove(initial);

  assert.equal(readiness.isIllustrativeBaseline, true);
  assert.equal(readiness.overallScore, 42);
  assert.equal(nextMove.actionType, 'open-onboarding');
});

test('syncProfileIntoWorkspace updates profile, skills, readiness, Career Twin, and Next Best Move', () => {
  const initial = createInitialWorkspace();
  const updated = syncProfileIntoWorkspace(
    initial,
    VALID_INPUT,
    '2026-12-02T00:00:00.000Z'
  );

  assert.equal(updated.studentProfile.onboardingCompleted, true);
  assert.equal(updated.studentProfile.name, 'Aarav Mehta');
  assert.equal(updated.skills.length, 4);
  assert.equal(updated.careerGoals[0]?.targetDomain, 'Software Engineering');

  const readiness = calculateCareerReadiness(updated);
  assert.equal(readiness.isIllustrativeBaseline, false);
  assert.ok(readiness.overallScore > 42 && readiness.overallScore <= 100);

  const twin = buildCareerTwinComparison(updated.studentProfile, updated.skills);
  assert.equal(twin.isIllustrativeBaseline, false);
  assert.equal(twin.targetDomain, 'Software Engineering');
  assert.ok(twin.matchedSkills.length >= 3);
  assert.ok(twin.skillGaps.length >= 1);

  const nextMove = buildNextBestMove(updated);
  assert.notEqual(nextMove.actionType, 'open-onboarding');
  assert.ok(nextMove.title.includes('Close priority gap'));
});
