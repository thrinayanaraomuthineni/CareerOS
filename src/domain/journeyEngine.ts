import { getCareerById } from '../data/careerCatalog';
import { getResourcesForSkill } from '../data/learningResources';
import type {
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

/**
 * Generates a personalized 6-step beginner-friendly Roadmap connected directly
 * to the student's chosen career and their existing skills.
 */
export function buildPersonalizedRoadmapForCareer(
  career: CareerCatalogEntry,
  studentProfile: StudentProfile,
  skills: Skill[],
  goalId: string,
  nowIso: string = new Date().toISOString()
): CareerRoadmap {
  const roadmapId = `roadmap_${career.id}`;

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

  const firstSkill = prioritySkillsToLearn[0] ?? career.requiredTechnicalSkills[0]?.name ?? 'Core Basics';
  const secondSkill = prioritySkillsToLearn[1] ?? career.requiredTechnicalSkills[1]?.name ?? 'Hands-On Tools';
  const thirdSkill = prioritySkillsToLearn[2] ?? career.requiredTechnicalSkills[2]?.name ?? 'Problem Solving';

  const firstProject = career.suggestedBeginnerProjects[0];
  const secondProject = career.suggestedBeginnerProjects[1];

  const milestones: RoadmapMilestone[] = [
    {
      id: `${roadmapId}_step_1`,
      roadmapId,
      order: 1,
      title: '1. Understand the basics',
      phaseLabel: 'Step 1 of 6',
      summary: `Learn what a ${career.title} does day to day and set up your study routine (${studentProfile.availableStudyHoursPerWeek || 6} hours/week).`,
      estimatedWeeks: 1,
      status: 'in-progress',
      linkedSkillNames: [career.domain],
      tasks: [
        {
          id: `${roadmapId}_t1_1`,
          title: `Read what a ${career.title} does and note 2 things you find interesting`,
          completed: false,
        },
        {
          id: `${roadmapId}_t1_2`,
          title: `Set aside a simple weekly study schedule (${studentProfile.availableStudyHoursPerWeek || 6} hrs/week)`,
          completed: false,
        },
      ],
      resources: dedupeResources(getResourcesForSkill(firstSkill, career.domain)),
    },
    {
      id: `${roadmapId}_step_2`,
      roadmapId,
      order: 2,
      title: '2. Learn the important skills',
      phaseLabel: 'Step 2 of 6',
      summary:
        knownSkills.length > 0
          ? `You already have a head start with ${knownSkills.slice(0, 2).join(' and ')}. Focus next on learning ${prioritySkillsToLearn.slice(0, 2).join(' and ')}.`
          : `Start with the most important beginner skills for a ${career.title}: ${prioritySkillsToLearn.slice(0, 2).join(' and ')}.`,
      estimatedWeeks: 4,
      status: 'upcoming',
      linkedSkillNames: prioritySkillsToLearn,
      tasks: [
        {
          id: `${roadmapId}_t2_1`,
          title: `Learn the fundamentals of ${firstSkill}`,
          completed: false,
          linkedSkillName: firstSkill,
        },
        {
          id: `${roadmapId}_t2_2`,
          title: `Learn the fundamentals of ${secondSkill}`,
          completed: false,
          linkedSkillName: secondSkill,
        },
        {
          id: `${roadmapId}_t2_3`,
          title: `Explore beginner concepts in ${thirdSkill}`,
          completed: false,
          linkedSkillName: thirdSkill,
        },
      ],
      resources: dedupeResources([
        ...getResourcesForSkill(firstSkill, career.domain),
        ...getResourcesForSkill(secondSkill, career.domain),
      ]),
    },
    {
      id: `${roadmapId}_step_3`,
      roadmapId,
      order: 3,
      title: '3. Practise through exercises',
      phaseLabel: 'Step 3 of 6',
      summary: `Turn what you read into real confidence by doing small guided exercises in ${firstSkill} and ${secondSkill}.`,
      estimatedWeeks: 3,
      status: 'upcoming',
      linkedSkillNames: [firstSkill, secondSkill],
      tasks: [
        {
          id: `${roadmapId}_t3_1`,
          title:
            career.requiredTechnicalSkills.find((s) => s.name === firstSkill)
              ?.suggestedLearningActivity ??
            `Complete 3 beginner practice exercises in ${firstSkill}`,
          completed: false,
          linkedSkillName: firstSkill,
        },
        {
          id: `${roadmapId}_t3_2`,
          title:
            career.requiredTechnicalSkills.find((s) => s.name === secondSkill)
              ?.suggestedLearningActivity ??
            `Complete a short guided challenge using ${secondSkill}`,
          completed: false,
          linkedSkillName: secondSkill,
        },
      ],
      resources: dedupeResources(getResourcesForSkill(secondSkill, career.domain)),
    },
    {
      id: `${roadmapId}_step_4`,
      roadmapId,
      order: 4,
      title: '4. Complete a project',
      phaseLabel: 'Step 4 of 6',
      summary: `Build a real beginner project you can proudly show to teachers, mentors, or future employers.`,
      estimatedWeeks: 3,
      status: 'upcoming',
      linkedSkillNames: firstProject?.skillsPracticed ?? [firstSkill],
      tasks: [
        {
          id: `${roadmapId}_t4_1`,
          title: firstProject
            ? `Start and plan "${firstProject.title}" in the Build tab`
            : `Pick and plan your first ${career.title} project in Build`,
          completed: false,
        },
        {
          id: `${roadmapId}_t4_2`,
          title: secondProject
            ? `Finish your first project (or try "${secondProject.title}" next)`
            : 'Finish your project and test that everything works smoothly',
          completed: false,
        },
      ],
      resources: dedupeResources(getResourcesForSkill('git', career.domain)),
    },
    {
      id: `${roadmapId}_step_5`,
      roadmapId,
      order: 5,
      title: '5. Build a portfolio',
      phaseLabel: 'Step 5 of 6',
      summary: `Organize your completed projects, write a clear short summary of what you built, and add your links.`,
      estimatedWeeks: 2,
      status: 'upcoming',
      linkedSkillNames: ['Portfolio', 'Communication'],
      tasks: [
        {
          id: `${roadmapId}_t5_1`,
          title: 'Upload your project or case study and add the link in Build',
          completed: false,
        },
        {
          id: `${roadmapId}_t5_2`,
          title: 'Write a simple 3-line summary of your skills and projects in Career Launchpad',
          completed: false,
        },
      ],
      resources: dedupeResources(getResourcesForSkill('github', career.domain)),
    },
    {
      id: `${roadmapId}_step_6`,
      roadmapId,
      order: 6,
      title: '6. Explore opportunities',
      phaseLabel: 'Step 6 of 6',
      summary: `Use Career Launchpad to prepare your resume, discover beginner competitions or internships, and track your applications.`,
      estimatedWeeks: 2,
      status: 'upcoming',
      linkedSkillNames: ['Resume', 'Opportunities'],
      tasks: [
        {
          id: `${roadmapId}_t6_1`,
          title: 'Review your resume summary in Career Launchpad',
          completed: false,
        },
        {
          id: `${roadmapId}_t6_2`,
          title: 'Save or apply to 1 student competition, program, or internship',
          completed: false,
        },
      ],
      resources: dedupeResources(getResourcesForSkill('product', career.domain)),
    },
  ];

  return {
    id: roadmapId,
    studentId: studentProfile.id,
    goalId,
    targetCareerId: career.id,
    targetCareerTitle: career.title,
    title: `${career.title} Learning Plan`,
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
        'Open your 6-step plan and check off your first task to start building momentum.',
      buttonLabel: 'Open Roadmap',
      actionType: 'navigate',
      targetModule: 'roadmap',
    };
  } else if (coveredCareerSkills < requiredSkillsCount) {
    nextAction = {
      title: `Learn your next ${career.title} skill`,
      description:
        'Visit Learn to see the skills you need next and start a beginner-friendly free lesson.',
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

  if (q.includes('career') || q.includes('choose') || q.includes('which')) {
    if (career) {
      return `Your current goal is ${career.title} (${career.domain}). If you want to compare it with another role, open Discover and click any career to read what they do day to day, what beginners learn first, and what projects help.`;
    }
    return `Start in Discover to browse all 34 careers across 8 categories. Click any career name that sounds interesting to read a simple breakdown, then click "Choose as My Career Goal" when you find one you like.`;
  }

  if (q.includes('roadmap') || q.includes('plan') || q.includes('step')) {
    if (!career) {
      return `First, pick a career in Discover. As soon as you choose a career goal, Roadmap creates a personal 6-step plan showing what to learn, practice, and build in order.`;
    }
    return `For ${career.title}, you have completed ${summary.roadmapCompletedTasks} of ${summary.roadmapTotalTasks} roadmap tasks (${summary.roadmapPercent}%). Open Roadmap and focus on checking off just one task in your current step this week.`;
  }

  if (q.includes('learn') || q.includes('skill') || q.includes('course') || q.includes('resource')) {
    if (!career) {
      return `Visit Learn to add skills you already know, or pick a career in Discover first so Learn can show you the exact beginner skills and free platforms (like freeCodeCamp, Khan Academy, Kaggle Learn, or Figma Learn) for that path.`;
    }
    const nextSkills = career.requiredTechnicalSkills.slice(0, 3).map((s) => s.name).join(', ');
    return `For ${career.title}, key skills to build include ${nextSkills}. Open the Learn tab to see which ones you already know, pick a free beginner platform, and check off activities as you practice.`;
  }

  if (q.includes('project') || q.includes('build') || q.includes('portfolio')) {
    if (!career) {
      return `Open Build to add any school or personal project you are working on. Once you pick a career in Discover, Build will also suggest beginner project ideas made for that role.`;
    }
    const idea = career.suggestedBeginnerProjects[0];
    return idea
      ? `A great beginner project for ${career.title} is "${idea.title}": ${idea.scope} Open the Build tab and click "Start This Project" to track your progress and add your GitHub or live link when done.`
      : `Open the Build tab to start a beginner project for ${career.title} and showcase it in your portfolio.`;
  }

  if (q.includes('resume') || q.includes('intern') || q.includes('job') || q.includes('apply')) {
    return `Open Career Launchpad to see your student Resume & Profile preview (it automatically includes your skills and finished projects) and browse real student platforms like LinkedIn, Internshala, MLH, and GitHub Student Pack to look for opportunities.`;
  }

  return career
    ? `Here is where you stand for ${career.title}: ${summary.roadmapPercent}% of your Roadmap done, ${summary.knownSkillsCount} skills tracked, and ${summary.completedProjectsCount} completed project(s). Your best next step right now: ${summary.nextAction.title}.`
    : `Welcome to CareerOS! Your best next step right now is: ${summary.nextAction.title} — ${summary.nextAction.description}`;
}
