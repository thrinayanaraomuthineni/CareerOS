import type { AcademicYear, EducationStage } from '../types/domain';

export interface EducationStageProfile {
  stage: EducationStage;
  shortLabel: string;
  focusHeading: string;
  focusSummary: string;
  guidanceTone: string;
  discoverHint: string;
  roadmapStep1Title: string;
  roadmapStep5Title: string;
  roadmapStep5Action: string;
}

export function getEducationStage(
  academicYear: AcademicYear | '' | undefined
): EducationStage {
  if (!academicYear || academicYear === 'High School (Class 9–10)') {
    return 'class10';
  }
  if (academicYear === 'High School (Class 11–12)') {
    return 'intermediate';
  }
  if (
    academicYear === 'Graduate / Masters' ||
    academicYear === 'Final Year / Recent Grad'
  ) {
    return 'graduate';
  }
  return 'college';
}

export const EDUCATION_STAGE_PROFILES: Record<
  EducationStage,
  EducationStageProfile
> = {
  class10: {
    stage: 'class10',
    shortLabel: 'Class 9–10 Explorer',
    focusHeading: 'Explore subjects, streams, and future possibilities',
    focusSummary:
      'At this stage, focus on discovering what you enjoy. One stream never locks your entire future — explore widely before choosing Class 11–12 subjects.',
    guidanceTone:
      'These paths are possibilities to explore, not fixed decisions — focus on curiosity and strong school foundations.',
    discoverHint:
      'These suggestions are possibilities to explore as you decide which subjects and streams excite you.',
    roadmapStep1Title: '1. Understand the career & school subjects',
    roadmapStep5Title: '5. Explore future study paths & competitions',
    roadmapStep5Action:
      'Look into school clubs, Olympiads, or beginner student programs related to this field',
  },
  intermediate: {
    stage: 'intermediate',
    shortLabel: 'Class 11–12 / Intermediate',
    focusHeading: 'Explore degrees, qualifications, and early foundations',
    focusSummary:
      'Compare college degrees, entrance pathways, and practical beginner skills so you can choose your next step with confidence.',
    guidanceTone:
      'Compare degrees, entrance options, and beginner skills calmly — you can still keep multiple options open.',
    discoverHint:
      'Use these options to compare degrees, entrance requirements, and real-world careers.',
    roadmapStep1Title: '1. Understand the career & degree pathways',
    roadmapStep5Title: '5. Explore scholarships, colleges & student programs',
    roadmapStep5Action:
      'Shortlist useful college courses, scholarships, or student competitions in Career Launchpad',
  },
  college: {
    stage: 'college',
    shortLabel: 'College Student',
    focusHeading: 'Build practical skills, projects, and internship readiness',
    focusSummary:
      'Turn classroom knowledge into real-world skills, portfolio projects, and meaningful internships.',
    guidanceTone:
      'Focus on practical skills, real projects, and internships — every project you finish builds real proof of ability.',
    discoverHint:
      'Compare career directions and see which skills and projects will help you stand out for internships.',
    roadmapStep1Title: '1. Understand the career',
    roadmapStep5Title: '5. Prepare your resume & explore internships',
    roadmapStep5Action:
      'Build your resume in Career Launchpad and browse student internships or competitions',
  },
  graduate: {
    stage: 'graduate',
    shortLabel: 'Graduate / Job Seeker',
    focusHeading: 'Strengthen key skills, portfolio, and job applications',
    focusSummary:
      'Focus on closing key skill gaps, showcasing completed work, and preparing strong applications and interviews.',
    guidanceTone:
      'Focus on targeted skills, portfolio work, and clear applications — steady weekly progress beats perfection.',
    discoverHint:
      'Explore employment paths, adjacent roles, and the exact skills that strengthen your applications.',
    roadmapStep1Title: '1. Understand the role & career growth',
    roadmapStep5Title: '5. Polish your resume & apply for opportunities',
    roadmapStep5Action:
      'Finalize your resume PDF in Career Launchpad and start tracking entry-level job applications',
  },
};

export function getEducationStageProfile(
  academicYear: AcademicYear | '' | undefined
): EducationStageProfile {
  return EDUCATION_STAGE_PROFILES[getEducationStage(academicYear)];
}
