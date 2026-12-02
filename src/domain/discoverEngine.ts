import {
  ALL_CAREER_DOMAINS,
  CAREER_CATALOG,
  getCareerById,
  inferBroadCategoryFromDomain,
} from '../data/careerCatalog';
import type {
  BroadCareerCategoryId,
  CareerCatalogEntry,
  CareerCompatibilityEvaluation,
  CareerDomainName,
  CareerGapItem,
  CareerGoal,
  CareerSkillRequirement,
  DiscoverState,
  Skill,
  SkillGapSeverity,
  StudentProfile,
  WorkspaceState,
} from '../types/domain';
import {
  buildNextBestMove,
  inferSkillCategory,
  proficiencyToLevel,
} from './careerEngine';
import { buildPersonalizedRoadmapForCareer } from './journeyEngine';

export const SCORE_WEIGHTS = {
  skillAlignment: 0.35,
  interestAlignment: 0.25,
  academicAlignment: 0.15,
  careerGoalAlignment: 0.15,
  learningCapacityAlignment: 0.1,
} as const;

export function createDefaultDiscoverState(
  nowIso: string = new Date().toISOString()
): DiscoverState {
  return {
    primaryCareerId: null,
    savedCareerIds: [],
    comparedCareerIds: [],
    viewedCareerIds: [],
    transferredGapCareerId: null,
    transferredGapSkills: [],
    lastUpdatedAt: nowIso,
  };
}

export function normalizeDiscoverState(
  raw: Partial<DiscoverState> | undefined,
  nowIso: string = new Date().toISOString()
): DiscoverState {
  if (!raw || typeof raw !== 'object') {
    return createDefaultDiscoverState(nowIso);
  }
  const validCareerId = (id: unknown): id is string =>
    typeof id === 'string' && Boolean(getCareerById(id));

  return {
    primaryCareerId: validCareerId(raw.primaryCareerId)
      ? raw.primaryCareerId
      : null,
    savedCareerIds: Array.isArray(raw.savedCareerIds)
      ? Array.from(new Set(raw.savedCareerIds.filter(validCareerId)))
      : [],
    comparedCareerIds: Array.isArray(raw.comparedCareerIds)
      ? Array.from(new Set(raw.comparedCareerIds.filter(validCareerId))).slice(0, 3)
      : [],
    viewedCareerIds: Array.isArray(raw.viewedCareerIds)
      ? Array.from(new Set(raw.viewedCareerIds.filter(validCareerId)))
      : [],
    transferredGapCareerId: validCareerId(raw.transferredGapCareerId)
      ? raw.transferredGapCareerId
      : null,
    transferredGapSkills: Array.isArray(raw.transferredGapSkills)
      ? raw.transferredGapSkills.filter((s): s is string => typeof s === 'string')
      : [],
    lastUpdatedAt:
      typeof raw.lastUpdatedAt === 'string' ? raw.lastUpdatedAt : nowIso,
  };
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#/.\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

function phraseMatchScore(haystackLower: string, needles: string[]): number {
  if (needles.length === 0 || !haystackLower.trim()) return 0;
  let hits = 0;
  const hayTokens = new Set(tokenize(haystackLower));
  for (const needle of needles) {
    const clean = needle.toLowerCase().trim();
    if (!clean) continue;
    if (haystackLower.includes(clean)) {
      hits += 1;
    } else {
      const needleTokens = tokenize(clean);
      if (
        needleTokens.length > 0 &&
        needleTokens.every((tok) => hayTokens.has(tok))
      ) {
        hits += 0.85;
      }
    }
  }
  return hits;
}

export function computeProfileCompleteness(profile: StudentProfile): {
  percent: number;
  confidenceLevel: 'Low' | 'Medium' | 'High';
  missingFields: string[];
} {
  const checks: Array<[boolean, string]> = [
    [Boolean(profile.name.trim()), 'Name'],
    [Boolean(profile.college.trim()), 'College'],
    [Boolean(profile.degree.trim()), 'Degree'],
    [Boolean(profile.academicYear), 'Academic year'],
    [profile.currentSkills.length > 0, 'Current skills'],
    [profile.interests.length > 0, 'Interests'],
    [profile.preferredCareerDomains.length > 0, 'Preferred career domains'],
    [profile.careerGoals.trim().length >= 12, 'Career goals'],
    [Boolean(profile.preferredLearningStyle), 'Preferred learning style'],
    [profile.availableStudyHoursPerWeek >= 1, 'Weekly study hours'],
    [Boolean(profile.location.trim()), 'Location'],
  ];

  const completed = checks.filter(([ok]) => ok).length;
  const missingFields = checks.filter(([ok]) => !ok).map(([, label]) => label);
  const percent = Math.round((completed / checks.length) * 100);

  if (!profile.onboardingCompleted || percent < 60) {
    return { percent, confidenceLevel: 'Low', missingFields };
  }
  if (percent >= 90 && profile.currentSkills.length >= 3) {
    return { percent, confidenceLevel: 'High', missingFields };
  }
  return { percent, confidenceLevel: 'Medium', missingFields };
}

/**
 * Extracts only actually demonstrated skills (excludes transferred 0% discover-gap
 * targets, and excludes illustrative sample skills once onboarding is completed).
 */
export function getDemonstratedSkills(
  profile: StudentProfile,
  skills: Skill[]
): Skill[] {
  return skills.filter((s) => {
    if (s.source === 'discover-gap') return false;
    if (profile.onboardingCompleted && s.source === 'illustrative') return false;
    return s.proficiency > 0;
  });
}

function matchSkillProficiency(
  req: CareerSkillRequirement,
  demonstratedSkills: Skill[]
): number {
  const aliases = [req.name.toLowerCase(), ...req.aliases.map((a) => a.toLowerCase())];
  let best = 0;

  for (const s of demonstratedSkills) {
    const lower = s.name.toLowerCase();
    const matched = aliases.some(
      (alias) => lower === alias || lower.includes(alias) || alias.includes(lower)
    );
    if (matched && s.proficiency > best) {
      best = s.proficiency;
    }
  }
  return best;
}

function classifyGapSeverity(
  req: CareerSkillRequirement,
  currentProficiency: number
): SkillGapSeverity {
  if (currentProficiency >= Math.round(req.targetProficiency * 0.85)) {
    return 'Already aligned';
  }
  if (currentProficiency > 0) {
    return 'Moderate';
  }
  if (req.importance === 'critical') return 'Critical';
  if (req.importance === 'high') return 'High priority';
  return 'Moderate';
}

function scoreSkillAlignment(
  career: CareerCatalogEntry,
  demonstratedSkills: Skill[]
): { score: number; gapAnalysis: CareerGapItem[] } {
  const weightByImportance = {
    critical: 3,
    high: 2,
    supporting: 1,
  } as const;

  let weightedEarned = 0;
  let totalWeight = 0;

  const gapAnalysis: CareerGapItem[] = career.requiredTechnicalSkills.map(
    (req) => {
      const currentProficiency = matchSkillProficiency(req, demonstratedSkills);
      const severity = classifyGapSeverity(req, currentProficiency);
      const w = weightByImportance[req.importance];
      totalWeight += w;

      const ratio = Math.min(1, currentProficiency / req.targetProficiency);
      weightedEarned += ratio * w;

      return {
        skillName: req.name,
        severity,
        currentProficiency,
        targetProficiency: req.targetProficiency,
        whyItMatters: req.whyItMatters,
        suggestedLearningActivity: req.suggestedLearningActivity,
        suggestedPortfolioProject: req.suggestedPortfolioProject,
      };
    }
  );

  const score =
    totalWeight > 0 ? Math.round((weightedEarned / totalWeight) * 100) : 0;

  // Sort gaps: Critical -> High priority -> Moderate -> Already aligned
  const severityRank: Record<SkillGapSeverity, number> = {
    Critical: 0,
    'High priority': 1,
    Moderate: 2,
    'Already aligned': 3,
  };
  gapAnalysis.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

  return { score, gapAnalysis };
}

function scoreInterestAlignment(
  career: CareerCatalogEntry,
  profile: StudentProfile
): number {
  const interestsText = profile.interests.join(' ').toLowerCase();
  const domainSelected = profile.preferredCareerDomains.some(
    (d) => d.toLowerCase() === career.domain.toLowerCase()
  );

  // Neutral baseline when student has not yet supplied interests or domains
  if (!interestsText.trim() && profile.preferredCareerDomains.length === 0) {
    return 35;
  }

  let score = 15; // baseline floor for exploratory breadth

  // Equal domain preference weighting across all 8 domains (no default bias)
  if (domainSelected) {
    score += 42;
  }

  const keywordPool = [
    ...career.interestKeywords,
    career.domain.toLowerCase(),
    career.title.toLowerCase(),
  ];
  const interestHits = phraseMatchScore(interestsText, keywordPool);
  // 1 strong match -> +22, 2+ matches -> up to +43
  const interestBonus = Math.min(43, Math.round(interestHits * 21.5));
  score += interestBonus;

  return Math.max(0, Math.min(100, score));
}

function scoreAcademicAlignment(
  career: CareerCatalogEntry,
  profile: StudentProfile
): number {
  const degreeLower = profile.degree.trim().toLowerCase();
  if (!degreeLower) {
    return 45; // neutral baseline when grade/degree is missing
  }

  // Class 9-10 students have not specialized yet — keep academic alignment open and fair across all streams!
  if (
    profile.academicYear === 'High School (Class 9–10)' ||
    /(class\s*9|class\s*10|grade\s*9|grade\s*10|high school)/.test(degreeLower)
  ) {
    const subjectHintMatch = (career.usefulSubjects ?? []).some((subj) =>
      degreeLower.includes(subj.toLowerCase().split(' ')[0])
    );
    return subjectHintMatch ? 78 : 68;
  }

  let score = 45; // transferable degree baseline

  const directMatch = career.relevantDegrees.some((deg) =>
    degreeLower.includes(deg) || deg.includes(degreeLower)
  );
  const adjacentMatch = career.adjacentDegrees.some((deg) =>
    degreeLower.includes(deg) || deg.includes(degreeLower)
  );

  if (directMatch) {
    score = 92;
  } else if (adjacentMatch) {
    score = 74;
  }

  // Academic year calibration relative to entry barrier
  const seniorYears = new Set([
    'Junior (Year 3)',
    'Senior (Year 4)',
    'Graduate / Masters',
    'Final Year / Recent Grad',
  ]);
  if (profile.academicYear && seniorYears.has(profile.academicYear)) {
    score = Math.min(100, score + 6);
  } else if (
    profile.academicYear === 'Freshman (Year 1)' &&
    career.marketContext.entryBarrier === 'High'
  ) {
    score = Math.max(30, score - 6);
  }

  return Math.max(0, Math.min(100, score));
}

function scoreCareerGoalAlignment(
  career: CareerCatalogEntry,
  profile: StudentProfile
): number {
  const goalsText = profile.careerGoals.trim().toLowerCase();
  const domainSelected = profile.preferredCareerDomains.some(
    (d) => d.toLowerCase() === career.domain.toLowerCase()
  );

  if (!goalsText && profile.preferredCareerDomains.length === 0) {
    return 35;
  }

  let score = 20;
  if (domainSelected) {
    score += 32;
  }

  const titleMatched =
    goalsText.includes(career.title.toLowerCase()) ||
    goalsText.includes(career.domain.toLowerCase());
  if (titleMatched) {
    score += 36;
  }

  const goalHits = phraseMatchScore(goalsText, career.goalKeywords);
  score += Math.min(48, Math.round(goalHits * 20));

  return Math.max(0, Math.min(100, score));
}

function scoreLearningCapacityAlignment(
  career: CareerCatalogEntry,
  profile: StudentProfile,
  missingSkillCount: number
): { score: number; estimatedLearningWeeks: number } {
  const hours =
    profile.availableStudyHoursPerWeek > 0
      ? profile.availableStudyHoursPerWeek
      : 8;

  const hoursRatio = hours / career.recommendedWeeklyHours;
  let score: number;
  if (hoursRatio >= 1.1) {
    score = 92;
  } else if (hoursRatio >= 0.85) {
    score = 82;
  } else if (hoursRatio >= 0.6) {
    score = 66;
  } else {
    score = 48;
  }

  if (
    profile.preferredLearningStyle &&
    career.bestLearningStyles.includes(profile.preferredLearningStyle)
  ) {
    score = Math.min(100, score + 8);
  }

  // Scale ramp weeks realistically based on remaining missing skills & weekly bandwidth
  const totalReq = career.requiredTechnicalSkills.length || 5;
  const gapRatio = Math.max(0.25, missingSkillCount / totalReq);
  const paceMultiplier = Math.max(0.65, Math.min(1.8, career.recommendedWeeklyHours / hours));
  const estimatedLearningWeeks = Math.max(
    4,
    Math.round(career.estimatedRampWeeks * gapRatio * paceMultiplier)
  );

  return { score, estimatedLearningWeeks };
}

function buildCompatibilityExplanation(
  career: CareerCatalogEntry,
  dimensions: CareerCompatibilityEvaluation['dimensions'],
  matchingStrengths: string[],
  missingRequirements: string[],
  isIllustrativeBaseline: boolean
): string {
  if (isIllustrativeBaseline) {
    return `Illustrative baseline estimate for ${career.title}. Complete your student profile so CareerOS can score your actual skills, degree, interests, and weekly study bandwidth fairly across all 8 domains.`;
  }

  const parts: string[] = [];

  if (matchingStrengths.length > 0) {
    parts.push(
      `Aligned through ${matchingStrengths.slice(0, 2).join(' and ')}`
    );
  } else if (dimensions.academicAlignment >= 75) {
    parts.push(`Strong academic foundation for ${career.domain}`);
  } else {
    parts.push(`Exploratory path in ${career.domain}`);
  }

  if (dimensions.interestAlignment >= 70) {
    parts.push('matches your stated interests and domain preferences');
  } else if (dimensions.careerGoalAlignment >= 70) {
    parts.push('directly supports your written career goal');
  }

  if (missingRequirements.length > 0) {
    parts.push(
      `focus next on ${missingRequirements.slice(0, 2).join(' and ')}`
    );
  } else {
    parts.push('core technical requirements are already covered at baseline');
  }

  return `${parts.join('; ')}.`;
}

export function evaluateCareerCompatibility(
  career: CareerCatalogEntry,
  profile: StudentProfile,
  skills: Skill[]
): CareerCompatibilityEvaluation {
  const completeness = computeProfileCompleteness(profile);
  const isIllustrativeBaseline = !profile.onboardingCompleted;
  const demonstratedSkills = getDemonstratedSkills(profile, skills);

  const { score: skillAlignment, gapAnalysis } = scoreSkillAlignment(
    career,
    demonstratedSkills
  );
  const interestAlignment = scoreInterestAlignment(career, profile);
  const academicAlignment = scoreAcademicAlignment(career, profile);
  const careerGoalAlignment = scoreCareerGoalAlignment(career, profile);

  const missingGaps = gapAnalysis.filter(
    (g) => g.severity !== 'Already aligned'
  );
  const criticalGapCount = gapAnalysis.filter(
    (g) => g.severity === 'Critical'
  ).length;

  const { score: learningCapacityAlignment, estimatedLearningWeeks } =
    scoreLearningCapacityAlignment(career, profile, missingGaps.length);

  const dimensions = {
    skillAlignment,
    interestAlignment,
    academicAlignment,
    careerGoalAlignment,
    learningCapacityAlignment,
  };

  const overallScore = Math.round(
    dimensions.skillAlignment * SCORE_WEIGHTS.skillAlignment +
      dimensions.interestAlignment * SCORE_WEIGHTS.interestAlignment +
      dimensions.academicAlignment * SCORE_WEIGHTS.academicAlignment +
      dimensions.careerGoalAlignment * SCORE_WEIGHTS.careerGoalAlignment +
      dimensions.learningCapacityAlignment *
        SCORE_WEIGHTS.learningCapacityAlignment
  );

  // Build top matching strengths (skills aligned/developing + academic/domain/schedule fits)
  const matchingStrengths: string[] = [];
  for (const item of gapAnalysis) {
    if (item.currentProficiency > 0) {
      matchingStrengths.push(item.skillName);
    }
  }
  if (academicAlignment >= 74 && profile.degree.trim()) {
    matchingStrengths.push(`${profile.degree.trim()} academic fit`);
  }
  if (
    profile.preferredCareerDomains.some(
      (d) => d.toLowerCase() === career.domain.toLowerCase()
    )
  ) {
    matchingStrengths.push(`Preferred domain (${career.domain})`);
  }
  if (learningCapacityAlignment >= 82 && profile.onboardingCompleted) {
    matchingStrengths.push(
      `${profile.availableStudyHoursPerWeek} hrs/wk study pace`
    );
  }

  const primaryMissing = missingGaps
    .filter((g) => g.severity === 'Critical' || g.severity === 'High priority')
    .map((g) => g.skillName);
  const moderateLevelUps = missingGaps
    .filter((g) => g.severity === 'Moderate')
    .map((g) =>
      g.currentProficiency > 0
        ? `Deepen ${g.skillName} (${g.currentProficiency}%→${g.targetProficiency}%)`
        : g.skillName
    );
  const missingRequirements = [...primaryMissing, ...moderateLevelUps];

  const explanation = buildCompatibilityExplanation(
    career,
    dimensions,
    matchingStrengths,
    missingRequirements,
    isIllustrativeBaseline
  );

  return {
    career,
    overallScore,
    dimensions,
    matchingStrengths: matchingStrengths.slice(0, 4),
    missingRequirements: missingRequirements.slice(0, 5),
    gapAnalysis,
    criticalGapCount,
    missingSkillCount: missingGaps.length,
    explanation,
    confidenceLevel: completeness.confidenceLevel,
    dataCompletenessPercent: completeness.percent,
    isIllustrativeBaseline,
    estimatedLearningWeeks,
  };
}

export function evaluateAllCareers(
  profile: StudentProfile,
  skills: Skill[]
): CareerCompatibilityEvaluation[] {
  const evaluations = CAREER_CATALOG.map((career) =>
    evaluateCareerCompatibility(career, profile, skills)
  );

  // Deterministic tie-breaking: higher overall score -> higher skill alignment -> fewer critical gaps -> alphabetical
  return evaluations.sort((a, b) => {
    if (b.overallScore !== a.overallScore) return b.overallScore - a.overallScore;
    if (b.dimensions.skillAlignment !== a.dimensions.skillAlignment) {
      return b.dimensions.skillAlignment - a.dimensions.skillAlignment;
    }
    if (a.criticalGapCount !== b.criticalGapCount) {
      return a.criticalGapCount - b.criticalGapCount;
    }
    return a.career.title.localeCompare(b.career.title);
  });
}

export interface DomainSummaryMetric {
  domain: CareerDomainName;
  shortDomain: string;
  careerCount: number;
  topScore: number;
  averageScore: number;
  topCareerTitle: string;
}

const SHORT_DOMAIN_LABELS: Record<CareerDomainName, string> = {
  'Science & Research': 'Science',
  'Medicine & Healthcare': 'Healthcare',
  'Commerce, Finance & Business': 'Commerce',
  'Arts, Humanities & Law': 'Arts & Law',
  'Design & Creative Fields': 'Design',
  'Civil & Core Engineering': 'Core Eng',
  'Software Engineering': 'Software Eng',
  'AI & Machine Learning': 'AI & ML',
  'Data Science & Analytics': 'Data & Analytics',
  'Product Management': 'Product Mgmt',
  'Cloud & DevOps': 'Cloud & DevOps',
  Cybersecurity: 'Cybersecurity',
  'UX & Product Design': 'UX & Design',
  'FinTech & Quantitative': 'FinTech & Quant',
  'Media, Education & Vocational': 'Media & Skills',
};

export function summarizeDomains(
  evaluations: CareerCompatibilityEvaluation[]
): DomainSummaryMetric[] {
  return ALL_CAREER_DOMAINS.map((domain) => {
    const items = evaluations.filter((e) => e.career.domain === domain);
    const top = items[0];
    const avg =
      items.length > 0
        ? Math.round(
            items.reduce((sum, e) => sum + e.overallScore, 0) / items.length
          )
        : 0;
    return {
      domain,
      shortDomain: SHORT_DOMAIN_LABELS[domain],
      careerCount: items.length,
      topScore: top?.overallScore ?? 0,
      averageScore: avg,
      topCareerTitle: top?.career.title ?? '',
    };
  }).sort((a, b) => b.topScore - a.topScore || b.averageScore - a.averageScore);
}

export type DiscoverSortBy =
  | 'compatibility'
  | 'fewest-gaps'
  | 'learning-effort'
  | 'title';

export interface DiscoverFilterOptions {
  search: string;
  domain: 'All' | 'Saved' | CareerDomainName;
  broadCategory?: BroadCareerCategoryId | 'All';
  subArea?: string | 'All';
  skillQuery: string;
  sortBy: DiscoverSortBy;
  savedCareerIds: string[];
}

export function filterAndSortEvaluations(
  evaluations: CareerCompatibilityEvaluation[],
  options: DiscoverFilterOptions
): CareerCompatibilityEvaluation[] {
  const q = options.search.trim().toLowerCase();
  const skillQ = options.skillQuery.trim().toLowerCase();
  const savedSet = new Set(options.savedCareerIds);

  const filtered = evaluations.filter((item) => {
    if (options.domain === 'Saved' && !savedSet.has(item.career.id)) {
      return false;
    }
    if (
      options.domain !== 'All' &&
      options.domain !== 'Saved' &&
      item.career.domain !== options.domain
    ) {
      return false;
    }

    if (options.broadCategory && options.broadCategory !== 'All') {
      const resolved =
        item.career.broadCategory ??
        inferBroadCategoryFromDomain(item.career.domain).broadCategory;
      if (resolved !== options.broadCategory) return false;
    }

    if (options.subArea && options.subArea !== 'All') {
      const resolvedSub =
        item.career.subArea ??
        inferBroadCategoryFromDomain(item.career.domain).subArea;
      if (resolvedSub !== options.subArea) return false;
    }

    if (q) {
      const searchable = [
        item.career.title,
        item.career.domain,
        item.career.subArea ?? '',
        item.career.shortDescription,
        ...(item.career.usefulSubjects ?? []),
        ...item.career.requiredTechnicalSkills.map((s) => s.name),
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(q)) return false;
    }

    if (skillQ) {
      const skillMatch = item.career.requiredTechnicalSkills.some(
        (s) =>
          s.name.toLowerCase().includes(skillQ) ||
          s.aliases.some((alias) => alias.toLowerCase().includes(skillQ))
      );
      if (!skillMatch) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (options.sortBy) {
      case 'fewest-gaps':
        if (a.missingSkillCount !== b.missingSkillCount) {
          return a.missingSkillCount - b.missingSkillCount;
        }
        return b.overallScore - a.overallScore;
      case 'learning-effort':
        if (a.estimatedLearningWeeks !== b.estimatedLearningWeeks) {
          return a.estimatedLearningWeeks - b.estimatedLearningWeeks;
        }
        return b.overallScore - a.overallScore;
      case 'title':
        return a.career.title.localeCompare(b.career.title);
      case 'compatibility':
      default:
        return b.overallScore - a.overallScore;
    }
  });

  return sorted;
}

// =========================================================================
// INTERCONNECTED WORKSPACE MUTATIONS (SINGLE SOURCE OF TRUTH)
// =========================================================================

export function toggleSavedCareerInWorkspace(
  workspace: WorkspaceState,
  careerId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const career = getCareerById(careerId);
  if (!career) return workspace;

  const current = normalizeDiscoverState(workspace.discoveryState, nowIso);
  const exists = current.savedCareerIds.includes(careerId);
  const savedCareerIds = exists
    ? current.savedCareerIds.filter((id) => id !== careerId)
    : [careerId, ...current.savedCareerIds];

  const activity = {
    id: `act_save_${Date.now()}`,
    studentId: workspace.studentProfile.id,
    category: 'discover' as const,
    title: exists
      ? `Removed ${career.title} from saved careers`
      : `Saved ${career.title} in Discover`,
    detail: `${career.domain} · ${savedCareerIds.length} saved career${savedCareerIds.length === 1 ? '' : 's'} tracked.`,
    timestamp: nowIso,
  };

  return {
    ...workspace,
    discoveryState: {
      ...current,
      savedCareerIds,
      lastUpdatedAt: nowIso,
    },
    activities: [activity, ...workspace.activities].slice(0, 15),
    lastSyncedAt: nowIso,
  };
}

export function recordViewedCareerInWorkspace(
  workspace: WorkspaceState,
  careerId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  if (!getCareerById(careerId)) return workspace;
  const current = normalizeDiscoverState(workspace.discoveryState, nowIso);
  if (current.viewedCareerIds.includes(careerId)) return workspace;

  return {
    ...workspace,
    discoveryState: {
      ...current,
      viewedCareerIds: [...current.viewedCareerIds, careerId],
      lastUpdatedAt: nowIso,
    },
  };
}

/**
 * Transfers missing skills for a career into the shared Skills model as tracked
 * learning targets (`proficiency: 0`, `source: 'discover-gap'`), never inventing
 * completed proficiencies or certifications.
 */
export function transferSkillGapsToWorkspace(
  workspace: WorkspaceState,
  careerId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const career = getCareerById(careerId);
  if (!career) return workspace;

  const evaluation = evaluateCareerCompatibility(
    career,
    workspace.studentProfile,
    workspace.skills
  );

  const missingGaps = evaluation.gapAnalysis.filter(
    (g) => g.severity !== 'Already aligned' && g.currentProficiency === 0
  );

  // Retain all student demonstrated skills + remove stale discover-gap rows from older selections
  const existingDemonstrated = workspace.skills.filter(
    (s) => s.source !== 'discover-gap'
  );
  const existingLower = new Set(
    existingDemonstrated.map((s) => s.name.toLowerCase())
  );

  const newGapSkills: Skill[] = missingGaps
    .filter((gap) => !existingLower.has(gap.skillName.toLowerCase()))
    .map((gap) => ({
      id: `skill_gap_${gap.skillName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      studentId: workspace.studentProfile.id,
      name: gap.skillName,
      category: inferSkillCategory(gap.skillName),
      proficiency: 0,
      level: proficiencyToLevel(0),
      source: 'discover-gap',
      targetProficiency: gap.targetProficiency,
      targetCareerId: career.id,
      lastUpdatedAt: nowIso,
    }));

  const updatedSkills = [...existingDemonstrated, ...newGapSkills];
  const currentDiscover = normalizeDiscoverState(workspace.discoveryState, nowIso);

  const activity = {
    id: `act_gaps_${Date.now()}`,
    studentId: workspace.studentProfile.id,
    category: 'skill' as const,
    title: `Sent ${newGapSkills.length} skill gap${newGapSkills.length === 1 ? '' : 's'} to Learn & Career Twin`,
    detail:
      newGapSkills.length > 0
        ? `Target role: ${career.title} (${newGapSkills.map((s) => s.name).join(', ')}).`
        : `All core technical requirements for ${career.title} are already present in your skill inventory.`,
    timestamp: nowIso,
  };

  const nextWorkspace: WorkspaceState = {
    ...workspace,
    skills: updatedSkills,
    discoveryState: {
      ...currentDiscover,
      transferredGapCareerId: career.id,
      transferredGapSkills: newGapSkills.map((s) => s.name),
      lastUpdatedAt: nowIso,
    },
    activities: [activity, ...workspace.activities].slice(0, 15),
    lastSyncedAt: nowIso,
  };

  return {
    ...nextWorkspace,
    recommendations: [buildNextBestMove(nextWorkspace)],
  };
}

/**
 * Selects a primary career across the entire CareerOS workspace:
 * 1. Updates shared CareerGoals
 * 2. Updates Career Twin target career (via discoveryState.primaryCareerId)
 * 3. Updates CareerRoadmap career context & milestones preview
 * 4. Transfers identified skill gaps to shared Skills model (0% target items)
 * 5. Makes selected career available to Learn & Upskill and Build & Showcase
 */
export function selectPrimaryCareerInWorkspace(
  workspace: WorkspaceState,
  careerId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const career = getCareerById(careerId);
  if (!career) return workspace;

  // First transfer missing skill gaps cleanly into shared Skills model
  const withGaps = transferSkillGapsToWorkspace(workspace, careerId, nowIso);
  const currentDiscover = normalizeDiscoverState(withGaps.discoveryState, nowIso);
  const savedCareerIds = currentDiscover.savedCareerIds.includes(careerId)
    ? currentDiscover.savedCareerIds
    : [careerId, ...currentDiscover.savedCareerIds];

  const primaryGoal: CareerGoal = {
    id: withGaps.careerGoals[0]?.id ?? 'goal_primary_1',
    studentId: withGaps.studentProfile.id,
    title:
      withGaps.studentProfile.careerGoals.trim() ||
      `Build readiness for ${career.title} in ${career.domain}`,
    targetDomain: career.domain,
    targetCareerId: career.id,
    targetCareerTitle: career.title,
    targetTimelineMonths: 12,
    status: 'active',
    priority: 'primary',
    createdAt: withGaps.careerGoals[0]?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };

  // Archive previous personalized roadmap before switching careers so completed tasks are never lost
  const nextArchivedRoadmaps = { ...(withGaps.archivedRoadmaps ?? {}) };
  const previousCareerId = withGaps.roadmap.targetCareerId;
  if (
    previousCareerId &&
    previousCareerId !== career.id &&
    withGaps.roadmap.isPersonalized &&
    withGaps.roadmap.milestones.length > 0
  ) {
    nextArchivedRoadmaps[previousCareerId] = {
      ...withGaps.roadmap,
      updatedAt: nowIso,
    };
  }

  const archivedForTarget = nextArchivedRoadmaps[career.id];
  const updatedRoadmap =
    archivedForTarget && archivedForTarget.milestones.length > 0
      ? {
          ...archivedForTarget,
          goalId: primaryGoal.id,
          updatedAt: nowIso,
        }
      : buildPersonalizedRoadmapForCareer(
          career,
          withGaps.studentProfile,
          withGaps.skills,
          primaryGoal.id,
          nowIso
        );

  const restoredNotice =
    archivedForTarget && archivedForTarget.completionPercent > 0
      ? `Restored your saved ${career.title} roadmap (${archivedForTarget.completionPercent}% complete).`
      : `Created your personalized 5-stage Roadmap, Learn skill plan, and beginner Build project ideas for ${career.title}.`;

  const updatedProfessionalProfile = {
    ...withGaps.professionalProfile,
    headline: withGaps.studentProfile.onboardingCompleted
      ? `${withGaps.studentProfile.degree} at ${withGaps.studentProfile.college} · Exploring ${career.title}`
      : `Future ${career.title}`,
    updatedAt: nowIso,
  };

  // Ensure preferred domains includes selected career domain at front without erasing others
  const nextPreferredDomains = [
    career.domain,
    ...withGaps.studentProfile.preferredCareerDomains.filter(
      (d) => d.toLowerCase() !== career.domain.toLowerCase()
    ),
  ];

  const activity = {
    id: `act_primary_${Date.now()}`,
    studentId: withGaps.studentProfile.id,
    category: 'discover' as const,
    title: `Chose ${career.title} as your career goal`,
    detail: restoredNotice,
    timestamp: nowIso,
  };

  const nextWorkspace: WorkspaceState = {
    ...withGaps,
    studentProfile: {
      ...withGaps.studentProfile,
      preferredCareerDomains: withGaps.studentProfile.onboardingCompleted
        ? nextPreferredDomains
        : withGaps.studentProfile.preferredCareerDomains,
      updatedAt: nowIso,
    },
    careerGoals: [primaryGoal, ...withGaps.careerGoals.slice(1)],
    roadmap: updatedRoadmap,
    archivedRoadmaps: nextArchivedRoadmaps,
    professionalProfile: updatedProfessionalProfile,
    discoveryState: {
      ...currentDiscover,
      primaryCareerId: career.id,
      savedCareerIds,
      lastUpdatedAt: nowIso,
    },
    activities: [activity, ...workspace.activities].slice(0, 15),
    lastSyncedAt: nowIso,
  };

  return {
    ...nextWorkspace,
    recommendations: [buildNextBestMove(nextWorkspace)],
  };
}
