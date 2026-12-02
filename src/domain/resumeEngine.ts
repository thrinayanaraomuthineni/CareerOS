import { getCareerById, inferBroadCategoryFromDomain } from '../data/careerCatalog';
import type {
  BroadCareerCategoryId,
  CareerCatalogEntry,
  ResumeData,
  ResumeEducationItem,
  ResumeProjectItem,
  ResumeSectionId,
  WorkspaceState,
} from '../types/domain';

export const DEFAULT_RESUME_SECTION_ORDER: ResumeSectionId[] = [
  'summary',
  'education',
  'skills',
  'projects',
  'experience',
  'achievements',
  'certifications',
  'extracurriculars',
];

export const RESUME_SECTION_LABELS: Record<ResumeSectionId, string> = {
  summary: 'About / Objective',
  education: 'Education',
  skills: 'Skills',
  projects: 'Academic & Personal Projects',
  experience: 'Internships & Experience',
  achievements: 'Achievements & Awards',
  certifications: 'Certifications & Courses',
  extracurriculars: 'Extracurricular Activities',
};

export function createEmptyResumeData(
  nowIso: string = new Date().toISOString()
): ResumeData {
  return {
    fullName: '',
    headline: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    summary: '',
    education: [],
    skills: [],
    projects: [],
    achievements: [],
    certifications: [],
    extracurriculars: [],
    experience: [],
    templateId: 'classic',
    sectionOrder: [...DEFAULT_RESUME_SECTION_ORDER],
    updatedAt: nowIso,
  };
}

/**
 * Pulls ONLY verified, user-entered details from the existing CareerOS workspace
 * (student profile, demonstrated skills, projects, links).
 * NEVER fabricates fake emails, phone numbers, grades, jobs, or awards.
 */
export function importProfileIntoResume(
  workspace: WorkspaceState,
  existing?: ResumeData,
  nowIso: string = new Date().toISOString()
): ResumeData {
  const base = existing ? { ...existing } : createEmptyResumeData(nowIso);
  const { studentProfile, skills, projects, professionalProfile } = workspace;
  const primaryCareer = getCareerById(workspace.discoveryState?.primaryCareerId);

  const importedName = studentProfile.name.trim();
  const importedLocation = studentProfile.location.trim();

  const defaultHeadline =
    professionalProfile.headline &&
    professionalProfile.headline !== 'Student profile awaiting onboarding'
      ? professionalProfile.headline
      : primaryCareer
      ? `Aspiring ${primaryCareer.title}`
      : studentProfile.degree.trim()
      ? `${studentProfile.degree.trim()} Student`
      : '';

  const importedWebsite =
    professionalProfile.portfolioUrl?.trim() ||
    professionalProfile.linkedinUrl?.trim() ||
    professionalProfile.githubUrl?.trim() ||
    '';

  const importedSummary =
    professionalProfile.summary?.trim() ||
    studentProfile.careerGoals.trim() ||
    '';

  // Education entry from profile (only if user has entered school/college or degree)
  const existingEdu = base.education ?? [];
  let nextEducation: ResumeEducationItem[] = [...existingEdu];
  if (studentProfile.college.trim() || studentProfile.degree.trim()) {
    const profileEduId = 'edu_from_profile';
    const eduEntry: ResumeEducationItem = {
      id: profileEduId,
      institution: studentProfile.college.trim(),
      qualification: studentProfile.degree.trim(),
      year: studentProfile.academicYear || '',
      details:
        primaryCareer?.usefulSubjects && primaryCareer.usefulSubjects.length > 0
          ? `Relevant focus: ${primaryCareer.usefulSubjects.slice(0, 3).join(', ')}`
          : undefined,
    };
    const idx = nextEducation.findIndex((e) => e.id === profileEduId);
    if (idx >= 0) {
      nextEducation[idx] = {
        ...nextEducation[idx],
        institution: eduEntry.institution || nextEducation[idx].institution,
        qualification: eduEntry.qualification || nextEducation[idx].qualification,
        year: eduEntry.year || nextEducation[idx].year,
      };
    } else if (nextEducation.length === 0) {
      nextEducation = [eduEntry];
    }
  }

  // Merge user's demonstrated skills (exclude illustrative & 0% gap placeholders)
  const profileSkills = [
    ...studentProfile.currentSkills,
    ...skills
      .filter((s) => s.source !== 'illustrative' && s.source !== 'discover-gap' && s.proficiency > 0)
      .map((s) => s.name),
  ];
  const mergedSkillsMap = new Map<string, string>();
  for (const s of [...(base.skills ?? []), ...profileSkills]) {
    const clean = s.trim();
    if (clean && !mergedSkillsMap.has(clean.toLowerCase())) {
      mergedSkillsMap.set(clean.toLowerCase(), clean);
    }
  }

  // Import user's own Build projects without duplicating already imported IDs
  const existingProjectIds = new Set((base.projects ?? []).map((p) => p.id));
  const importedProjects: ResumeProjectItem[] = projects
    .filter((p) => !existingProjectIds.has(`proj_ws_${p.id}`))
    .map((p) => ({
      id: `proj_ws_${p.id}`,
      title: p.title,
      category: 'Personal',
      description: p.summary || p.expectedOutcome || '',
      skills: (p.skillsUsed ?? []).join(', '),
      link: p.liveUrl || p.repositoryUrl || '',
    }));

  const nextSectionOrder =
    base.sectionOrder && base.sectionOrder.length > 0
      ? base.sectionOrder
      : [...DEFAULT_RESUME_SECTION_ORDER];

  return {
    ...base,
    fullName: base.fullName.trim() || importedName,
    headline: base.headline.trim() || defaultHeadline,
    location: base.location.trim() || importedLocation,
    website: base.website.trim() || importedWebsite,
    summary: base.summary.trim() || importedSummary,
    education: nextEducation,
    skills: Array.from(mergedSkillsMap.values()),
    projects: [...(base.projects ?? []), ...importedProjects],
    sectionOrder: nextSectionOrder,
    updatedAt: nowIso,
  };
}

export interface CareerResumeSuggestionPack {
  headlineIdeas: string[];
  suggestedSkills: string[];
  summaryPrompt: string;
  sectionTip: string;
}

export function getCareerResumeSuggestions(
  career?: CareerCatalogEntry | null
): CareerResumeSuggestionPack {
  if (!career) {
    return {
      headlineIdeas: ['Student & Learner', 'High School Student', 'Undergraduate Student'],
      suggestedSkills: ['Communication', 'Problem Solving', 'Teamwork', 'Research', 'Presentations'],
      summaryPrompt:
        'Write 2 short sentences about what you are studying, what interests you, and one project or activity you enjoyed.',
      sectionTip:
        'No work experience yet? That is completely normal — highlight your Education, Skills, School Projects, and Extracurricular Activities.',
    };
  }

  const category: BroadCareerCategoryId =
    career.broadCategory ?? inferBroadCategoryFromDomain(career.domain).broadCategory;

  const skillSuggestions = [
    ...career.requiredTechnicalSkills.slice(0, 4).map((s) => s.name),
    ...career.requiredSoftSkills.slice(0, 2),
  ];

  const categoryTipMap: Record<BroadCareerCategoryId, string> = {
    science:
      'Highlight science fair projects, lab coursework, research reports, and quantitative subjects.',
    healthcare:
      'Highlight biology/chemistry coursework, community health volunteering, empathy, and academic projects.',
    commerce:
      'Highlight accounting or economics subjects, case studies, spreadsheet analyses, and club leadership.',
    arts:
      'Highlight essays, debates, journalism articles, research summaries, and civic or school clubs.',
    design:
      'Include a portfolio link, visual design tools, and 1–2 creative projects explaining your design choices.',
    engineering:
      'Include CAD/drawing tools, hands-on models or circuit builds, and math/physics foundations.',
    technology:
      'Include coding projects, tools used, and links to live demos or code repositories.',
    vocational:
      'Highlight hands-on creations, media samples, workshops, certifications, and practical teamwork.',
  };

  return {
    headlineIdeas: [
      `Aspiring ${career.title}`,
      `${career.domain} Student`,
      `Student Exploring ${career.title}`,
    ],
    suggestedSkills: Array.from(new Set(skillSuggestions)),
    summaryPrompt: `Keep it honest and clear: mention your current class/degree, your interest in ${career.title}, and a real skill or project you have worked on.`,
    sectionTip: categoryTipMap[category],
  };
}

export function reorderResumeSection(
  order: ResumeSectionId[],
  sectionId: ResumeSectionId,
  direction: 'up' | 'down'
): ResumeSectionId[] {
  const idx = order.indexOf(sectionId);
  if (idx < 0) return order;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= order.length) return order;
  const next = [...order];
  [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
  return next;
}

export interface ResumeValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateResumeForExport(resume: ResumeData): ResumeValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!resume.fullName.trim()) {
    errors.push('Add your full name before downloading your resume.');
  }

  const hasAnyContent =
    Boolean(resume.summary.trim()) ||
    resume.education.some((e) => e.institution.trim() || e.qualification.trim()) ||
    resume.skills.length > 0 ||
    resume.projects.some((p) => p.title.trim()) ||
    resume.experience.some((e) => e.role.trim() || e.organization.trim()) ||
    resume.achievements.length > 0 ||
    resume.certifications.length > 0 ||
    resume.extracurriculars.length > 0;

  if (!hasAnyContent) {
    errors.push('Add at least one section (such as Education, Skills, or a Project) so your resume is not blank.');
  }

  if (!resume.email.trim() && !resume.phone.trim()) {
    warnings.push('Adding an email address helps mentors or coordinators contact you.');
  }
  if (resume.education.length === 0) {
    warnings.push('Consider adding your current school or college under Education.');
  }
  if (resume.skills.length === 0) {
    warnings.push('Add a few real skills you know or are practicing.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

export function buildResumePlainText(resume: ResumeData): string {
  const lines: string[] = [];
  if (resume.fullName.trim()) {
    lines.push(resume.fullName.trim().toUpperCase());
  }
  if (resume.headline.trim()) {
    lines.push(resume.headline.trim());
  }
  const contact = [resume.location, resume.email, resume.phone, resume.website]
    .map((v) => v.trim())
    .filter(Boolean);
  if (contact.length > 0) {
    lines.push(contact.join('  |  '));
  }

  const order =
    resume.sectionOrder.length > 0 ? resume.sectionOrder : DEFAULT_RESUME_SECTION_ORDER;

  for (const section of order) {
    if (section === 'summary' && resume.summary.trim()) {
      lines.push('', 'ABOUT', resume.summary.trim());
    } else if (section === 'education') {
      const items = resume.education.filter(
        (e) => e.institution.trim() || e.qualification.trim()
      );
      if (items.length > 0) {
        lines.push('', 'EDUCATION');
        for (const item of items) {
          const head = [item.qualification.trim(), item.institution.trim()]
            .filter(Boolean)
            .join(' — ');
          lines.push(item.year.trim() ? `${head} (${item.year.trim()})` : head);
          if (item.details?.trim()) lines.push(`  ${item.details.trim()}`);
        }
      }
    } else if (section === 'skills' && resume.skills.length > 0) {
      lines.push('', 'SKILLS', resume.skills.join(', '));
    } else if (section === 'projects') {
      const items = resume.projects.filter((p) => p.title.trim());
      if (items.length > 0) {
        lines.push('', 'PROJECTS');
        for (const p of items) {
          lines.push(`• ${p.title.trim()} (${p.category})`);
          if (p.description.trim()) lines.push(`  ${p.description.trim()}`);
          if (p.skills?.trim()) lines.push(`  Skills: ${p.skills.trim()}`);
          if (p.link?.trim()) lines.push(`  Link: ${p.link.trim()}`);
        }
      }
    } else if (section === 'experience') {
      const items = resume.experience.filter(
        (e) => e.role.trim() || e.organization.trim()
      );
      if (items.length > 0) {
        lines.push('', 'EXPERIENCE');
        for (const e of items) {
          const header = [e.role.trim(), e.organization.trim()].filter(Boolean).join(' — ');
          lines.push(e.duration.trim() ? `• ${header} (${e.duration.trim()})` : `• ${header}`);
          if (e.description.trim()) lines.push(`  ${e.description.trim()}`);
        }
      }
    } else if (section === 'achievements' && resume.achievements.length > 0) {
      lines.push('', 'ACHIEVEMENTS');
      resume.achievements.forEach((a) => lines.push(`• ${a}`));
    } else if (section === 'certifications' && resume.certifications.length > 0) {
      lines.push('', 'CERTIFICATIONS');
      resume.certifications.forEach((c) => lines.push(`• ${c}`));
    } else if (section === 'extracurriculars' && resume.extracurriculars.length > 0) {
      lines.push('', 'EXTRACURRICULAR ACTIVITIES');
      resume.extracurriculars.forEach((ex) => lines.push(`• ${ex}`));
    }
  }

  return lines.join('\n').trim();
}
