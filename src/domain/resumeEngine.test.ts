import test from 'node:test';
import assert from 'node:assert/strict';
import { getCareerById } from '../data/careerCatalog';
import { createInitialWorkspace } from '../services/seedData';
import { syncProfileIntoWorkspace } from './careerEngine';
import { selectPrimaryCareerInWorkspace } from './discoverEngine';
import { addProjectInWorkspace } from './journeyEngine';
import {
  buildResumePlainText,
  createEmptyResumeData,
  DEFAULT_RESUME_SECTION_ORDER,
  getCareerResumeSuggestions,
  importProfileIntoResume,
  reorderResumeSection,
  validateResumeForExport,
} from './resumeEngine';

test('importProfileIntoResume pulls verified user data without fabricating contact details or jobs', () => {
  const base = createInitialWorkspace('2026-01-01T00:00:00.000Z');
  const onboarded = syncProfileIntoWorkspace(base, {
    name: 'Ananya Sharma',
    college: 'National Public School',
    degree: 'Class 10 (Science & Biology)',
    academicYear: 'High School (Class 9–10)',
    currentSkills: ['Biology', 'Research Writing'],
    interests: ['Medicine', 'Public Health'],
    preferredCareerDomains: ['Medicine & Healthcare'],
    careerGoals: 'Explore medicine and community healthcare projects.',
    preferredLearningStyle: 'Structured Video & Courses',
    availableStudyHoursPerWeek: 6,
    location: 'Bengaluru, India',
  });
  const withGoal = selectPrimaryCareerInWorkspace(onboarded, 'health_doctor');
  const withProject = addProjectInWorkspace(withGoal, {
    title: 'School First-Aid Awareness Poster',
    summary: 'Created a clear visual handbook on basic first-aid steps for classmates.',
    status: 'published',
    skillsUsed: ['Biology', 'Communication'],
  });

  const resume = importProfileIntoResume(withProject);

  // Pulls real user fields
  assert.equal(resume.fullName, 'Ananya Sharma');
  assert.equal(resume.location, 'Bengaluru, India');
  assert.ok(resume.headline.includes('Doctor'));
  assert.equal(resume.education.length, 1);
  assert.equal(resume.education[0].institution, 'National Public School');
  assert.ok(resume.skills.includes('Biology'));
  assert.ok(resume.skills.includes('Research Writing'));
  assert.equal(resume.projects.length, 1);
  assert.equal(resume.projects[0].title, 'School First-Aid Awareness Poster');

  // Must NEVER fabricate email, phone, fake work experience, or fake awards
  assert.equal(resume.email, '');
  assert.equal(resume.phone, '');
  assert.equal(resume.experience.length, 0);
  assert.equal(resume.achievements.length, 0);

  // Re-importing does not duplicate already imported projects or skills
  const reimported = importProfileIntoResume(withProject, resume);
  assert.equal(reimported.projects.length, 1);
  assert.equal(reimported.skills.length, resume.skills.length);
});

test('getCareerResumeSuggestions adapts tips and skills across diverse streams', () => {
  const doctor = getCareerById('health_doctor');
  const ca = getCareerById('com_chartered_accountant');
  const lawyer = getCareerById('arts_lawyer');

  const docPack = getCareerResumeSuggestions(doctor);
  const caPack = getCareerResumeSuggestions(ca);
  const lawPack = getCareerResumeSuggestions(lawyer);

  assert.ok(docPack.suggestedSkills.length >= 4);
  assert.ok(docPack.sectionTip.toLowerCase().includes('biology'));
  assert.ok(caPack.sectionTip.toLowerCase().includes('accounting'));
  assert.ok(lawPack.sectionTip.toLowerCase().includes('essays') || lawPack.sectionTip.toLowerCase().includes('debates'));

  const generic = getCareerResumeSuggestions(null);
  assert.ok(generic.sectionTip.toLowerCase().includes('no work experience'));
});

test('reorderResumeSection moves sections safely and respects bounds', () => {
  const initial = [...DEFAULT_RESUME_SECTION_ORDER];
  // Moving first item up is a no-op
  assert.deepEqual(reorderResumeSection(initial, 'summary', 'up'), initial);
  // Moving education up swaps with summary
  const swapped = reorderResumeSection(initial, 'education', 'up');
  assert.equal(swapped[0], 'education');
  assert.equal(swapped[1], 'summary');
  // Moving last item down is a no-op
  assert.deepEqual(reorderResumeSection(initial, 'extracurriculars', 'down'), initial);
});

test('validateResumeForExport enforces required name and content while issuing helpful warnings', () => {
  const empty = createEmptyResumeData();
  const emptyResult = validateResumeForExport(empty);
  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.errors.length >= 2);

  const minimalValid = {
    ...empty,
    fullName: 'Rohan Verma',
    skills: ['Accounting', 'Excel'],
  };
  const validResult = validateResumeForExport(minimalValid);
  assert.equal(validResult.isValid, true);
  assert.equal(validResult.errors.length, 0);
  assert.ok(validResult.warnings.length >= 1);
});

test('buildResumePlainText respects custom sectionOrder and omits empty optional sections', () => {
  const resume = {
    ...createEmptyResumeData(),
    fullName: 'Priya Nair',
    headline: 'Aspiring Architect',
    email: 'priya@example.com',
    location: 'Chennai, India',
    summary: 'Class 12 student interested in sustainable urban housing.',
    skills: ['Sketching', 'Geometry'],
    sectionOrder: ['skills', 'summary', 'education', 'projects', 'experience', 'achievements', 'certifications', 'extracurriculars'] as typeof DEFAULT_RESUME_SECTION_ORDER,
  };

  const text = buildResumePlainText(resume);
  assert.ok(text.includes('PRIYA NAIR'));
  assert.ok(text.includes('priya@example.com'));
  assert.ok(text.indexOf('SKILLS') < text.indexOf('ABOUT'));
  // Empty optional sections are omitted cleanly
  assert.equal(text.includes('EXPERIENCE'), false);
  assert.equal(text.includes('CERTIFICATIONS'), false);
});
