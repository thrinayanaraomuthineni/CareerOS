import test from 'node:test';
import assert from 'node:assert/strict';
import { CAREER_CATALOG, getCareerById } from '../data/careerCatalog';
import { syncProfileIntoWorkspace } from './careerEngine';
import { selectPrimaryCareerInWorkspace } from './discoverEngine';
import {
  addApplicationInWorkspace,
  addProjectInWorkspace,
  addSkillInWorkspace,
  buildBuiltInCareerGuideReply,
  buildPersonalizedRoadmapForCareer,
  computeStudentDashboardSummary,
  deleteApplicationInWorkspace,
  deleteProjectInWorkspace,
  toggleLearningActivityInWorkspace,
  toggleRoadmapTaskInWorkspace,
  updateApplicationStageInWorkspace,
  updateProfessionalProfileInWorkspace,
  updateProjectInWorkspace,
} from './journeyEngine';
import { createInitialWorkspace } from '../services/seedData';
import type { StudentProfileInput } from '../types/domain';

const CLASS_10_PROFILE: StudentProfileInput = {
  name: 'Aarav Sharma',
  college: 'Greenwood High School',
  degree: 'Class 10 (Science & Math)',
  academicYear: 'High School (Class 9–10)',
  currentSkills: ['HTML', 'CSS'],
  interests: ['Web Apps', 'Visual Design'],
  preferredCareerDomains: ['Software Engineering', 'UX & Product Design'],
  careerGoals: 'I want to learn how websites and apps are designed and built.',
  preferredLearningStyle: 'Project-Based Building',
  availableStudyHoursPerWeek: 6,
  location: 'Bengaluru, India',
};

test('selecting a career generates a 5-stage personalized roadmap with interactive tasks and flexible pacing', () => {
  const base = createInitialWorkspace('2026-01-01T00:00:00.000Z');
  const onboarded = syncProfileIntoWorkspace(base, CLASS_10_PROFILE, '2026-01-02T00:00:00.000Z');
  const chosen = selectPrimaryCareerInWorkspace(onboarded, 'swe_frontend', '2026-01-03T00:00:00.000Z');

  assert.equal(chosen.roadmap.isPersonalized, true);
  assert.equal(chosen.roadmap.targetCareerId, 'swe_frontend');
  assert.equal(chosen.roadmap.milestones.length, 5);
  assert.equal(chosen.roadmap.milestones[0].title, '1. Understand the career');
  assert.equal(chosen.roadmap.milestones[4].title, '5. Explore the next opportunity');
  assert.ok(chosen.roadmap.milestones.every((m) => m.estimatedWeeks === 0));
  assert.ok((chosen.roadmap.milestones[0].tasks?.length ?? 0) >= 2);
  assert.ok((chosen.roadmap.milestones[1].resources?.length ?? 0) >= 1);

  // Stage 5 adapts for Class 9-10 students (keeps subjects/options open)
  assert.ok(chosen.roadmap.milestones[4].summary.toLowerCase().includes('at your own pace'));

  // Toggle first task and verify progress updates accurately
  const step1 = chosen.roadmap.milestones[0];
  const task1 = step1.tasks![0];
  const afterToggle = toggleRoadmapTaskInWorkspace(chosen, step1.id, task1.id);
  assert.equal(afterToggle.roadmap.milestones[0].tasks![0].completed, true);
  assert.ok(afterToggle.roadmap.completionPercent > 0);
});

test('adding skills and completing learning activities updates student profile and dashboard summary', () => {
  const base = createInitialWorkspace('2026-01-01T00:00:00.000Z');
  const onboarded = syncProfileIntoWorkspace(base, CLASS_10_PROFILE);
  const chosen = selectPrimaryCareerInWorkspace(onboarded, 'swe_frontend');

  const withSkill = addSkillInWorkspace(chosen, 'JavaScript');
  assert.ok(withSkill.studentProfile.currentSkills.includes('JavaScript'));

  const withActivity = toggleLearningActivityInWorkspace(withSkill, {
    id: 'learn_swe_frontend_react',
    skillName: 'React',
    moduleTitle: 'Build a small React counter app',
    platform: 'freeCodeCamp',
    resourceUrl: 'https://www.freecodecamp.org/learn/',
  });

  assert.equal(withActivity.learningProgress.length, 1);
  assert.equal(withActivity.learningProgress[0].completed, true);
  assert.ok(withActivity.studentProfile.currentSkills.includes('React'));

  const summary = computeStudentDashboardSummary(withActivity);
  assert.equal(summary.careerTitle, 'Frontend Developer');
  assert.equal(summary.learningActivitiesCompleted, 1);
  assert.ok(summary.knownSkillsCount >= 4);
});

test('Build projects flow updates status, links, portfolio showcase flag, and deletes cleanly', () => {
  const base = createInitialWorkspace('2026-01-01T00:00:00.000Z');
  const withProj = addProjectInWorkspace(base, {
    title: 'My Study Planner',
    summary: 'A clean weekly homework tracker web page.',
    status: 'in-progress',
    skillsUsed: ['HTML', 'CSS'],
  });

  assert.equal(withProj.projects.length, 1);
  assert.equal(withProj.professionalProfile.portfolioPublished, false);

  const projId = withProj.projects[0].id;
  const completed = updateProjectInWorkspace(withProj, projId, {
    status: 'published',
    repositoryUrl: 'https://github.com/student/study-planner',
    liveUrl: 'https://study-planner.example.com',
  });

  assert.equal(completed.projects[0].status, 'published');
  assert.equal(completed.professionalProfile.portfolioPublished, true);
  assert.equal(completed.projects[0].repositoryUrl, 'https://github.com/student/study-planner');

  const summary = computeStudentDashboardSummary(completed);
  assert.equal(summary.completedProjectsCount, 1);
  assert.equal(summary.activeProjectsCount, 0);

  const deleted = deleteProjectInWorkspace(completed, projId);
  assert.equal(deleted.projects.length, 0);
  assert.equal(deleted.professionalProfile.portfolioPublished, false);
});

test('Career Launchpad tracks applications, updates profile resume readiness, and provides grounded guide answers', () => {
  const base = createInitialWorkspace('2026-01-01T00:00:00.000Z');
  const onboarded = syncProfileIntoWorkspace(base, CLASS_10_PROFILE);
  const chosen = selectPrimaryCareerInWorkspace(onboarded, 'ux_designer');

  const withApp = addApplicationInWorkspace(chosen, {
    company: 'Local Design Hackathon',
    roleTitle: 'Student UI Challenge',
    type: 'Competition',
    stage: 'saved',
  });
  assert.equal(withApp.jobApplications.length, 1);

  const applied = updateApplicationStageInWorkspace(
    withApp,
    withApp.jobApplications[0].id,
    'applied'
  );
  assert.equal(applied.jobApplications[0].stage, 'applied');
  assert.ok(applied.jobApplications[0].appliedAt);

  const cleaned = deleteApplicationInWorkspace(applied, applied.jobApplications[0].id);
  assert.equal(cleaned.jobApplications.length, 0);

  const withProfile = updateProfessionalProfileInWorkspace(chosen, {
    headline: 'Class 10 Student · Aspiring UX Designer',
    summary: 'I enjoy sketching clean app layouts and helping classmates build simple websites.',
    githubUrl: 'https://github.com/aarav-student',
  });
  assert.equal(withProfile.professionalProfile.githubConnected, true);
  assert.ok(withProfile.professionalProfile.resumeReadyPercent >= 60);

  const uxCareer = getCareerById('ux_designer')!;
  const reply = buildBuiltInCareerGuideReply('What project should I build?', withProfile, uxCareer);
  assert.ok(reply.includes('UX Designer'));
});

test('buildPersonalizedRoadmapForCareer builds 5 flexible stages with unique resource IDs for every catalog career', () => {
  const base = createInitialWorkspace('2026-01-01T00:00:00.000Z');
  for (const career of CAREER_CATALOG) {
    const roadmap = buildPersonalizedRoadmapForCareer(
      career,
      base.studentProfile,
      base.skills,
      `goal_${career.id}`
    );
    assert.equal(roadmap.milestones.length, 5);
    assert.equal(roadmap.title, `${career.title} Roadmap`);
    assert.equal(roadmap.isPersonalized, true);
    for (const milestone of roadmap.milestones) {
      assert.equal(milestone.estimatedWeeks, 0);
      const resourceIds = (milestone.resources ?? []).map((r) => r.id);
      assert.equal(
        new Set(resourceIds).size,
        resourceIds.length,
        `Duplicate resource IDs found in ${career.id} step ${milestone.order}: ${resourceIds.join(', ')}`
      );
    }
  }
});

test('roadmap Stage 5 adapts meaningfully between Class 9-10 and College students across streams', () => {
  const base = createInitialWorkspace('2026-01-01T00:00:00.000Z');
  const doctor = getCareerById('health_doctor')!;

  const schoolRoadmap = buildPersonalizedRoadmapForCareer(
    doctor,
    { ...base.studentProfile, academicYear: 'High School (Class 9–10)' },
    base.skills,
    'goal_doc_school'
  );
  const collegeRoadmap = buildPersonalizedRoadmapForCareer(
    doctor,
    { ...base.studentProfile, academicYear: 'Junior (Year 3)' },
    base.skills,
    'goal_doc_college'
  );

  assert.notEqual(
    schoolRoadmap.milestones[4].summary,
    collegeRoadmap.milestones[4].summary
  );
  assert.ok(
    collegeRoadmap.milestones[4].summary.toLowerCase().includes('clinical') ||
      collegeRoadmap.milestones[4].summary.toLowerCase().includes('resume')
  );
});
