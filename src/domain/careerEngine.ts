import { getCareerById } from '../data/careerCatalog';
import type {
  AcademicYear,
  CareerGoal,
  CareerReadinessBreakdown,
  CareerRecommendation,
  CareerTwinComparison,
  CareerTwinSkillMatch,
  LearningStyle,
  ProfileValidationErrors,
  ProficiencyLevel,
  Skill,
  SkillCategory,
  StudentProfile,
  StudentProfileInput,
  WeeklyTrajectoryPoint,
  WorkspaceState,
} from '../types/domain';

export const ACADEMIC_YEARS: readonly AcademicYear[] = [
  'High School (Class 9–10)',
  'High School (Class 11–12)',
  'Freshman (Year 1)',
  'Sophomore (Year 2)',
  'Junior (Year 3)',
  'Senior (Year 4)',
  'Graduate / Masters',
  'Final Year / Recent Grad',
];

export const LEARNING_STYLES: readonly LearningStyle[] = [
  'Project-Based Building',
  'Structured Video & Courses',
  'Interactive Reading & Docs',
  'Mentorship & Peer Study',
];

export const CAREER_DOMAINS: readonly string[] = [
  'Science & Research',
  'Medicine & Healthcare',
  'Commerce, Finance & Business',
  'Arts, Humanities & Law',
  'Design & Creative Fields',
  'Civil & Core Engineering',
  'Software Engineering',
  'AI & Machine Learning',
  'Data Science & Analytics',
  'Product Management',
  'Cloud & DevOps',
  'Cybersecurity',
  'UX & Product Design',
  'FinTech & Quantitative',
  'Media, Education & Vocational',
];

interface DomainRequirement {
  roleTitle: string;
  requiredSkills: Array<{ name: string; targetLevel: number; aliases?: string[] }>;
}

const DOMAIN_BENCHMARKS: Record<string, DomainRequirement> = {
  'Software Engineering': {
    roleTitle: 'Full-Stack Software Engineer',
    requiredSkills: [
      { name: 'TypeScript', targetLevel: 80, aliases: ['typescript', 'ts', 'javascript', 'js'] },
      { name: 'React & UI Systems', targetLevel: 75, aliases: ['react', 'next.js', 'nextjs', 'frontend', 'vue'] },
      { name: 'Data Structures & Algorithms', targetLevel: 80, aliases: ['dsa', 'algorithms', 'data structures', 'leetcode', 'c++', 'java'] },
      { name: 'Backend APIs & Databases', targetLevel: 75, aliases: ['node', 'node.js', 'express', 'sql', 'postgresql', 'mongodb', 'backend', 'python'] },
      { name: 'System Design & Git', targetLevel: 70, aliases: ['system design', 'git', 'docker', 'architecture'] },
    ],
  },
  'AI & Machine Learning': {
    roleTitle: 'Applied Machine Learning Engineer',
    requiredSkills: [
      { name: 'Python', targetLevel: 85, aliases: ['python'] },
      { name: 'PyTorch / Deep Learning', targetLevel: 75, aliases: ['pytorch', 'tensorflow', 'deep learning', 'ml', 'machine learning'] },
      { name: 'Linear Algebra & Statistics', targetLevel: 75, aliases: ['statistics', 'math', 'linear algebra', 'probability'] },
      { name: 'LLM & Prompt Engineering', targetLevel: 70, aliases: ['llm', 'genai', 'nlp', 'transformers', 'ai'] },
      { name: 'MLOps & Model Evaluation', targetLevel: 65, aliases: ['mlops', 'docker', 'aws', 'evaluation', 'sql'] },
    ],
  },
  'Data Science & Analytics': {
    roleTitle: 'Product Data Scientist',
    requiredSkills: [
      { name: 'SQL & Data Modeling', targetLevel: 85, aliases: ['sql', 'postgresql', 'bigquery', 'analytics'] },
      { name: 'Python & Pandas', targetLevel: 80, aliases: ['python', 'pandas', 'numpy', 'r'] },
      { name: 'Statistical Experimentation', targetLevel: 75, aliases: ['statistics', 'a/b testing', 'probability', 'experimentation'] },
      { name: 'Data Visualization', targetLevel: 70, aliases: ['tableau', 'power bi', 'matplotlib', 'visualization'] },
      { name: 'Business Storytelling', targetLevel: 70, aliases: ['communication', 'product analytics', 'storytelling'] },
    ],
  },
  'Product Management': {
    roleTitle: 'Associate Product Manager',
    requiredSkills: [
      { name: 'Product Strategy & Discovery', targetLevel: 80, aliases: ['product strategy', 'product management', 'discovery', 'roadmapping'] },
      { name: 'SQL & Product Metrics', targetLevel: 70, aliases: ['sql', 'analytics', 'metrics', 'data'] },
      { name: 'User Research & UX Fluency', targetLevel: 75, aliases: ['ux', 'figma', 'user research', 'design'] },
      { name: 'Technical Systems Literacy', targetLevel: 70, aliases: ['apis', 'engineering', 'python', 'javascript', 'software'] },
      { name: 'Stakeholder Execution', targetLevel: 75, aliases: ['communication', 'agile', 'leadership', 'writing'] },
    ],
  },
  'Cloud & DevOps': {
    roleTitle: 'Cloud Infrastructure Engineer',
    requiredSkills: [
      { name: 'Linux & Networking', targetLevel: 80, aliases: ['linux', 'networking', 'bash', 'shell'] },
      { name: 'Containers & Kubernetes', targetLevel: 75, aliases: ['docker', 'kubernetes', 'k8s', 'containers'] },
      { name: 'Cloud Architecture (AWS/GCP)', targetLevel: 80, aliases: ['aws', 'gcp', 'azure', 'cloud'] },
      { name: 'Infrastructure as Code', targetLevel: 70, aliases: ['terraform', 'ci/cd', 'github actions', 'iac'] },
      { name: 'Observability & Reliability', targetLevel: 70, aliases: ['monitoring', 'prometheus', 'python', 'go'] },
    ],
  },
  Cybersecurity: {
    roleTitle: 'Security Operations & AppSec Engineer',
    requiredSkills: [
      { name: 'Network Security Fundamentals', targetLevel: 80, aliases: ['networking', 'tcp/ip', 'security', 'firewalls'] },
      { name: 'Linux & Scripting', targetLevel: 75, aliases: ['linux', 'python', 'bash', 'scripting'] },
      { name: 'Application Security (OWASP)', targetLevel: 75, aliases: ['owasp', 'appsec', 'web security', 'pentesting'] },
      { name: 'Cloud IAM & Hardening', targetLevel: 70, aliases: ['iam', 'aws', 'gcp', 'cloud security'] },
      { name: 'Incident Response & Threat Modeling', targetLevel: 70, aliases: ['siem', 'threat modeling', 'forensics'] },
    ],
  },
  'UX & Product Design': {
    roleTitle: 'Product Designer',
    requiredSkills: [
      { name: 'Figma & Design Systems', targetLevel: 85, aliases: ['figma', 'design systems', 'ui', 'prototyping'] },
      { name: 'User Research & Synthesis', targetLevel: 75, aliases: ['user research', 'usability', 'interviews', 'ux'] },
      { name: 'Interaction & Information Architecture', targetLevel: 80, aliases: ['interaction design', 'wireframing', 'ia', 'flows'] },
      { name: 'Accessibility (WCAG)', targetLevel: 70, aliases: ['accessibility', 'wcag', 'a11y'] },
      { name: 'Frontend Literacy (HTML/CSS)', targetLevel: 65, aliases: ['html', 'css', 'tailwind', 'react'] },
    ],
  },
  'FinTech & Quantitative': {
    roleTitle: 'Quantitative Software Analyst',
    requiredSkills: [
      { name: 'Python & Numerical Computing', targetLevel: 85, aliases: ['python', 'numpy', 'scipy', 'c++'] },
      { name: 'Probability & Stochastic Math', targetLevel: 80, aliases: ['probability', 'statistics', 'math', 'calculus'] },
      { name: 'Algorithms & Low-Latency Systems', targetLevel: 80, aliases: ['algorithms', 'c++', 'dsa', 'systems'] },
      { name: 'SQL & Time-Series Data', targetLevel: 75, aliases: ['sql', 'time series', 'data', 'pandas'] },
      { name: 'Financial Markets Fundamentals', targetLevel: 70, aliases: ['finance', 'markets', 'economics', 'fintech'] },
    ],
  },
  'Science & Research': {
    roleTitle: 'Research Scientist',
    requiredSkills: [
      { name: 'Scientific Method & Experiment Design', targetLevel: 75, aliases: ['science', 'research', 'experiment', 'lab'] },
      { name: 'Biology / Chemistry / Physics Foundations', targetLevel: 75, aliases: ['biology', 'chemistry', 'physics'] },
      { name: 'Data Recording & Statistics', targetLevel: 70, aliases: ['statistics', 'data', 'excel', 'math'] },
      { name: 'Scientific Reading & Report Writing', targetLevel: 70, aliases: ['writing', 'report', 'communication'] },
    ],
  },
  'Medicine & Healthcare': {
    roleTitle: 'Doctor / Healthcare Professional',
    requiredSkills: [
      { name: 'Human Biology & Anatomy Basics', targetLevel: 80, aliases: ['biology', 'anatomy', 'physiology', 'medicine'] },
      { name: 'Chemistry & Pharmacology Basics', targetLevel: 75, aliases: ['chemistry', 'biochemistry', 'pharmacy'] },
      { name: 'Patient Communication & Empathy', targetLevel: 75, aliases: ['communication', 'empathy', 'counseling', 'care'] },
      { name: 'Observation & Clinical Reasoning', targetLevel: 75, aliases: ['observation', 'problem solving', 'diagnosis'] },
    ],
  },
  'Commerce, Finance & Business': {
    roleTitle: 'Financial & Business Analyst',
    requiredSkills: [
      { name: 'Accounting & Financial Statements', targetLevel: 80, aliases: ['accounting', 'commerce', 'bookkeeping', 'balance sheet'] },
      { name: 'Spreadsheets & Financial Modeling', targetLevel: 75, aliases: ['excel', 'spreadsheet', 'modeling', 'finance'] },
      { name: 'Economics & Business Strategy', targetLevel: 70, aliases: ['economics', 'business', 'marketing', 'strategy'] },
      { name: 'Clear Presentation & Communication', targetLevel: 70, aliases: ['communication', 'presentation', 'writing'] },
    ],
  },
  'Arts, Humanities & Law': {
    roleTitle: 'Legal, Policy & Humanities Specialist',
    requiredSkills: [
      { name: 'Critical Reading & Research', targetLevel: 80, aliases: ['reading', 'research', 'history', 'civics', 'law'] },
      { name: 'Clear Writing & Structured Arguments', targetLevel: 80, aliases: ['writing', 'essay', 'journalism', 'debate', 'legal'] },
      { name: 'Public Speaking & Communication', targetLevel: 75, aliases: ['public speaking', 'debate', 'communication', 'teaching'] },
      { name: 'Ethics & Civic Awareness', targetLevel: 70, aliases: ['ethics', 'policy', 'current affairs', 'sociology'] },
    ],
  },
  'Civil & Core Engineering': {
    roleTitle: 'Core Mechanical / Civil / Electrical Engineer',
    requiredSkills: [
      { name: 'Applied Physics & Mathematics', targetLevel: 80, aliases: ['physics', 'math', 'mechanics', 'calculus'] },
      { name: 'Technical Drawing & 3D CAD', targetLevel: 75, aliases: ['cad', 'autocad', 'drawing', 'sketching', '3d'] },
      { name: 'Materials, Circuits & Systems', targetLevel: 75, aliases: ['circuits', 'electronics', 'materials', 'structural', 'robotics'] },
      { name: 'Safety & Project Planning', targetLevel: 70, aliases: ['planning', 'estimation', 'safety', 'engineering'] },
    ],
  },
  'Design & Creative Fields': {
    roleTitle: 'Visual Designer / Architect',
    requiredSkills: [
      { name: 'Visual Composition & Sketching', targetLevel: 80, aliases: ['sketching', 'drawing', 'art', 'visual', 'color'] },
      { name: 'Typography & Layout Design', targetLevel: 75, aliases: ['typography', 'layout', 'graphic design', 'canva', 'figma'] },
      { name: 'Creative Problem Solving', targetLevel: 75, aliases: ['design', 'architecture', 'branding', 'creative'] },
      { name: 'Portfolio Storytelling', targetLevel: 70, aliases: ['portfolio', 'storytelling', 'presentation'] },
    ],
  },
  'Media, Education & Vocational': {
    roleTitle: 'Creative Media & Practical Specialist',
    requiredSkills: [
      { name: 'Storytelling & Communication', targetLevel: 75, aliases: ['storytelling', 'media', 'video', 'writing', 'communication'] },
      { name: 'Hands-On Craft & Production', targetLevel: 75, aliases: ['editing', 'filmmaking', 'cooking', 'coaching', 'solar', 'craft'] },
      { name: 'Planning & Teamwork', targetLevel: 70, aliases: ['planning', 'teamwork', 'organization', 'leadership'] },
    ],
  },
};

export function normalizeTagList(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of items) {
    const cleaned = raw.trim().replace(/\s+/g, ' ');
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
  }
  return result;
}

export function validateStudentProfileInput(
  input: StudentProfileInput
): ProfileValidationErrors {
  const errors: ProfileValidationErrors = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Enter your full name (at least 2 characters).';
  } else if (input.name.trim().length > 80) {
    errors.name = 'Name must be 80 characters or fewer.';
  }

  if (!input.college.trim() || input.college.trim().length < 2) {
    errors.college = 'Enter your school or college name.';
  }

  if (!input.degree.trim() || input.degree.trim().length < 2) {
    errors.degree = 'Specify your class, grade, or degree (e.g., Class 10 or B.S. Computer Science).';
  }

  if (!input.academicYear || !ACADEMIC_YEARS.includes(input.academicYear)) {
    errors.academicYear = 'Select your current academic level.';
  }

  const skills = normalizeTagList(input.currentSkills);
  if (skills.length === 0) {
    errors.currentSkills = 'Add at least one skill you know or are learning.';
  }

  const interests = normalizeTagList(input.interests);
  if (interests.length === 0) {
    errors.interests = 'Add at least one area of interest.';
  }

  const domains = normalizeTagList(input.preferredCareerDomains);
  if (domains.length === 0) {
    errors.preferredCareerDomains = 'Select at least one career category that interests you.';
  }

  if (!input.careerGoals.trim() || input.careerGoals.trim().length < 12) {
    errors.careerGoals =
      'Write at least 12 characters about what you hope to learn or become.';
  } else if (input.careerGoals.trim().length > 360) {
    errors.careerGoals = 'Keep your career goal summary under 360 characters.';
  }

  if (
    !input.preferredLearningStyle ||
    !LEARNING_STYLES.includes(input.preferredLearningStyle)
  ) {
    errors.preferredLearningStyle = 'Choose how you learn most effectively.';
  }

  if (
    typeof input.availableStudyHoursPerWeek !== 'number' ||
    Number.isNaN(input.availableStudyHoursPerWeek) ||
    input.availableStudyHoursPerWeek < 1 ||
    input.availableStudyHoursPerWeek > 60
  ) {
    errors.availableStudyHoursPerWeek =
      'Enter weekly study hours between 1 and 60.';
  }

  if (!input.location.trim() || input.location.trim().length < 2) {
    errors.location = 'Enter your city, state, or country.';
  }

  return errors;
}

export function inferSkillCategory(skillName: string): SkillCategory {
  const lower = skillName.toLowerCase();
  if (
    /(python|pytorch|tensorflow|ml|ai|data|sql|pandas|statistics|nlp|llm|analytics|biology|chemistry|genetics|research|lab)/.test(
      lower
    )
  ) {
    return 'Data & AI';
  }
  if (
    /(figma|ux|ui|design|product|strategy|wirefram|accessibility|sketching|typography|branding|graphic|architecture|storytelling|film|video)/.test(
      lower
    )
  ) {
    return 'Product & Design';
  }
  if (
    /(docker|kubernetes|aws|gcp|azure|cloud|linux|terraform|ci\/cd|system|security|network|cad|structural|mechanical|electrical|circuits|robotics|civil|thermodynamics|solar)/.test(
      lower
    )
  ) {
    return 'Engineering';
  }
  if (
    /(react|typescript|javascript|node|express|java|c\+\+|go|rust|html|css|git|next|excel|accounting|finance|modeling)/.test(
      lower
    )
  ) {
    return 'Technical';
  }
  return 'Foundations';
}

export function proficiencyToLevel(score: number): ProficiencyLevel {
  if (score >= 80) return 'Advanced';
  if (score >= 60) return 'Proficient';
  if (score >= 35) return 'Developing';
  return 'Beginner';
}

function estimateBaselineSkillProficiency(
  skillName: string,
  academicYear: AcademicYear | '',
  index: number
): number {
  const yearBonusMap: Record<string, number> = {
    'High School (Class 9–10)': 38,
    'High School (Class 11–12)': 42,
    'Freshman (Year 1)': 44,
    'Sophomore (Year 2)': 52,
    'Junior (Year 3)': 60,
    'Senior (Year 4)': 68,
    'Graduate / Masters': 74,
    'Final Year / Recent Grad': 70,
  };
  const base = yearBonusMap[academicYear] ?? 52;
  // Deterministic slight spread by name + order so cards feel realistic without randomness
  const hashOffset = (skillName.length * 3 + index * 5) % 15;
  return Math.min(86, Math.max(32, base + hashOffset - 6));
}

export function buildSkillsFromProfile(
  profile: StudentProfile,
  existingSkills: Skill[],
  nowIso: string
): Skill[] {
  const existingByLower = new Map(
    existingSkills.map((s) => [s.name.toLowerCase(), s])
  );
  const normalized = normalizeTagList(profile.currentSkills);

  return normalized.map((name, index) => {
    const existing = existingByLower.get(name.toLowerCase());
    if (existing && existing.source !== 'illustrative') {
      return {
        ...existing,
        name,
        lastUpdatedAt: nowIso,
      };
    }
    const proficiency = estimateBaselineSkillProficiency(
      name,
      profile.academicYear,
      index
    );
    return {
      id: existing?.id ?? `skill_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      studentId: profile.id,
      name,
      category: inferSkillCategory(name),
      proficiency,
      level: proficiencyToLevel(proficiency),
      source: 'onboarding',
      lastUpdatedAt: nowIso,
    };
  });
}

export function buildCareerTwinComparison(
  profile: StudentProfile,
  skills: Skill[],
  primaryCareerId?: string | null
): CareerTwinComparison {
  const selectedCareer = getCareerById(primaryCareerId);
  const primaryDomain =
    selectedCareer?.domain ||
    profile.preferredCareerDomains[0] ||
    'Software Engineering';
  const domainBenchmark =
    DOMAIN_BENCHMARKS[primaryDomain] ?? DOMAIN_BENCHMARKS['Software Engineering'];

  const targetRoleTitle = selectedCareer?.title ?? domainBenchmark.roleTitle;
  const requiredSkills = selectedCareer
    ? selectedCareer.requiredTechnicalSkills.map((s) => ({
        name: s.name,
        targetLevel: s.targetProficiency,
        aliases: s.aliases,
      }))
    : domainBenchmark.requiredSkills;

  const isIllustrativeBaseline = !profile.onboardingCompleted;

  // Exclude 0% transferred discover-gap targets from demonstrated skill inventory
  const activeSkills = skills.filter((s) => {
    if (s.source === 'discover-gap') return false;
    if (!isIllustrativeBaseline && s.source === 'illustrative') return false;
    return true;
  });

  const matches: CareerTwinSkillMatch[] = requiredSkills.map((req) => {
    const aliases = [req.name.toLowerCase(), ...(req.aliases ?? [])];
    const found = activeSkills.find((userSkill) => {
      const lower = userSkill.name.toLowerCase();
      return aliases.some(
        (alias) => lower.includes(alias) || alias.includes(lower)
      );
    });

    if (found) {
      const ratio = found.proficiency / req.targetLevel;
      return {
        skillName: req.name,
        requiredLevel: req.targetLevel,
        currentLevel: found.proficiency,
        status: ratio >= 0.85 ? 'matched' : 'developing',
      };
    }

    return {
      skillName: req.name,
      requiredLevel: req.targetLevel,
      currentLevel: 0,
      status: 'gap',
    };
  });

  const matchedSkills = matches.filter((m) => m.status !== 'gap');
  const skillGaps = matches.filter((m) => m.status === 'gap');

  const rawAlignment =
    matches.reduce(
      (sum, item) => sum + Math.min(1, item.currentLevel / item.requiredLevel),
      0
    ) / matches.length;

  const alignmentPercent = isIllustrativeBaseline
    ? 38
    : Math.round(rawAlignment * 100);

  return {
    targetCareerId: selectedCareer?.id,
    targetRoleTitle,
    targetDomain: primaryDomain,
    alignmentPercent,
    isIllustrativeBaseline,
    currentSkillsCount: activeSkills.length,
    matchedSkills,
    skillGaps,
    readinessNote: isIllustrativeBaseline
      ? selectedCareer
        ? `Target role set to ${selectedCareer.title} (${selectedCareer.domain}). Complete onboarding to map your actual skills against these requirements.`
        : 'Illustrative role benchmark shown. Complete onboarding to map your actual skills against target requirements.'
      : skillGaps.length === 0
      ? `Strong foundational coverage for ${targetRoleTitle}. Ready for portfolio projects and interview preparation in upcoming modules.`
      : `${skillGaps.length} priority skill gap${skillGaps.length > 1 ? 's' : ''} identified for ${targetRoleTitle}. Explore Discover for tailored learning activities and projects.`,
  };
}

export function calculateCareerReadiness(
  workspace: WorkspaceState
): CareerReadinessBreakdown {
  const { studentProfile, skills, projects, roadmap } = workspace;

  if (!studentProfile.onboardingCompleted) {
    return {
      overallScore: 42,
      isIllustrativeBaseline: true,
      statusLabel: 'Illustrative baseline',
      summary:
        'This sample readiness score illustrates how CareerOS weights your profile, skills, weekly cadence, and execution once onboarding is completed.',
      factors: [
        {
          id: 'factor_profile',
          label: 'Profile Foundation',
          score: 20,
          weightPercent: 25,
          detail: 'Complete onboarding to establish academic & domain baseline',
        },
        {
          id: 'factor_skills',
          label: 'Target Skill Alignment',
          score: 38,
          weightPercent: 35,
          detail: 'Illustrative sample — awaiting your verified skill inventory',
        },
        {
          id: 'factor_cadence',
          label: 'Weekly Study Commitment',
          score: 55,
          weightPercent: 20,
          detail: 'Target 8–15 focused hours/week for steady velocity',
        },
        {
          id: 'factor_execution',
          label: 'Projects & Roadmap Execution',
          score: 50,
          weightPercent: 20,
          detail: 'Tracks shipped projects and completed roadmap milestones',
        },
      ],
    };
  }

  // Live profile-derived calculation
  const profileChecks = [
    Boolean(studentProfile.name.trim()),
    Boolean(studentProfile.college.trim()),
    Boolean(studentProfile.degree.trim()),
    Boolean(studentProfile.academicYear),
    studentProfile.currentSkills.length >= 2,
    studentProfile.interests.length >= 1,
    studentProfile.preferredCareerDomains.length >= 1,
    studentProfile.careerGoals.trim().length >= 12,
    Boolean(studentProfile.preferredLearningStyle),
    studentProfile.availableStudyHoursPerWeek >= 1,
    Boolean(studentProfile.location.trim()),
  ];
  const profileScore = Math.round(
    (profileChecks.filter(Boolean).length / profileChecks.length) * 100
  );

  const primaryCareerId = workspace.discoveryState?.primaryCareerId ?? null;
  const demonstratedSkills = skills.filter(
    (s) => s.source !== 'discover-gap' && s.source !== 'illustrative'
  );
  const twin = buildCareerTwinComparison(studentProfile, skills, primaryCareerId);
  const skillScore = Math.max(
    twin.alignmentPercent,
    Math.min(75, demonstratedSkills.length * 14)
  );

  // Study commitment scales smoothly up to 15 hrs/week -> 100
  const cadenceScore = Math.min(
    100,
    Math.round((studentProfile.availableStudyHoursPerWeek / 15) * 100)
  );

  const shippedProjects = projects.filter((p) => p.status === 'published').length;
  const activeProjects = projects.filter((p) => p.status === 'in-progress').length;
  const executionScore = Math.min(
    100,
    Math.round(
      roadmap.completionPercent * 0.5 + shippedProjects * 25 + activeProjects * 15 + 20
    )
  );

  const overallScore = Math.round(
    profileScore * 0.25 +
      skillScore * 0.35 +
      cadenceScore * 0.2 +
      executionScore * 0.2
  );

  const statusLabel =
    overallScore >= 75
      ? 'Strong momentum'
      : overallScore >= 55
      ? 'Building traction'
      : 'Early foundation';

  return {
    overallScore,
    isIllustrativeBaseline: false,
    statusLabel,
    summary: `Calculated from ${studentProfile.name}'s saved profile, ${demonstratedSkills.length} demonstrated skills, and ${studentProfile.availableStudyHoursPerWeek} hrs/week commitment toward ${twin.targetRoleTitle}.`,
    factors: [
      {
        id: 'factor_profile',
        label: 'Profile Foundation',
        score: profileScore,
        weightPercent: 25,
        detail: `${studentProfile.degree} · ${studentProfile.academicYear}`,
      },
      {
        id: 'factor_skills',
        label: 'Target Skill Alignment',
        score: skillScore,
        weightPercent: 35,
        detail: `${twin.matchedSkills.length} of ${twin.matchedSkills.length + twin.skillGaps.length} benchmark areas covered`,
      },
      {
        id: 'factor_cadence',
        label: 'Weekly Study Commitment',
        score: cadenceScore,
        weightPercent: 20,
        detail: `${studentProfile.availableStudyHoursPerWeek} hrs/week (${studentProfile.preferredLearningStyle})`,
      },
      {
        id: 'factor_execution',
        label: 'Projects & Roadmap Execution',
        score: executionScore,
        weightPercent: 20,
        detail:
          projects.length > 0
            ? `${projects.length} tracked project${projects.length > 1 ? 's' : ''}`
            : 'Ready for Phase 2 roadmap & project tracking',
      },
    ],
  };
}

export function buildNextBestMove(
  workspace: WorkspaceState
): CareerRecommendation {
  const { studentProfile, skills } = workspace;
  const nowIso = workspace.lastSyncedAt;

  if (!studentProfile.onboardingCompleted) {
    return {
      id: 'rec_onboarding_primary',
      studentId: studentProfile.id,
      title: 'Complete your Student Career Profile',
      rationale:
        'Add your degree, skills, target domains, and weekly study bandwidth to replace illustrative baseline metrics with your live Career Readiness Index and Career Twin.',
      impactLabel: 'Unlocks live readiness calibration',
      actionLabel: 'Start Profile Onboarding',
      actionType: 'open-onboarding',
      priority: 'high',
      source: 'system-rule',
      createdAt: nowIso,
    };
  }

  const twin = buildCareerTwinComparison(
    studentProfile,
    skills,
    workspace.discoveryState?.primaryCareerId ?? null
  );
  const topGap = twin.skillGaps[0];

  if (!workspace.discoveryState?.primaryCareerId) {
    return {
      id: 'rec_discover_primary',
      studentId: studentProfile.id,
      title: topGap
        ? `Close priority gap: ${topGap.skillName} or compare paths in Discover`
        : 'Compare top-matching career paths in Discover',
      rationale: `Evaluate all 34 roles across 8 domains using your saved profile (${studentProfile.currentSkills.length} skills, ${studentProfile.availableStudyHoursPerWeek} hrs/week) and lock in a primary target career for your Career Twin and Roadmap.`,
      impactLabel: 'Personalizes Career Twin & Roadmap',
      actionLabel: 'Open Career Discover',
      actionType: 'navigate-module',
      targetModule: 'discover',
      priority: 'high',
      source: 'system-rule',
      createdAt: nowIso,
    };
  }

  if (topGap) {
    return {
      id: `rec_gap_${topGap.skillName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      studentId: studentProfile.id,
      title: `Close priority gap: ${topGap.skillName}`,
      rationale: `Your selected target career (${twin.targetRoleTitle}) expects ~${topGap.requiredLevel}% proficiency in ${topGap.skillName}. With ${studentProfile.availableStudyHoursPerWeek} hrs/week via ${studentProfile.preferredLearningStyle}, closing this gap lifts your Career Twin match fastest.`,
      impactLabel: `Target benchmark +${Math.round(topGap.requiredLevel * 0.25)} pts alignment`,
      actionLabel: 'Review Gaps in Discover',
      actionType: 'navigate-module',
      targetModule: 'discover',
      priority: 'high',
      source: 'system-rule',
      createdAt: nowIso,
    };
  }

  return {
    id: 'rec_roadmap_ready',
    studentId: studentProfile.id,
    title: 'Prepare your personalized execution roadmap',
    rationale: `Your baseline skills align strongly with ${twin.targetRoleTitle}. Review your skill inventory or refine your career goal so Phase 2 Roadmap generation starts from accurate data.`,
    impactLabel: 'Ready for personalized roadmap',
    actionLabel: 'Refine Career Profile',
    actionType: 'edit-profile',
    priority: 'medium',
    source: 'system-rule',
    createdAt: nowIso,
  };
}

export function buildWeeklyStudySeries(
  profile: StudentProfile
): WeeklyTrajectoryPoint[] {
  const target = profile.onboardingCompleted
    ? profile.availableStudyHoursPerWeek
    : 8;
  return [
    { week: 'Wk 1', plannedHours: Math.max(2, Math.round(target * 0.65)), benchmarkHours: 10 },
    { week: 'Wk 2', plannedHours: Math.max(3, Math.round(target * 0.8)), benchmarkHours: 10 },
    { week: 'Wk 3', plannedHours: Math.max(3, Math.round(target * 0.9)), benchmarkHours: 11 },
    { week: 'Wk 4', plannedHours: target, benchmarkHours: 12 },
    { week: 'Wk 5', plannedHours: Math.min(60, Math.round(target * 1.05)), benchmarkHours: 12 },
    { week: 'Wk 6', plannedHours: Math.min(60, Math.round(target * 1.1)), benchmarkHours: 14 },
  ];
}

export function syncProfileIntoWorkspace(
  prev: WorkspaceState,
  input: StudentProfileInput,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const wasCompleted = prev.studentProfile.onboardingCompleted;

  const updatedProfile: StudentProfile = {
    ...prev.studentProfile,
    name: input.name.trim(),
    college: input.college.trim(),
    degree: input.degree.trim(),
    academicYear: input.academicYear,
    currentSkills: normalizeTagList(input.currentSkills),
    interests: normalizeTagList(input.interests),
    preferredCareerDomains: normalizeTagList(input.preferredCareerDomains),
    careerGoals: input.careerGoals.trim(),
    preferredLearningStyle: input.preferredLearningStyle,
    availableStudyHoursPerWeek: Number(input.availableStudyHoursPerWeek),
    location: input.location.trim(),
    onboardingCompleted: true,
    updatedAt: nowIso,
  };

  const demonstratedSkills = buildSkillsFromProfile(
    updatedProfile,
    prev.skills.filter((s) => s.source !== 'discover-gap'),
    nowIso
  );
  const demonstratedLower = new Set(
    demonstratedSkills.map((s) => s.name.toLowerCase())
  );
  const retainedGapSkills = prev.skills.filter(
    (s) =>
      s.source === 'discover-gap' && !demonstratedLower.has(s.name.toLowerCase())
  );
  const updatedSkills = [...demonstratedSkills, ...retainedGapSkills];

  const selectedCareer = getCareerById(prev.discoveryState?.primaryCareerId);
  const primaryDomain =
    selectedCareer?.domain ||
    updatedProfile.preferredCareerDomains[0] ||
    'Software Engineering';

  const primaryGoal: CareerGoal = {
    id: prev.careerGoals[0]?.id ?? 'goal_primary_1',
    studentId: updatedProfile.id,
    title: updatedProfile.careerGoals,
    targetDomain: primaryDomain,
    targetCareerId: selectedCareer?.id,
    targetCareerTitle: selectedCareer?.title,
    targetTimelineMonths: 12,
    status: 'active',
    priority: 'primary',
    createdAt: prev.careerGoals[0]?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };

  const updatedRoadmap = {
    ...prev.roadmap,
    goalId: primaryGoal.id,
    targetCareerId: selectedCareer?.id,
    targetCareerTitle: selectedCareer?.title,
    title: selectedCareer
      ? `${selectedCareer.title} — Career Blueprint (${selectedCareer.domain})`
      : `${primaryDomain} — Foundation Blueprint`,
    updatedAt: nowIso,
  };

  const updatedProfessionalProfile = {
    ...prev.professionalProfile,
    headline: `${updatedProfile.degree} Student at ${updatedProfile.college} · Targeting ${selectedCareer?.title ?? primaryDomain}`,
    resumeReadyPercent: Math.max(prev.professionalProfile.resumeReadyPercent, 35),
    updatedAt: nowIso,
  };

  const newActivity = {
    id: `act_${Date.now()}`,
    studentId: updatedProfile.id,
    category: 'profile' as const,
    title: wasCompleted
      ? 'Updated student career profile'
      : 'Completed CareerOS onboarding',
    detail: `Calibrated ${updatedSkills.length} skills for ${primaryDomain} (${updatedProfile.availableStudyHoursPerWeek} hrs/week).`,
    timestamp: nowIso,
  };

  const nextWorkspace: WorkspaceState = {
    ...prev,
    studentProfile: updatedProfile,
    careerGoals: [primaryGoal, ...prev.careerGoals.slice(1)],
    skills: updatedSkills,
    roadmap: updatedRoadmap,
    professionalProfile: updatedProfessionalProfile,
    activities: [newActivity, ...prev.activities].slice(0, 12),
    notifications: prev.notifications.map((n) =>
      n.openOnboarding ? { ...n, read: true } : n
    ),
    lastSyncedAt: nowIso,
  };

  const nextMove = buildNextBestMove(nextWorkspace);

  return {
    ...nextWorkspace,
    recommendations: [nextMove],
  };
}
