import test from 'node:test';
import assert from 'node:assert/strict';
import { getCareerById } from '../data/careerCatalog';
import { createInitialWorkspace } from '../services/seedData';
import { syncProfileIntoWorkspace } from './careerEngine';
import { selectPrimaryCareerInWorkspace } from './discoverEngine';
import { addProjectInWorkspace, toggleRoadmapTaskInWorkspace } from './journeyEngine';
import {
  buildCareerAssistantSystemInstruction,
  buildGeminiConversationContents,
  buildStudentContextSnapshot,
  classifyAssistantError,
  computeRetryBackoffMs,
  isRetryableAssistantError,
} from './assistantContext';

test('buildStudentContextSnapshot clearly marks incomplete profile without fabricating data', () => {
  const ws = createInitialWorkspace();
  const snap = buildStudentContextSnapshot(ws, null);

  assert.equal(snap.profileCompleted, false);
  assert.equal(snap.name, '');
  assert.equal(snap.selectedCareer, null);
  assert.equal(snap.roadmap, null);
  assert.equal(snap.resume.started, false);

  const instruction = buildCareerAssistantSystemInstruction(snap);
  assert.ok(instruction.includes('Profile Status: INCOMPLETE'));
  assert.ok(instruction.includes('Do NOT invent'));
});

test('buildStudentContextSnapshot includes career specialisation, roadmap tasks, projects, and resume status', () => {
  const base = createInitialWorkspace();
  const onboarded = syncProfileIntoWorkspace(base, {
    name: 'Diya Kulkarni',
    college: 'Fergusson College',
    degree: 'B.A. Psychology',
    academicYear: 'Sophomore (Year 2)',
    currentSkills: ['Active Listening', 'Research Writing'],
    interests: ['Mental Health', 'Clinical Psychology'],
    preferredCareerDomains: ['Medicine & Healthcare'],
    careerGoals: 'Prepare for Clinical Psychology and mental health counseling.',
    preferredLearningStyle: 'Interactive Reading & Docs',
    availableStudyHoursPerWeek: 10,
    location: 'Pune, India',
  });
  const selected = selectPrimaryCareerInWorkspace(onboarded, 'health_psychologist');
  const step1 = selected.roadmap.milestones[0];
  const withTask = toggleRoadmapTaskInWorkspace(selected, step1.id, step1.tasks![0].id);
  const withProject = addProjectInWorkspace(withTask, {
    title: 'Student Stress Survey Summary',
    summary: 'Summarized common exam stress habits across classmates.',
    status: 'published',
    skillsUsed: ['Research Writing'],
  });
  const withResume = {
    ...withProject,
    resumeData: {
      fullName: 'Diya Kulkarni',
      headline: 'B.A. Psychology Student',
      email: 'diya@example.com',
      phone: '',
      location: 'Pune, India',
      website: '',
      summary: 'Psychology student interested in clinical research.',
      education: [
        { id: 'e1', institution: 'Fergusson College', qualification: 'B.A. Psychology', year: '2026' },
      ],
      skills: ['Active Listening', 'Research Writing'],
      projects: [],
      achievements: [],
      certifications: [],
      extracurriculars: [],
      experience: [],
      templateId: 'modern' as const,
      sectionOrder: [
        'summary',
        'education',
        'skills',
        'projects',
        'experience',
        'achievements',
        'certifications',
        'extracurriculars',
      ] as import('../types/domain').ResumeSectionId[],
      updatedAt: '2026-12-02T00:00:00.000Z',
    },
  };

  const career = getCareerById('health_psychologist');
  const snap = buildStudentContextSnapshot(withResume, career);

  assert.equal(snap.profileCompleted, true);
  assert.equal(snap.name, 'Diya Kulkarni');
  assert.ok(snap.selectedCareer?.title.includes('Psychologist'));
  assert.ok(snap.roadmap && snap.roadmap.completionPercent > 0);
  assert.equal(snap.roadmap?.completedTasks.length, 1);
  assert.equal(snap.projects.length, 1);
  assert.equal(snap.projects[0].status, 'completed');
  assert.equal(snap.resume.started, true);
  assert.equal(snap.resume.templateId, 'modern');

  const instruction = buildCareerAssistantSystemInstruction(snap);
  assert.ok(instruction.includes('Diya Kulkarni'));
  assert.ok(instruction.includes('Psychologist'));
  assert.ok(instruction.includes('Student Stress Survey Summary'));
  assert.ok(instruction.includes('Resume Builder: Started'));
});

test('buildGeminiConversationContents maintains alternating multi-turn history and trims leading assistant welcome', () => {
  const contents = buildGeminiConversationContents(
    [
      { role: 'assistant', text: 'Hi! Welcome to CareerOS.' },
      { role: 'user', text: 'What career options exist after Class 12 Commerce?' },
      { role: 'assistant', text: 'You can explore CA, B.Com, Economics, Finance, Law, and Business.' },
    ],
    'Tell me more about the first one'
  );

  assert.equal(contents.length, 3);
  assert.equal(contents[0].role, 'user');
  assert.equal(contents[1].role, 'model');
  assert.equal(contents[2].role, 'user');
  assert.equal(contents[2].parts[0].text, 'Tell me more about the first one');
});

test('classifyAssistantError maps timeouts, rate limits, auth issues cleanly without leaking secrets', () => {
  const timeoutErr = classifyAssistantError(new Error('Request timed out after 25s'));
  assert.equal(timeoutErr.reason, 'TIMEOUT');
  assert.equal(timeoutErr.httpStatus, 504);

  const rateErr = classifyAssistantError(new Error('429 RESOURCE_EXHAUSTED'));
  assert.equal(rateErr.reason, 'RATE_LIMIT');
  assert.equal(rateErr.httpStatus, 429);

  const authErr = classifyAssistantError(new Error('400 API_KEY_INVALID AIzaSyFakeSecret'));
  assert.equal(authErr.reason, 'AUTH_ERROR');
  assert.equal(authErr.userMessage.includes('AIzaSyFakeSecret'), false);
});

test('isRetryableAssistantError retries temporary failures and rejects permanent failures', () => {
  assert.equal(isRetryableAssistantError(new Error('429 RESOURCE_EXHAUSTED')), true);
  assert.equal(isRetryableAssistantError(new Error('503 Service Unavailable')), true);
  assert.equal(isRetryableAssistantError(new Error('Request timed out after 12000ms')), true);
  assert.equal(isRetryableAssistantError(new Error('TypeError: fetch failed')), true);

  assert.equal(isRetryableAssistantError(new Error('401 Unauthorized')), false);
  assert.equal(isRetryableAssistantError(new Error('403 PERMISSION_DENIED')), false);
  assert.equal(isRetryableAssistantError(new Error('400 API_KEY_INVALID')), false);
  assert.equal(isRetryableAssistantError(new Error('API_KEY_NOT_CONFIGURED')), false);
});

test('computeRetryBackoffMs applies bounded exponential backoff with jitter', () => {
  const first = computeRetryBackoffMs(0, undefined, () => 0.5);
  const second = computeRetryBackoffMs(1, undefined, () => 0.5);
  const capped = computeRetryBackoffMs(4, 15_000, () => 1);

  assert.ok(first >= 650 && first <= 1000);
  assert.ok(second > first && second <= 2200);
  assert.equal(capped, 3500);
});

