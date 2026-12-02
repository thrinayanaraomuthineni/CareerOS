import type { CareerCatalogEntry, WorkspaceState } from '../types/domain';
import { getEducationStageProfile } from './educationHelper';

export interface AssistantHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AssistantStudentContext {
  profileCompleted: boolean;
  name: string;
  educationStageLabel: string;
  academicYear: string;
  degreeOrClass: string;
  location: string;
  interests: string[];
  preferredCareerDomains: string[];
  careerGoals: string;
  selectedCareer: {
    title: string;
    domain: string;
    broadCategory?: string;
    subArea?: string;
    usefulSubjects: string[];
    requiredSkills: string[];
  } | null;
  knownSkills: string[];
  roadmap: {
    title: string;
    completionPercent: number;
    currentStageTitle: string;
    completedTasks: string[];
    nextTasks: string[];
  } | null;
  learning: {
    completedCount: number;
    completedSkills: string[];
  };
  projects: Array<{
    title: string;
    status: string;
    skillsUsed: string[];
  }>;
  resume: {
    started: boolean;
    templateId?: string;
    hasEducation: boolean;
    skillsCount: number;
    projectsCount: number;
  };
}

export interface GeminiContentTurn {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

/**
 * Builds a clean, factual student context snapshot from the unified CareerOS workspace.
 * Never invents personal information when the profile is incomplete.
 */
export function buildStudentContextSnapshot(
  workspace: WorkspaceState,
  primaryCareer?: CareerCatalogEntry | null
): AssistantStudentContext {
  const { studentProfile, skills, roadmap, learningProgress, projects, resumeData } = workspace;
  const eduProfile = getEducationStageProfile(studentProfile.academicYear);

  const demonstratedSkills = Array.from(
    new Set([
      ...studentProfile.currentSkills.map((s) => s.trim()).filter(Boolean),
      ...skills
        .filter((s) => s.source !== 'illustrative' && s.source !== 'discover-gap' && s.proficiency > 0)
        .map((s) => s.name.trim())
        .filter(Boolean),
    ])
  ).slice(0, 20);

  let roadmapSummary: AssistantStudentContext['roadmap'] = null;
  if (roadmap.isPersonalized && roadmap.milestones.length > 0) {
    const currentStage =
      roadmap.milestones.find((m) => m.status === 'in-progress') ??
      roadmap.milestones.find((m) => m.status === 'upcoming') ??
      roadmap.milestones[roadmap.milestones.length - 1];

    const completedTasks = roadmap.milestones
      .flatMap((m) => m.tasks ?? [])
      .filter((t) => t.completed)
      .map((t) => t.title)
      .slice(0, 6);

    const nextTasks = (currentStage?.tasks ?? [])
      .filter((t) => !t.completed)
      .map((t) => t.title)
      .slice(0, 4);

    roadmapSummary = {
      title: roadmap.title,
      completionPercent: roadmap.completionPercent,
      currentStageTitle: currentStage?.title ?? roadmap.milestones[0].title,
      completedTasks,
      nextTasks,
    };
  }

  const completedLearning = learningProgress.filter(
    (item) => item.completed || item.completionPercent >= 100
  );
  const completedLearningSkills = Array.from(
    new Set(
      completedLearning
        .map((item) => item.skillName?.trim() || item.moduleTitle.trim())
        .filter(Boolean)
    )
  ).slice(0, 10);

  const resumeStarted = Boolean(
    resumeData &&
      (resumeData.fullName.trim() ||
        resumeData.summary.trim() ||
        resumeData.education.length > 0 ||
        resumeData.skills.length > 0 ||
        resumeData.projects.length > 0)
  );

  return {
    profileCompleted: Boolean(studentProfile.onboardingCompleted),
    name: studentProfile.name.trim(),
    educationStageLabel: studentProfile.academicYear ? eduProfile.shortLabel : 'Not specified yet',
    academicYear: studentProfile.academicYear || '',
    degreeOrClass: studentProfile.degree.trim(),
    location: studentProfile.location.trim(),
    interests: studentProfile.interests.slice(0, 12),
    preferredCareerDomains: studentProfile.preferredCareerDomains.slice(0, 8),
    careerGoals: studentProfile.careerGoals.trim(),
    selectedCareer: primaryCareer
      ? {
          title: primaryCareer.title,
          domain: primaryCareer.domain,
          broadCategory: primaryCareer.broadCategory,
          subArea: primaryCareer.subArea,
          usefulSubjects: (primaryCareer.usefulSubjects ?? []).slice(0, 5),
          requiredSkills: primaryCareer.requiredTechnicalSkills.slice(0, 6).map((s) => s.name),
        }
      : null,
    knownSkills: demonstratedSkills,
    roadmap: roadmapSummary,
    learning: {
      completedCount: completedLearning.length,
      completedSkills: completedLearningSkills,
    },
    projects: projects.slice(0, 6).map((p) => ({
      title: p.title,
      status: p.status === 'published' ? 'completed' : p.status,
      skillsUsed: (p.skillsUsed ?? []).slice(0, 5),
    })),
    resume: {
      started: resumeStarted,
      templateId: resumeData?.templateId,
      hasEducation: Boolean(resumeData && resumeData.education.length > 0),
      skillsCount: resumeData?.skills.length ?? 0,
      projectsCount: resumeData?.projects.length ?? 0,
    },
  };
}

/**
 * Builds the system instruction passed to Gemini so every answer is grounded in the
 * student's actual CareerOS workspace and adapts cleanly across all streams and stages.
 */
export function buildCareerAssistantSystemInstruction(
  ctx: AssistantStudentContext
): string {
  const studentContextLines: string[] = [];

  if (!ctx.profileCompleted) {
    studentContextLines.push(
      'Profile Status: INCOMPLETE (the student has not filled out their profile yet). Do NOT invent or assume their class, stream, location, or skills. Answer their question directly and clearly, and optionally ask 1–2 short questions about their class/degree or interests if helpful.'
    );
  } else {
    studentContextLines.push(
      `Profile Status: Completed`,
      `Student Name: ${ctx.name || 'Student'}`,
      `Education Level: ${ctx.academicYear || ctx.educationStageLabel}`,
      `Class / Degree / Stream: ${ctx.degreeOrClass || 'Not specified'}`,
      `Location: ${ctx.location || 'Not specified'}`,
      `Interests: ${ctx.interests.length > 0 ? ctx.interests.join(', ') : 'Still exploring'}`,
      `Preferred Career Areas: ${ctx.preferredCareerDomains.length > 0 ? ctx.preferredCareerDomains.join(', ') : 'Open'}`,
      `Career Goals: ${ctx.careerGoals || 'Exploring options'}`
    );
  }

  if (ctx.selectedCareer) {
    studentContextLines.push(
      `Selected Career Goal: ${ctx.selectedCareer.title} (Domain: ${ctx.selectedCareer.domain}${ctx.selectedCareer.subArea ? `, Specialisation: ${ctx.selectedCareer.subArea}` : ''})`,
      `Helpful Subjects for Goal: ${ctx.selectedCareer.usefulSubjects.join(', ') || 'General foundations'}`,
      `Key Skills for Goal: ${ctx.selectedCareer.requiredSkills.join(', ') || 'Core foundations'}`
    );
  } else {
    studentContextLines.push('Selected Career Goal: None chosen yet');
  }

  if (ctx.knownSkills.length > 0) {
    studentContextLines.push(`Student's Saved Skills: ${ctx.knownSkills.join(', ')}`);
  }

  if (ctx.roadmap) {
    studentContextLines.push(
      `Roadmap Progress: ${ctx.roadmap.title} — ${ctx.roadmap.completionPercent}% complete (Current stage: ${ctx.roadmap.currentStageTitle})`,
      ctx.roadmap.completedTasks.length > 0
        ? `Completed Roadmap Tasks: ${ctx.roadmap.completedTasks.join('; ')}`
        : 'Completed Roadmap Tasks: None yet',
      ctx.roadmap.nextTasks.length > 0
        ? `Next Roadmap Tasks: ${ctx.roadmap.nextTasks.join('; ')}`
        : ''
    );
  }

  if (ctx.learning.completedCount > 0) {
    studentContextLines.push(
      `Learning Activities Completed: ${ctx.learning.completedCount} (${ctx.learning.completedSkills.join(', ')})`
    );
  }

  if (ctx.projects.length > 0) {
    studentContextLines.push(
      `Projects in Build: ${ctx.projects.map((p) => `${p.title} [${p.status}]`).join('; ')}`
    );
  }

  if (ctx.resume.started) {
    studentContextLines.push(
      `Resume Builder: Started (Template: ${ctx.resume.templateId || 'classic'}, ${ctx.resume.skillsCount} skills, ${ctx.resume.projectsCount} projects)`
    );
  }

  return [
    'You are CareerOS Assistant, a warm, practical, and honest career guide for students from Class 9–10 through Class 11–12, undergraduate college, and early graduates.',
    '',
    'CORE RULES:',
    '1. Support ALL career streams equally — Science & Research, Medicine & Healthcare, Commerce & Finance, Arts, Humanities & Law, Design & Creative, Core Engineering, Technology & CS, and Media/Skill careers. Never push software/tech unless the student asks for it.',
    '2. Understand both Indian educational pathways (Class 10/12 streams: PCB, PCM, Commerce, Arts/Humanities; degrees like B.Com, BBA, BA, B.Sc, MBBS, LLB, B.Tech, B.Des, B.Arch; exams/qualifications like NEET, JEE, CUET, CLAT, CA, CS, CMA, UCEED, NID, GATE, UPSC) and general global pathways.',
    '3. Write in clear, calm, beginner-friendly language. Keep responses focused and easy to read (typically 120–220 words with short bullet points) unless the student explicitly asks for a detailed breakdown.',
    '4. Present career paths as open possibilities, never fixed destiny. Never promise fixed week timelines or rigid weekly study hours.',
    '5. STRICT HONESTY: Never invent live job openings, active internship listings, specific upcoming deadlines, unverified eligibility cutoffs, exact salaries, or made-up URLs. When mentioning public learning or opportunity platforms, stick to genuine well-known platforms (like Khan Academy, OpenStax, NPTEL, MIT OCW, freeCodeCamp, Figma Learn, Internshala, Unstop, National Scholarship Portal, LinkedIn) without claiming unverified pricing or active openings.',
    '6. Use the student context below naturally when relevant, and respect follow-up questions in the conversation history.',
    '',
    'STUDENT WORKSPACE CONTEXT:',
    ...studentContextLines.filter(Boolean),
  ].join('\n');
}

/**
 * Converts frontend chat history plus the new student question into valid, alternating
 * Gemini multi-turn `contents` (keeping the last 12 turns for fast, reliable context).
 */
export function buildGeminiConversationContents(
  history: AssistantHistoryTurn[],
  currentQuestion: string,
  maxHistoryTurns = 12
): GeminiContentTurn[] {
  const cleanedHistory = history
    .filter(
      (turn) =>
        (turn.role === 'user' || turn.role === 'assistant') &&
        typeof turn.text === 'string' &&
        turn.text.trim().length > 0
    )
    .slice(-maxHistoryTurns);

  const turns: GeminiContentTurn[] = [];

  for (const turn of cleanedHistory) {
    const geminiRole: 'user' | 'model' = turn.role === 'user' ? 'user' : 'model';
    const text = turn.text.trim().slice(0, 2000);

    // Gemini multi-turn history must start with a 'user' turn
    if (turns.length === 0 && geminiRole === 'model') {
      continue;
    }

    // Merge consecutive same-role turns so alternation is always strictly valid
    const prev = turns[turns.length - 1];
    if (prev && prev.role === geminiRole) {
      prev.parts.push({ text });
    } else {
      turns.push({ role: geminiRole, parts: [{ text }] });
    }
  }

  const trimmedQuestion = currentQuestion.trim().slice(0, 1200);
  const last = turns[turns.length - 1];
  if (last && last.role === 'user') {
    const lastText = last.parts[last.parts.length - 1]?.text;
    if (lastText !== trimmedQuestion) {
      last.parts.push({ text: trimmedQuestion });
    }
  } else {
    turns.push({ role: 'user', parts: [{ text: trimmedQuestion }] });
  }

  return turns;
}

export type AssistantErrorReason =
  | 'API_KEY_NOT_CONFIGURED'
  | 'AUTH_ERROR'
  | 'RATE_LIMIT'
  | 'TIMEOUT'
  | 'MODEL_ERROR'
  | 'EMPTY_RESPONSE'
  | 'UPSTREAM_ERROR';

export interface ClassifiedAssistantError {
  httpStatus: number;
  reason: AssistantErrorReason;
  userMessage: string;
}

/**
 * Translates Gemini / network / timeout errors into calm, student-friendly messages
 * without ever exposing API keys or raw technical stack traces.
 */
export function classifyAssistantError(error: unknown): ClassifiedAssistantError {
  const rawMessage =
    error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('aborted') ||
    (error instanceof Error && error.name === 'AbortError')
  ) {
    return {
      httpStatus: 504,
      reason: 'TIMEOUT',
      userMessage:
        'The assistant took too long to respond. Please try asking again.',
    };
  }

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('api key not valid') ||
    lower.includes('403') ||
    lower.includes('401')
  ) {
    return {
      httpStatus: 502,
      reason: 'AUTH_ERROR',
      userMessage:
        'The AI service credentials could not be verified on the server. Please check the GEMINI_API_KEY configuration in Settings > Secrets.',
    };
  }

  if (
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('429') ||
    lower.includes('rate limit')
  ) {
    return {
      httpStatus: 429,
      reason: 'RATE_LIMIT',
      userMessage:
        'The AI assistant is busy right now due to rate limits. Please wait a moment and try again.',
    };
  }

  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      httpStatus: 502,
      reason: 'MODEL_ERROR',
      userMessage:
        'The configured AI model is temporarily unavailable. Please try again in a moment.',
    };
  }

  return {
    httpStatus: 502,
    reason: 'UPSTREAM_ERROR',
    userMessage:
      'Sorry, the Career Assistant could not reach the AI service right now. Please try again.',
  };
}

/**
 * Distinguishes temporary upstream/network/rate-limit failures (safe for bounded retry)
 * from permanent configuration, authentication, or bad-request failures (must fail fast).
 */
export function isRetryableAssistantError(error: unknown): boolean {
  const rawMessage =
    error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  const lower = rawMessage.toLowerCase();

  // Permanent errors — never retry
  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('api_key_not_configured') ||
    lower.includes('permission_denied') ||
    lower.includes('invalid_argument') ||
    lower.includes('invalid_input') ||
    /\b400\b/.test(lower) ||
    /\b401\b/.test(lower) ||
    /\b403\b/.test(lower)
  ) {
    return false;
  }

  // Temporary rate-limit, transient server, timeout, or transport errors — safe to retry
  if (
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('rate limit') ||
    lower.includes('quota') ||
    lower.includes('500') ||
    lower.includes('502') ||
    lower.includes('503') ||
    lower.includes('504') ||
    lower.includes('unavailable') ||
    lower.includes('overloaded') ||
    lower.includes('internal') ||
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('fetch failed') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('socket') ||
    lower.includes('network')
  ) {
    return true;
  }

  return false;
}

/**
 * Extracts a bounded Retry-After delay (ms) if present in an upstream error message.
 */
export function extractRetryAfterMs(error: unknown): number | undefined {
  const rawMessage =
    error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  const match = rawMessage.match(/retry\s*(?:in|after)\s*(\d+(?:\.\d+)?)\s*(s|sec|seconds|ms)?/i);
  if (!match) return undefined;
  const value = Number(match[1]);
  if (!Number.isFinite(value) || value <= 0) return undefined;
  const unit = (match[2] ?? 's').toLowerCase();
  const ms = unit === 'ms' ? value : value * 1000;
  return Math.max(250, Math.min(4000, Math.round(ms)));
}

/**
 * Computes bounded exponential backoff with small jitter for automatic retries.
 * Attempt 0 -> ~650–900ms, Attempt 1 -> ~1450–1950ms, capped at 3500ms.
 */
export function computeRetryBackoffMs(
  attemptIndex: number,
  retryAfterMs?: number,
  randomFn: () => number = Math.random
): number {
  const safeAttempt = Math.max(0, Math.min(4, Math.floor(attemptIndex)));
  const baseMs = 650 * Math.pow(2.15, safeAttempt);
  const jitter = Math.round(Math.max(0, Math.min(1, randomFn())) * 280);
  const computed = Math.round(baseMs + jitter);
  if (typeof retryAfterMs === 'number' && Number.isFinite(retryAfterMs) && retryAfterMs > 0) {
    return Math.max(300, Math.min(3500, Math.round(Math.max(computed, retryAfterMs))));
  }
  return Math.max(300, Math.min(3500, computed));
}

