import { getCareerById, inferBroadCategoryFromDomain } from '../data/careerCatalog';
import { getResourcesForSkill } from '../data/learningResources';
import type {
  BroadCareerCategoryId,
  CareerCatalogEntry,
  CareerRoadmap,
  JobApplication,
  LearningProgress,
  LearningResource,
  NavigationModuleId,
  ProfessionalProfile,
  Project,
  RoadmapMilestone,
  Skill,
  StudentProfile,
  WorkspaceState,
} from '../types/domain';
import { inferSkillCategory, proficiencyToLevel } from './careerEngine';
import { getEducationStageProfile } from './educationHelper';

function hasDemonstratedSkill(
  req: { name: string; aliases: string[] },
  studentProfile: StudentProfile,
  skills: Skill[]
): boolean {
  const aliases = [req.name.toLowerCase(), ...req.aliases.map((a) => a.toLowerCase())];
  const demonstratedNames = [
    ...skills
      .filter((s) => s.source !== 'discover-gap' && !(studentProfile.onboardingCompleted && s.source === 'illustrative') && s.proficiency > 0)
      .map((s) => s.name.toLowerCase()),
    ...studentProfile.currentSkills.map((s) => s.toLowerCase()),
  ];
  return demonstratedNames.some((lower) =>
    aliases.some((alias) => lower === alias || lower.includes(alias) || alias.includes(lower))
  );
}

function dedupeResources(
  resources: LearningResource[],
  limit = 2
): LearningResource[] {
  const seen = new Set<string>();
  const unique: LearningResource[] = [];
  for (const res of resources) {
    if (!seen.has(res.id)) {
      seen.add(res.id);
      unique.push(res);
      if (unique.length >= limit) break;
    }
  }
  return unique;
}

function getStage5TaskForCareer(
  category: BroadCareerCategoryId,
  educationStage: ReturnType<typeof getEducationStageProfile>['stage'],
  careerTitle: string
): { summary: string; task1: string; task2: string } {
  if (educationStage === 'class10') {
    return {
      summary: `Explore subjects, school clubs, and beginner student opportunities connected to ${careerTitle} — at your own pace.`,
      task1: `Check which Class 11–12 subjects keep ${careerTitle} open alongside other options`,
      task2: 'Explore 1 beginner competition, club, or student program in Career Launchpad',
    };
  }
  if (educationStage === 'intermediate') {
    return {
      summary: `Compare colleges, entrance pathways, scholarships, and starter student programs relevant to ${careerTitle}.`,
      task1: `Note the key degree, diploma, or qualification paths for ${careerTitle}`,
      task2: 'Start your student resume in Career Launchpad and explore 1 scholarship or competition',
    };
  }

  switch (category) {
    case 'healthcare':
      return {
        summary: `Prepare your academic resume and explore clinical shadowing, public health programs, or research volunteering.`,
        task1: 'Build your student resume in Career Launchpad with your subjects, skills, and projects',
        task2: 'Browse healthcare volunteer programs, scholarships, or student fellowships in Launchpad',
      };
    case 'commerce':
      return {
        summary: `Prepare your resume and explore finance or business case competitions, certifications, and internships.`,
        task1: 'Build a clean student resume highlighting your case studies and spreadsheet skills',
        task2: 'Explore business case competitions or beginner internships in Career Launchpad',
      };
    case 'arts':
      return {
        summary: `Organize your writing or research samples and explore fellowships, moot/debate contests, or editorial internships.`,
        task1: 'Create your resume in Career Launchpad and link your best writing or research sample',
        task2: 'Explore fellowships, competitions, or internships in Career Launchpad',
      };
    case 'design':
      return {
        summary: `Organize 1–2 visual projects into a simple portfolio and explore design challenges or studio internships.`,
        task1: 'Build your resume in Career Launchpad and add a link to your visual portfolio',
        task2: 'Explore design competitions or beginner internships in Career Launchpad',
      };
    case 'engineering':
      return {
        summary: `Document your models or experiments and explore engineering competitions, lab internships, or technical workshops.`,
        task1: 'Create your engineering student resume in Career Launchpad with your projects',
        task2: 'Explore engineering competitions, student programs, or internships in Launchpad',
      };
    case 'science':
      return {
        summary: `Summarize your lab or research project and explore science fairs, summer research internships, or scholarships.`,
        task1: 'Create your student resume in Career Launchpad with your science projects and skills',
        task2: 'Explore science competitions, scholarships, or research internships in Launchpad',
      };
    default:
      return {
        summary: `Prepare your student resume in Career Launchpad and explore beginner internships, competitions, or entry-level roles.`,
        task1: 'Create and save your resume in Career Launchpad using your profile and projects',
        task2: 'Explore 1 relevant internship, student program, or competition in Career Launchpad',
      };
  }
}

/**
 * Generates a practical, plain-language 5-stage Roadmap adapted to BOTH
 * the chosen career stream and the student's current education stage.
 * Uses flexible "At your own pace" guidance — never arbitrary week counts or study-hour demands.
 */
export function buildPersonalizedRoadmapForCareer(
  career: CareerCatalogEntry,
  studentProfile: StudentProfile,
  skills: Skill[],
  goalId: string,
  nowIso: string = new Date().toISOString()
): CareerRoadmap {
  const roadmapId = `roadmap_${career.id}`;
  const broadCategory =
    career.broadCategory ?? inferBroadCategoryFromDomain(career.domain).broadCategory;
  const eduProfile = getEducationStageProfile(studentProfile.academicYear);

  const knownSkills = career.requiredTechnicalSkills
    .filter((req) => hasDemonstratedSkill(req, studentProfile, skills))
    .map((req) => req.name);
  const missingSkills = career.requiredTechnicalSkills
    .filter((req) => !hasDemonstratedSkill(req, studentProfile, skills))
    .map((req) => req.name);

  const prioritySkillsToLearn =
    missingSkills.length > 0
      ? missingSkills.slice(0, 3)
      : career.requiredTechnicalSkills.slice(0, 3).map((s) => s.name);

  const firstSkill =
    prioritySkillsToLearn[0] ?? career.requiredTechnicalSkills[0]?.name ?? 'Core Foundations';
  const secondSkill =
    prioritySkillsToLearn[1] ?? career.requiredTechnicalSkills[1]?.name ?? 'Practical Methods';

  const firstSkillObj = career.requiredTechnicalSkills.find((s) => s.name === firstSkill);
  const secondSkillObj = career.requiredTechnicalSkills.find((s) => s.name === secondSkill);
  const firstProject = career.suggestedBeginnerProjects[0];
  const usefulSubjectsText =
    career.usefulSubjects && career.usefulSubjects.length > 0
      ? career.usefulSubjects.slice(0, 3).join(', ')
      : career.relevantDegrees.slice(0, 2).join(', ');

  const stage5 = getStage5TaskForCareer(broadCategory, eduProfile.stage, career.title);

  const milestones: RoadmapMilestone[] = [
    {
      id: `${roadmapId}_step_1`,
      roadmapId,
      order: 1,
      title: '1. Understand the career',
      phaseLabel: 'Stage 1 of 5',
      summary: `Get a clear picture of what a ${career.title} actually does and which school or college subjects help most (${usefulSubjectsText}).`,
      estimatedWeeks: 0,
      status: 'in-progress',
      linkedSkillNames: [career.domain],
      tasks: [
        {
          id: `${roadmapId}_t1_1`,
          title: `Read what a ${career.title} does day to day and note 2 parts that interest you`,
          completed: false,
        },
        {
          id: `${roadmapId}_t1_2`,
          title: `Review the helpful subjects and qualifications (${usefulSubjectsText})`,
          completed: false,
        },
      ],
      resources: dedupeResources(getResourcesForSkill(firstSkill, career.domain, broadCategory)),
    },
    {
      id: `${roadmapId}_step_2`,
      roadmapId,
      order: 2,
      title: '2. Learn the basics',
      phaseLabel: 'Stage 2 of 5',
      summary:
        knownSkills.length > 0
          ? `You already know ${knownSkills.slice(0, 2).join(' and ')}. Build comfort next in ${firstSkill} and ${secondSkill}.`
          : `Start gently with the core foundations for ${career.title}: ${firstSkill} and ${secondSkill}.`,
      estimatedWeeks: 0,
      status: 'upcoming',
      linkedSkillNames: prioritySkillsToLearn.slice(0, 2),
      tasks: [
        {
          id: `${roadmapId}_t2_1`,
          title: `Learn the beginner concepts of ${firstSkill}`,
          completed: false,
          linkedSkillName: firstSkill,
        },
        {
          id: `${roadmapId}_t2_2`,
          title: `Explore the introductory ideas behind ${secondSkill}`,
          completed: false,
          linkedSkillName: secondSkill,
        },
      ],
      resources: dedupeResources([
        ...getResourcesForSkill(firstSkill, career.domain, broadCategory),
        ...getResourcesForSkill(secondSkill, career.domain, broadCategory),
      ]),
    },
    {
      id: `${roadmapId}_step_3`,
      roadmapId,
      order: 3,
      title: '3. Practise important skills',
      phaseLabel: 'Stage 3 of 5',
      summary: `Turn reading into confidence through small, low-pressure practice activities in ${firstSkill} and ${secondSkill}.`,
      estimatedWeeks: 0,
      status: 'upcoming',
      linkedSkillNames: [firstSkill, secondSkill],
      tasks: [
        {
          id: `${roadmapId}_t3_1`,
          title:
            firstSkillObj?.suggestedLearningActivity ??
            `Complete one beginner practice exercise in ${firstSkill}`,
          completed: false,
          linkedSkillName: firstSkill,
        },
        {
          id: `${roadmapId}_t3_2`,
          title:
            secondSkillObj?.suggestedLearningActivity ??
            `Try a short guided exercise using ${secondSkill}`,
          completed: false,
          linkedSkillName: secondSkill,
        },
      ],
      resources: dedupeResources(getResourcesForSkill(secondSkill, career.domain, broadCategory)),
    },
    {
      id: `${roadmapId}_step_4`,
      roadmapId,
      order: 4,
      title: '4. Complete a practical project',
      phaseLabel: 'Stage 4 of 5',
      summary: `Create one real piece of work you can share with teachers, mentors, or include on your student resume.`,
      estimatedWeeks: 0,
      status: 'upcoming',
      linkedSkillNames: firstProject?.skillsPracticed ?? [firstSkill],
      tasks: [
        {
          id: `${roadmapId}_t4_1`,
          title: firstProject
            ? `Start "${firstProject.title}" in the Build tab`
            : `Choose a practical beginner project for ${career.title} in Build`,
          completed: false,
        },
        {
          id: `${roadmapId}_t4_2`,
          title: 'Finish your project, write a short 2-line summary, and mark it Completed in Build',
          completed: false,
        },
      ],
      resources: dedupeResources(
        getResourcesForSkill(
          firstProject?.skillsPracticed?.[0] ?? firstSkill,
          career.domain,
          broadCategory
        )
      ),
    },
    {
      id: `${roadmapId}_step_5`,
      roadmapId,
      order: 5,
      title: '5. Explore the next opportunity',
      phaseLabel: 'Stage 5 of 5',
      summary: stage5.summary,
      estimatedWeeks: 0,
      status: 'upcoming',
      linkedSkillNames: ['Resume', 'Opportunities'],
      tasks: [
        {
          id: `${roadmapId}_t5_1`,
          title: stage5.task1,
          completed: false,
        },
        {
          id: `${roadmapId}_t5_2`,
          title: stage5.task2,
          completed: false,
        },
      ],
      resources: dedupeResources(getResourcesForSkill('writing', career.domain, broadCategory)),
    },
  ];

  return {
    id: roadmapId,
    studentId: studentProfile.id,
    goalId,
    targetCareerId: career.id,
    targetCareerTitle: career.title,
    title: `${career.title} Roadmap`,
    isPersonalized: true,
    generationState: 'generated',
    completionPercent: 0,
    milestones,
    updatedAt: nowIso,
  };
}

export function recalculateRoadmapProgress(roadmap: CareerRoadmap): CareerRoadmap {
  let totalTasks = 0;
  let completedTasks = 0;

  const updatedMilestones = roadmap.milestones.map((m) => {
    const tasks = m.tasks ?? [];
    if (tasks.length === 0) {
      return m;
    }
    const done = tasks.filter((t) => t.completed).length;
    totalTasks += tasks.length;
    completedTasks += done;

    const status: RoadmapMilestone['status'] =
      done === tasks.length
        ? 'completed'
        : done > 0
        ? 'in-progress'
        : 'upcoming';

    return { ...m, status };
  });

  // Mark the first non-completed step as in-progress so student always sees where to focus
  const hasInProgress = updatedMilestones.some((m) => m.status === 'in-progress');
  if (!hasInProgress) {
    const firstUpcomingIdx = updatedMilestones.findIndex((m) => m.status === 'upcoming');
    if (firstUpcomingIdx >= 0) {
      updatedMilestones[firstUpcomingIdx] = {
        ...updatedMilestones[firstUpcomingIdx],
        status: 'in-progress',
      };
    }
  }

  const completionPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    ...roadmap,
    completionPercent,
    milestones: updatedMilestones,
  };
}

export function toggleRoadmapTaskInWorkspace(
  workspace: WorkspaceState,
  milestoneId: string,
  taskId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  let toggledTitle = '';
  let nowCompleted = false;

  const milestones = workspace.roadmap.milestones.map((m) => {
    if (m.id !== milestoneId) return m;
    const tasks = (m.tasks ?? []).map((t) => {
      if (t.id !== taskId) return t;
      toggledTitle = t.title;
      nowCompleted = !t.completed;
      return { ...t, completed: nowCompleted };
    });
    return { ...m, tasks };
  });

  if (!toggledTitle) return workspace;

  const updatedRoadmap = recalculateRoadmapProgress({
    ...workspace.roadmap,
    milestones,
    updatedAt: nowIso,
  });

  const activity = {
    id: `act_task_${Date.now()}`,
    studentId: workspace.studentProfile.id,
    category: 'roadmap' as const,
    title: nowCompleted ? 'Completed roadmap task' : 'Reopened roadmap task',
    detail: toggledTitle,
    timestamp: nowIso,
  };

  return {
    ...workspace,
    roadmap: updatedRoadmap,
    activities: [activity, ...workspace.activities].slice(0, 15),
    lastSyncedAt: nowIso,
  };
}

export function addSkillInWorkspace(
  workspace: WorkspaceState,
  rawSkillName: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const cleaned = rawSkillName.trim().slice(0, 60);
  if (!cleaned) return workspace;

  const lower = cleaned.toLowerCase();

  // Add to studentProfile.currentSkills if not present
  const hasInProfile = workspace.studentProfile.currentSkills.some(
    (s) => s.toLowerCase() === lower
  );
  const nextCurrentSkills = hasInProfile
    ? workspace.studentProfile.currentSkills
    : [...workspace.studentProfile.currentSkills, cleaned];

  // Update existing skill record or add a new one (removing illustrative skills once student adds real skills)
  const nonIllustrative = workspace.skills.filter((s) => s.source !== 'illustrative');
  const existingIdx = nonIllustrative.findIndex(
    (s) => s.name.toLowerCase() === lower
  );

  let updatedSkills: Skill[];
  if (existingIdx >= 0) {
    const existing = nonIllustrative[existingIdx];
    const nextProf = Math.max(existing.proficiency, 65);
    updatedSkills = nonIllustrative.map((s, idx) =>
      idx === existingIdx
        ? {
            ...s,
            proficiency: nextProf,
            level: proficiencyToLevel(nextProf),
            source: 'learning-module' as const,
            lastUpdatedAt: nowIso,
          }
        : s
    );
  } else {
    const newSkill: Skill = {
      id: `skill_learn_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      studentId: workspace.studentProfile.id,
      name: cleaned,
      category: inferSkillCategory(cleaned),
      proficiency: 65,
      level: proficiencyToLevel(65),
      source: 'learning-module',
      lastUpdatedAt: nowIso,
    };
    updatedSkills = [newSkill, ...nonIllustrative];
  }

  const activity = {
    id: `act_skill_${Date.now()}`,
    studentId: workspace.studentProfile.id,
    category: 'skill' as const,
    title: `Added skill: ${cleaned}`,
    detail: 'Saved to your student profile and learning tracker.',
    timestamp: nowIso,
  };

  return {
    ...workspace,
    studentProfile: {
      ...workspace.studentProfile,
      currentSkills: nextCurrentSkills,
      updatedAt: nowIso,
    },
    skills: updatedSkills,
    activities: [activity, ...workspace.activities].slice(0, 15),
    lastSyncedAt: nowIso,
  };
}

export function toggleLearningActivityInWorkspace(
  workspace: WorkspaceState,
  input: {
    id: string;
    skillName: string;
    moduleTitle: string;
    platform?: string;
    resourceUrl?: string;
  },
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const existing = workspace.learningProgress.find((item) => item.id === input.id);
  const willComplete = !(existing?.completed ?? false);

  let nextLearning: LearningProgress[];
  if (existing) {
    nextLearning = workspace.learningProgress.map((item) =>
      item.id === input.id
        ? {
            ...item,
            completed: willComplete,
            completionPercent: willComplete ? 100 : 0,
            hoursLogged: willComplete ? Math.max(item.hoursLogged, 2) : 0,
            lastStudiedAt: nowIso,
          }
        : item
    );
  } else {
    nextLearning = [
      {
        id: input.id,
        studentId: workspace.studentProfile.id,
        skillId: input.skillName.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
        skillName: input.skillName,
        moduleTitle: input.moduleTitle,
        platform: input.platform,
        resourceUrl: input.resourceUrl,
        hoursLogged: 2,
        targetHours: 2,
        completionPercent: 100,
        completed: true,
        lastStudiedAt: nowIso,
      },
      ...workspace.learningProgress,
    ];
  }

  // When a student completes a learning activity, also boost or record the skill cleanly
  let nextWorkspace: WorkspaceState = {
    ...workspace,
    learningProgress: nextLearning,
    lastSyncedAt: nowIso,
  };

  if (willComplete) {
    nextWorkspace = addSkillInWorkspace(nextWorkspace, input.skillName, nowIso);
    nextWorkspace = {
      ...nextWorkspace,
      learningProgress: nextLearning,
    };
  }

  return nextWorkspace;
}

export interface ProjectInput {
  title: string;
  summary: string;
  expectedOutcome?: string;
  status: Project['status'];
  difficulty?: 'Beginner' | 'Intermediate';
  careerId?: string;
  skillsUsed?: string[];
  repositoryUrl?: string;
  liveUrl?: string;
}

export function addProjectInWorkspace(
  workspace: WorkspaceState,
  input: ProjectInput,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const title = input.title.trim().slice(0, 120);
  if (!title) return workspace;

  const newProject: Project = {
    id: `proj_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    studentId: workspace.studentProfile.id,
    title,
    summary: input.summary.trim().slice(0, 400),
    expectedOutcome: input.expectedOutcome?.trim().slice(0, 240) || undefined,
    status: input.status,
    difficulty: input.difficulty ?? 'Beginner',
    careerId: input.careerId ?? workspace.discoveryState.primaryCareerId ?? undefined,
    linkedSkillIds: [],
    skillsUsed: (input.skillsUsed ?? []).slice(0, 8),
    repositoryUrl: input.repositoryUrl?.trim().slice(0, 300) || undefined,
    liveUrl: input.liveUrl?.trim().slice(0, 300) || undefined,
    updatedAt: nowIso,
  };

  const nextProjects = [newProject, ...workspace.projects];
  const hasPublished = nextProjects.some((p) => p.status === 'published');

  const activity = {
    id: `act_proj_${Date.now()}`,
    studentId: workspace.studentProfile.id,
    category: 'project' as const,
    title: `Added project: ${title}`,
    detail: `Status: ${newProject.status === 'published' ? 'Completed' : newProject.status === 'in-progress' ? 'In progress' : 'Planned'}.`,
    timestamp: nowIso,
  };

  return {
    ...workspace,
    projects: nextProjects,
    professionalProfile: {
      ...workspace.professionalProfile,
      portfolioPublished: hasPublished,
      updatedAt: nowIso,
    },
    activities: [activity, ...workspace.activities].slice(0, 15),
    lastSyncedAt: nowIso,
  };
}

export function updateProjectInWorkspace(
  workspace: WorkspaceState,
  projectId: string,
  patch: Partial<ProjectInput>,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const target = workspace.projects.find((p) => p.id === projectId);
  if (!target) return workspace;

  const nextProjects = workspace.projects.map((p) =>
    p.id === projectId
      ? {
          ...p,
          title: patch.title !== undefined ? patch.title.trim().slice(0, 120) || p.title : p.title,
          summary: patch.summary !== undefined ? patch.summary.trim().slice(0, 400) : p.summary,
          expectedOutcome:
            patch.expectedOutcome !== undefined
              ? patch.expectedOutcome.trim().slice(0, 240) || undefined
              : p.expectedOutcome,
          status: patch.status ?? p.status,
          repositoryUrl:
            patch.repositoryUrl !== undefined
              ? patch.repositoryUrl.trim().slice(0, 300) || undefined
              : p.repositoryUrl,
          liveUrl:
            patch.liveUrl !== undefined
              ? patch.liveUrl.trim().slice(0, 300) || undefined
              : p.liveUrl,
          updatedAt: nowIso,
        }
      : p
  );

  const hasPublished = nextProjects.some((p) => p.status === 'published');

  return {
    ...workspace,
    projects: nextProjects,
    professionalProfile: {
      ...workspace.professionalProfile,
      portfolioPublished: hasPublished,
      updatedAt: nowIso,
    },
    lastSyncedAt: nowIso,
  };
}

export function deleteProjectInWorkspace(
  workspace: WorkspaceState,
  projectId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const nextProjects = workspace.projects.filter((p) => p.id !== projectId);
  const hasPublished = nextProjects.some((p) => p.status === 'published');
  return {
    ...workspace,
    projects: nextProjects,
    professionalProfile: {
      ...workspace.professionalProfile,
      portfolioPublished: hasPublished,
      updatedAt: nowIso,
    },
    lastSyncedAt: nowIso,
  };
}

export interface ApplicationInput {
  company: string;
  roleTitle: string;
  type: 'Internship' | 'Job' | 'Competition' | 'Scholarship';
  stage: JobApplication['stage'];
  url?: string;
  notes?: string;
}

export function addApplicationInWorkspace(
  workspace: WorkspaceState,
  input: ApplicationInput,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const company = input.company.trim().slice(0, 100);
  const roleTitle = input.roleTitle.trim().slice(0, 120);
  if (!company || !roleTitle) return workspace;

  const newApp: JobApplication = {
    id: `app_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    studentId: workspace.studentProfile.id,
    company,
    roleTitle,
    type: input.type,
    stage: input.stage,
    url: input.url?.trim().slice(0, 300) || undefined,
    notes: input.notes?.trim().slice(0, 300) || undefined,
    appliedAt: input.stage === 'applied' ? nowIso : undefined,
    updatedAt: nowIso,
  };

  return {
    ...workspace,
    jobApplications: [newApp, ...workspace.jobApplications],
    lastSyncedAt: nowIso,
  };
}

export function updateApplicationStageInWorkspace(
  workspace: WorkspaceState,
  applicationId: string,
  stage: JobApplication['stage'],
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  return {
    ...workspace,
    jobApplications: workspace.jobApplications.map((app) =>
      app.id === applicationId
        ? {
            ...app,
            stage,
            appliedAt: stage === 'applied' && !app.appliedAt ? nowIso : app.appliedAt,
            updatedAt: nowIso,
          }
        : app
    ),
    lastSyncedAt: nowIso,
  };
}

export function deleteApplicationInWorkspace(
  workspace: WorkspaceState,
  applicationId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  return {
    ...workspace,
    jobApplications: workspace.jobApplications.filter((a) => a.id !== applicationId),
    lastSyncedAt: nowIso,
  };
}

export function updateProfessionalProfileInWorkspace(
  workspace: WorkspaceState,
  patch: Partial<
    Pick<
      ProfessionalProfile,
      'headline' | 'summary' | 'githubUrl' | 'linkedinUrl' | 'portfolioUrl'
    >
  >,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const nextProfile: ProfessionalProfile = {
    ...workspace.professionalProfile,
    headline:
      patch.headline !== undefined
        ? patch.headline.trim().slice(0, 160)
        : workspace.professionalProfile.headline,
    summary:
      patch.summary !== undefined
        ? patch.summary.trim().slice(0, 500)
        : workspace.professionalProfile.summary,
    githubUrl:
      patch.githubUrl !== undefined
        ? patch.githubUrl.trim().slice(0, 260) || undefined
        : workspace.professionalProfile.githubUrl,
    linkedinUrl:
      patch.linkedinUrl !== undefined
        ? patch.linkedinUrl.trim().slice(0, 260) || undefined
        : workspace.professionalProfile.linkedinUrl,
    portfolioUrl:
      patch.portfolioUrl !== undefined
        ? patch.portfolioUrl.trim().slice(0, 260) || undefined
        : workspace.professionalProfile.portfolioUrl,
    githubConnected: Boolean(
      (patch.githubUrl ?? workspace.professionalProfile.githubUrl)?.trim()
    ),
    linkedinConnected: Boolean(
      (patch.linkedinUrl ?? workspace.professionalProfile.linkedinUrl)?.trim()
    ),
    updatedAt: nowIso,
  };

  // Compute simple resume completeness %
  let checks = 0;
  if (workspace.studentProfile.name.trim()) checks += 1;
  if (nextProfile.headline.trim() && nextProfile.headline !== 'Student profile awaiting onboarding') checks += 1;
  if ((nextProfile.summary ?? '').trim().length >= 15) checks += 1;
  if (workspace.studentProfile.currentSkills.length > 0) checks += 1;
  if (workspace.projects.length > 0) checks += 1;
  nextProfile.resumeReadyPercent = Math.round((checks / 5) * 100);

  return {
    ...workspace,
    professionalProfile: nextProfile,
    lastSyncedAt: nowIso,
  };
}

export interface StudentDashboardSummary {
  careerTitle: string | null;
  careerDomain: string | null;
  roadmapCompletedTasks: number;
  roadmapTotalTasks: number;
  roadmapPercent: number;
  knownSkillsCount: number;
  requiredSkillsCount: number;
  learningActivitiesCompleted: number;
  learningPercent: number;
  activeProjectsCount: number;
  completedProjectsCount: number;
  nextAction: {
    title: string;
    description: string;
    buttonLabel: string;
    actionType: 'open-onboarding' | 'navigate';
    targetModule?: NavigationModuleId;
  };
}

/**
 * Pure summary powering the simplified 3-question Overview Dashboard:
 * 1. What career am I interested in?
 * 2. How far have I progressed?
 * 3. What should I do next?
 */
export function computeStudentDashboardSummary(
  workspace: WorkspaceState,
  primaryCareer?: CareerCatalogEntry
): StudentDashboardSummary {
  const career =
    primaryCareer ?? getCareerById(workspace.discoveryState?.primaryCareerId);

  const allTasks = workspace.roadmap.isPersonalized
    ? workspace.roadmap.milestones.flatMap((m) => m.tasks ?? [])
    : [];
  const roadmapTotalTasks = allTasks.length;
  const roadmapCompletedTasks = allTasks.filter((t) => t.completed).length;
  const roadmapPercent =
    roadmapTotalTasks > 0
      ? Math.round((roadmapCompletedTasks / roadmapTotalTasks) * 100)
      : 0;

  const demonstratedSkills = workspace.skills.filter(
    (s) => s.source !== 'illustrative' && s.source !== 'discover-gap' && s.proficiency > 0
  );
  const learningActivitiesCompleted = workspace.learningProgress.filter(
    (l) => l.completed || l.completionPercent >= 100
  ).length;

  let requiredSkillsCount = 0;
  let coveredCareerSkills = 0;
  if (career) {
    requiredSkillsCount = career.requiredTechnicalSkills.length;
    coveredCareerSkills = career.requiredTechnicalSkills.filter((req) =>
      hasDemonstratedSkill(req, workspace.studentProfile, workspace.skills)
    ).length;
  }

  const learningPercent =
    requiredSkillsCount > 0
      ? Math.min(
          100,
          Math.round(
            ((coveredCareerSkills + Math.min(learningActivitiesCompleted, requiredSkillsCount) * 0.4) /
              requiredSkillsCount) *
              100
          )
        )
      : Math.min(100, learningActivitiesCompleted * 20);

  const activeProjectsCount = workspace.projects.filter(
    (p) => p.status === 'planned' || p.status === 'in-progress'
  ).length;
  const completedProjectsCount = workspace.projects.filter(
    (p) => p.status === 'published'
  ).length;

  // Determine ONE clear, student-friendly Next Step
  let nextAction: StudentDashboardSummary['nextAction'];
  if (!workspace.studentProfile.onboardingCompleted) {
    nextAction = {
      title: 'Tell us about yourself',
      description:
        'Add your grade or degree, interests, and skills so we can suggest careers that fit you.',
      buttonLabel: 'Complete My Profile',
      actionType: 'open-onboarding',
    };
  } else if (!career) {
    nextAction = {
      title: 'Choose a career to explore',
      description:
        'Browse careers in Discover and pick one as your career goal to unlock your step-by-step plan.',
      buttonLabel: 'Explore Careers',
      actionType: 'navigate',
      targetModule: 'discover',
    };
  } else if (roadmapCompletedTasks === 0) {
    nextAction = {
      title: `Start your ${career.title} Roadmap`,
      description:
        'Open your 5-stage plan and check off your first task to start building momentum at your own pace.',
      buttonLabel: 'Open Roadmap',
      actionType: 'navigate',
      targetModule: 'roadmap',
    };
  } else if (coveredCareerSkills < requiredSkillsCount) {
    nextAction = {
      title: `Learn your next ${career.title} skill`,
      description:
        'Visit Learn to see the skills you need next and start a beginner-friendly lesson.',
      buttonLabel: 'Go to Learn',
      actionType: 'navigate',
      targetModule: 'learn',
    };
  } else if (workspace.projects.length === 0) {
    nextAction = {
      title: 'Start your first beginner project',
      description: `Pick a guided beginner project for ${career.title} in Build to practice what you learned.`,
      buttonLabel: 'Start a Project',
      actionType: 'navigate',
      targetModule: 'build',
    };
  } else if (completedProjectsCount === 0) {
    nextAction = {
      title: 'Finish your current project',
      description:
        'Mark your project as completed and add a link so it shows up in your portfolio.',
      buttonLabel: 'Open Build',
      actionType: 'navigate',
      targetModule: 'build',
    };
  } else {
    nextAction = {
      title: 'Prepare your resume and explore opportunities',
      description:
        'Open Career Launchpad to polish your student profile and look for beginner opportunities.',
      buttonLabel: 'Open Launchpad',
      actionType: 'navigate',
      targetModule: 'launchpad',
    };
  }

  return {
    careerTitle: career?.title ?? null,
    careerDomain: career?.domain ?? null,
    roadmapCompletedTasks,
    roadmapTotalTasks,
    roadmapPercent,
    knownSkillsCount: Math.max(
      demonstratedSkills.length,
      workspace.studentProfile.currentSkills.length
    ),
    requiredSkillsCount,
    learningActivitiesCompleted,
    learningPercent,
    activeProjectsCount,
    completedProjectsCount,
    nextAction,
  };
}

/**
 * Grounded built-in guide answers used cleanly when live AI chat is unavailable
 * (always transparently labeled as "Built-in Career Guide", never pretending to be live AI).
 */
export function buildBuiltInCareerGuideReply(
  question: string,
  workspace: WorkspaceState,
  primaryCareer?: CareerCatalogEntry
): string {
  const q = question.toLowerCase();
  const career =
    primaryCareer ?? getCareerById(workspace.discoveryState?.primaryCareerId);
  const summary = computeStudentDashboardSummary(workspace, career);
  const edu = getEducationStageProfile(workspace.studentProfile.academicYear);

  if (q.includes('career') || q.includes('choose') || q.includes('which') || q.includes('stream')) {
    if (career) {
      return `You are currently exploring ${career.title} (${career.domain}). At your stage (${edu.shortLabel}), remember that every career choice is a possibility you can test and adjust. Open Discover anytime to explore Science, Healthcare, Commerce, Arts & Law, Design, Core Engineering, Technology, or Media careers side by side.`;
    }
    return `Start in Discover by picking a broad area that makes you curious — like Science, Healthcare, Commerce, Arts & Law, Design, Core Engineering, Technology, or Media. Click any career name to see what it involves in plain language.`;
  }

  if (q.includes('roadmap') || q.includes('plan') || q.includes('step')) {
    if (!career) {
      return `Choose any career in Discover first. Roadmap immediately creates a 5-stage plan tailored to your education level (${edu.shortLabel}) that you can follow at your own pace.`;
    }
    return `For ${career.title}, you have finished ${summary.roadmapCompletedTasks} of ${summary.roadmapTotalTasks} roadmap tasks (${summary.roadmapPercent}%). Open Roadmap and focus on just one small task in your current stage at your own pace.`;
  }

  if (q.includes('learn') || q.includes('skill') || q.includes('course') || q.includes('resource')) {
    if (!career) {
      return `Visit Learn to record skills you already have, or select a career in Discover so Learn can show you the right skills and public learning platforms (such as Khan Academy, OpenStax, MIT OCW, NPTEL, Figma Learn, or freeCodeCamp).`;
    }
    const nextSkills = career.requiredTechnicalSkills.slice(0, 3).map((s) => s.name).join(', ');
    return `For ${career.title}, helpful skills to build include ${nextSkills}. Open the Learn tab to explore matching public learning platforms and check off beginner exercises as you go.`;
  }

  if (q.includes('project') || q.includes('build') || q.includes('portfolio')) {
    if (!career) {
      return `Open Build to record any school, college, or personal project — whether it is an experiment, case study, article, design, model, or app.`;
    }
    const idea = career.suggestedBeginnerProjects[0];
    return idea
      ? `A great starter project for ${career.title} is "${idea.title}": ${idea.scope} Open Build and click "Start This Project" to track it and include it on your resume later.`
      : `Open the Build tab to start a practical beginner project for ${career.title}.`;
  }

  if (q.includes('resume') || q.includes('cv') || q.includes('pdf') || q.includes('intern') || q.includes('scholarship') || q.includes('job') || q.includes('apply')) {
    return `Open Career Launchpad to use the 3-step Resume Builder (it can import your profile, skills, and projects automatically and download a clean PDF) or browse real public platforms for Internships, Scholarships, Competitions, Student Programs, and Entry-Level Jobs.`;
  }

  return career
    ? `Here is a quick snapshot for ${career.title} (${edu.shortLabel}): ${summary.roadmapPercent}% of your Roadmap completed, ${summary.knownSkillsCount} skills saved, and ${summary.completedProjectsCount} completed project(s). Your best next step: ${summary.nextAction.title}.`
    : `Welcome to CareerOS! For ${edu.shortLabel}, your best next step is: ${summary.nextAction.title} — ${summary.nextAction.description}`;
}
