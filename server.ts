import 'dotenv/config';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { getCareerById } from './src/data/careerCatalog.ts';
import {
  buildCareerAssistantSystemInstruction,
  buildGeminiConversationContents,
  buildStudentContextSnapshot,
  classifyAssistantError,
  computeRetryBackoffMs,
  extractRetryAfterMs,
  isRetryableAssistantError,
  type AssistantHistoryTurn,
  type AssistantStudentContext,
} from './src/domain/assistantContext.ts';
import {
  syncProfileIntoWorkspace,
  validateStudentProfileInput,
} from './src/domain/careerEngine.ts';
import {
  evaluateCareerCompatibility,
  normalizeDiscoverState,
  recordViewedCareerInWorkspace,
  selectPrimaryCareerInWorkspace,
  toggleSavedCareerInWorkspace,
  transferSkillGapsToWorkspace,
} from './src/domain/discoverEngine.ts';
import {
  INTERVIEW_DIFFICULTIES,
  INTERVIEW_FOCUS_TYPES,
  buildInterviewFeedbackPrompt,
  buildInterviewQuestionPrompt,
  parseGeneratedInterviewQuestion,
  parseInterviewFeedback,
} from './src/domain/interviewEngine.ts';
import { createInitialWorkspace } from './src/services/seedData.ts';
import type {
  AuthUserAccount,
  CareerRoadmap,
  InterviewDifficulty,
  InterviewFocusType,
  InterviewPracticeQuestion,
  ResumeData,
  ResumeSectionId,
  ResumeTemplateId,
  StudentProfileInput,
  WorkspaceState,
} from './src/types/domain.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Fixed, server-confined storage paths (never accepts arbitrary user-supplied paths)
const DATA_DIR = path.resolve(process.cwd(), '.careeros-data');
const LEGACY_WORKSPACE_FILE = path.resolve(DATA_DIR, 'workspace.json');
const ACCOUNTS_FILE = path.resolve(DATA_DIR, 'accounts.json');
const SESSIONS_FILE = path.resolve(DATA_DIR, 'sessions.json');
const USERS_DIR = path.resolve(DATA_DIR, 'users');
const AVATARS_DIR = path.resolve(DATA_DIR, 'avatars');

const SESSION_COOKIE_NAME = 'careeros_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const SAFE_USER_ID_RE = /^usr_[a-zA-Z0-9_-]{8,40}$/;
const SAFE_AVATAR_FILE_RE = /^avatar_[a-zA-Z0-9_-]{8,80}\.(png|jpg|webp)$/;

interface StoredAccount {
  id: string;
  email: string;
  name: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

interface StoredSession {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

interface AuthenticatedRequest extends Request {
  authUser?: AuthUserAccount;
  sessionTokenHash?: string;
}

function ensureStorageDirs(): void {
  for (const dir of [DATA_DIR, USERS_DIR, AVATARS_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

function ensureSafePath(baseDir: string, filePath: string): void {
  const normalizedBase = baseDir + path.sep;
  if (!filePath.startsWith(normalizedBase)) {
    throw new Error('Invalid storage path boundary');
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  ensureSafePath(DATA_DIR, filePath);
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(raw) as T;
    }
  } catch {
    // Fall back safely if file is malformed
  }
  return fallback;
}

function writeJsonFile(filePath: string, value: unknown): void {
  ensureSafePath(DATA_DIR, filePath);
  ensureStorageDirs();
  try {
    fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only filesystems
  }
}

function loadAccounts(): StoredAccount[] {
  const raw = readJsonFile<unknown>(ACCOUNTS_FILE, []);
  return Array.isArray(raw) ? (raw as StoredAccount[]) : [];
}

function saveAccounts(accounts: StoredAccount[]): void {
  writeJsonFile(ACCOUNTS_FILE, accounts);
}

function loadSessions(): StoredSession[] {
  const raw = readJsonFile<unknown>(SESSIONS_FILE, []);
  if (!Array.isArray(raw)) return [];
  const now = Date.now();
  return (raw as StoredSession[]).filter(
    (s) => s && typeof s.tokenHash === 'string' && Date.parse(s.expiresAt) > now
  );
}

function saveSessions(sessions: StoredSession[]): void {
  writeJsonFile(SESSIONS_FILE, sessions);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const computed = Buffer.from(hashPassword(password, salt), 'hex');
    const expected = Buffer.from(expectedHash, 'hex');
    if (computed.length !== expected.length) return false;
    return crypto.timingSafeEqual(computed, expected);
  } catch {
    return false;
  }
}

function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function toPublicAccount(acc: StoredAccount): AuthUserAccount {
  return {
    id: acc.id,
    email: acc.email,
    name: acc.name,
    createdAt: acc.createdAt,
  };
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  const forwarded = String(req.headers['x-forwarded-proto'] ?? '').toLowerCase();
  const origin = String(req.headers.origin ?? '').toLowerCase();
  const appUrl = String(process.env.APP_URL ?? '').toLowerCase();
  return Boolean(
    req.secure ||
      forwarded.includes('https') ||
      origin.startsWith('https://') ||
      appUrl.startsWith('https://')
  );
}

function setSessionCookie(req: Request, res: Response, rawToken: string): void {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  const secure = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'HttpOnly',
    'Path=/',
    `Max-Age=${maxAgeSec}`,
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (secure) {
    parts.push('Secure', 'Partitioned');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const secure = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'Max-Age=0',
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (secure) {
    parts.push('Secure', 'Partitioned');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function createSessionForUser(userId: string): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const now = Date.now();
  const sessions = loadSessions().filter((s) => s.tokenHash !== tokenHash);
  sessions.push({
    tokenHash,
    userId,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
  });
  saveSessions(sessions);
  return { rawToken, tokenHash };
}

function extractRawSessionToken(req: Request): string | null {
  const authHeader = String(req.headers.authorization ?? '').trim();
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer.length >= 32) {
      return bearer;
    }
  }
  const cookies = parseCookies(req);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  if (cookieToken && cookieToken.length >= 32) {
    return cookieToken;
  }
  return null;
}

function resolveSessionUser(req: Request): {
  user: AuthUserAccount;
  tokenHash: string;
  rawToken: string;
} | null {
  const rawToken = extractRawSessionToken(req);
  if (!rawToken) return null;
  const tokenHash = hashSessionToken(rawToken);
  const sessions = loadSessions();
  const session = sessions.find((s) => s.tokenHash === tokenHash);
  if (!session) return null;
  const accounts = loadAccounts();
  const account = accounts.find((a) => a.id === session.userId);
  if (!account) return null;
  return { user: toPublicAccount(account), tokenHash, rawToken };
}

function hasMeaningfulLegacyWorkspace(): boolean {
  try {
    if (!fs.existsSync(LEGACY_WORKSPACE_FILE)) return false;
    const raw = JSON.parse(fs.readFileSync(LEGACY_WORKSPACE_FILE, 'utf-8')) as Partial<WorkspaceState>;
    if (!raw || typeof raw !== 'object') return false;
    return Boolean(
      raw.studentProfile?.onboardingCompleted ||
        raw.discoveryState?.primaryCareerId ||
        (raw.discoveryState?.savedCareerIds?.length ?? 0) > 0 ||
        (raw.projects?.length ?? 0) > 0
    );
  } catch {
    return false;
  }
}

function getUserWorkspaceFile(userId: string): string {
  if (!SAFE_USER_ID_RE.test(userId)) {
    throw new Error('Invalid user identifier');
  }
  const filePath = path.resolve(USERS_DIR, `${userId}.json`);
  ensureSafePath(USERS_DIR, filePath);
  return filePath;
}

const workspaceCache = new Map<string, WorkspaceState>();

function hydrateStoredWorkspace(
  parsed: WorkspaceState,
  account: AuthUserAccount
): WorkspaceState {
  const nowIso = parsed.lastSyncedAt || new Date().toISOString();
  return {
    ...parsed,
    studentProfile: {
      ...parsed.studentProfile,
      id: account.id,
      email: account.email,
      name: parsed.studentProfile.name?.trim() || account.name,
    },
    archivedRoadmaps:
      parsed.archivedRoadmaps && typeof parsed.archivedRoadmaps === 'object'
        ? parsed.archivedRoadmaps
        : {},
    discoveryState: normalizeDiscoverState(parsed.discoveryState, nowIso),
    storageProvider: 'local-api',
  };
}

function createFreshUserWorkspace(account: AuthUserAccount): WorkspaceState {
  const initial = createInitialWorkspace();
  return {
    ...initial,
    studentProfile: {
      ...initial.studentProfile,
      id: account.id,
      name: account.name,
      email: account.email,
    },
    archivedRoadmaps: {},
    storageProvider: 'local-api',
  };
}

function readUserWorkspace(account: AuthUserAccount): WorkspaceState {
  const cached = workspaceCache.get(account.id);
  if (cached) return cached;

  const filePath = getUserWorkspaceFile(account.id);
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw) as WorkspaceState;
      if (parsed && typeof parsed === 'object' && parsed.studentProfile) {
        const hydrated = hydrateStoredWorkspace(parsed, account);
        workspaceCache.set(account.id, hydrated);
        return hydrated;
      }
    }
  } catch {
    // Fall back to clean workspace if file was damaged
  }

  const fresh = createFreshUserWorkspace(account);
  writeUserWorkspace(account.id, fresh);
  return fresh;
}

function writeUserWorkspace(userId: string, state: WorkspaceState): void {
  const filePath = getUserWorkspaceFile(userId);
  const payload: WorkspaceState = { ...state, storageProvider: 'local-api' };
  workspaceCache.set(userId, payload);
  ensureStorageDirs();
  try {
    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only filesystems
  }
}

function deleteAvatarFileByUrl(avatarUrl: string | undefined): void {
  if (!avatarUrl || !avatarUrl.startsWith('/api/avatars/')) return;
  const filename = avatarUrl.slice('/api/avatars/'.length);
  if (!SAFE_AVATAR_FILE_RE.test(filename)) return;
  const fullPath = path.resolve(AVATARS_DIR, filename);
  try {
    ensureSafePath(AVATARS_DIR, fullPath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch {
    // Ignore cleanup failure
  }
}

function detectImageTypeFromMagicBytes(
  buf: Buffer
): { mime: 'image/png' | 'image/jpeg' | 'image/webp'; ext: 'png' | 'jpg' | 'webp' } | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  return null;
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeStringArray(value: unknown, maxItems = 25, maxLen = 60): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const VALID_RESUME_SECTIONS: readonly ResumeSectionId[] = [
  'summary',
  'education',
  'skills',
  'projects',
  'experience',
  'achievements',
  'certifications',
  'extracurriculars',
];

function sanitizeRoadmapObject(
  raw: unknown,
  fallback: CareerRoadmap,
  nowIso: string
): CareerRoadmap {
  if (!raw || typeof raw !== 'object') return fallback;
  const r = raw as Partial<CareerRoadmap>;
  if (!Array.isArray(r.milestones)) return fallback;
  return {
    ...fallback,
    ...r,
    title: sanitizeString(r.title, 140) || fallback.title,
    completionPercent: Math.max(0, Math.min(100, Number(r.completionPercent) || 0)),
    milestones: r.milestones.slice(0, 12).map((m) => ({
      ...m,
      id: sanitizeString(m.id, 80),
      title: sanitizeString(m.title, 140),
      phaseLabel: sanitizeString(m.phaseLabel, 60),
      summary: sanitizeString(m.summary, 400),
      tasks: Array.isArray(m.tasks)
        ? m.tasks.slice(0, 20).map((t) => ({
            id: sanitizeString(t.id, 80),
            title: sanitizeString(t.title, 200),
            completed: Boolean(t.completed),
            linkedSkillName: t.linkedSkillName
              ? sanitizeString(t.linkedSkillName, 80)
              : undefined,
          }))
        : undefined,
      resources: Array.isArray(m.resources)
        ? m.resources.slice(0, 6).map((resItem) => ({
            id: sanitizeString(resItem.id, 80),
            title: sanitizeString(resItem.title, 140),
            platform: sanitizeString(resItem.platform, 80),
            url: sanitizeString(resItem.url, 300),
            summary: sanitizeString(resItem.summary, 260),
            skillTags: sanitizeStringArray(resItem.skillTags, 8, 40),
            free: Boolean(resItem.free),
          }))
        : undefined,
    })),
    updatedAt: nowIso,
  };
}

function sanitizeResumeData(raw: unknown, nowIso: string): ResumeData | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Partial<ResumeData>;
  const templateId: ResumeTemplateId =
    r.templateId === 'modern' || r.templateId === 'minimal' ? r.templateId : 'classic';
  const sectionOrder: ResumeSectionId[] = Array.isArray(r.sectionOrder)
    ? Array.from(
        new Set(
          r.sectionOrder.filter((s): s is ResumeSectionId =>
            VALID_RESUME_SECTIONS.includes(s as ResumeSectionId)
          )
        )
      )
    : [...VALID_RESUME_SECTIONS];

  return {
    fullName: sanitizeString(r.fullName, 100),
    headline: sanitizeString(r.headline, 160),
    email: sanitizeString(r.email, 120),
    phone: sanitizeString(r.phone, 40),
    location: sanitizeString(r.location, 120),
    website: sanitizeString(r.website, 260),
    summary: sanitizeString(r.summary, 600),
    education: Array.isArray(r.education)
      ? r.education
          .filter((e) => e && typeof e === 'object')
          .slice(0, 8)
          .map((e, i) => ({
            id: sanitizeString(e.id, 64) || `edu_${i}`,
            institution: sanitizeString(e.institution, 140),
            qualification: sanitizeString(e.qualification, 140),
            year: sanitizeString(e.year, 40),
            details: e.details ? sanitizeString(e.details, 260) : undefined,
          }))
      : [],
    skills: sanitizeStringArray(r.skills, 40, 60),
    projects: Array.isArray(r.projects)
      ? r.projects
          .filter((p) => p && typeof p === 'object')
          .slice(0, 12)
          .map((p, i) => ({
            id: sanitizeString(p.id, 64) || `rproj_${i}`,
            title: sanitizeString(p.title, 120),
            category: p.category === 'Academic' ? 'Academic' : 'Personal',
            description: sanitizeString(p.description, 400),
            skills: p.skills ? sanitizeString(p.skills, 140) : undefined,
            link: p.link ? sanitizeString(p.link, 260) : undefined,
          }))
      : [],
    achievements: sanitizeStringArray(r.achievements, 15, 180),
    certifications: sanitizeStringArray(r.certifications, 15, 180),
    extracurriculars: sanitizeStringArray(r.extracurriculars, 15, 180),
    experience: Array.isArray(r.experience)
      ? r.experience
          .filter((e) => e && typeof e === 'object')
          .slice(0, 10)
          .map((e, i) => ({
            id: sanitizeString(e.id, 64) || `rexp_${i}`,
            role: sanitizeString(e.role, 120),
            organization: sanitizeString(e.organization, 120),
            duration: sanitizeString(e.duration, 60),
            description: sanitizeString(e.description, 400),
          }))
      : [],
    templateId,
    sectionOrder: sectionOrder.length > 0 ? sectionOrder : [...VALID_RESUME_SECTIONS],
    updatedAt: sanitizeString(r.updatedAt, 40) || nowIso,
  };
}

function getConfiguredGeminiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return key;
}

const PRIMARY_ASSISTANT_MODEL = 'gemini-3.1-flash-lite';
const FALLBACK_ASSISTANT_MODEL = 'gemini-4-hydrogen';
const GEMINI_TIMEOUT_MS = 14_000;
const MAX_PRIMARY_RETRIES = 1;

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sanitizeHistoryTurns(raw: unknown): AssistantHistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is { role?: unknown; text?: unknown } =>
      Boolean(item && typeof item === 'object')
    )
    .slice(-16)
    .map((item) => ({
      role: (item.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
      text: sanitizeString(item.text, 2000),
    }))
    .filter((item) => item.text.length > 0);
}

function sanitizeClientStudentContext(
  raw: unknown,
  fallback: AssistantStudentContext
): AssistantStudentContext {
  if (!raw || typeof raw !== 'object') return fallback;
  const c = raw as Partial<AssistantStudentContext>;
  const rawCareer = c.selectedCareer && typeof c.selectedCareer === 'object' ? c.selectedCareer : null;
  const rawRoadmap = c.roadmap && typeof c.roadmap === 'object' ? c.roadmap : null;
  const rawLearning = c.learning && typeof c.learning === 'object' ? c.learning : null;
  const rawResume = c.resume && typeof c.resume === 'object' ? c.resume : null;

  return {
    profileCompleted:
      typeof c.profileCompleted === 'boolean' ? c.profileCompleted : fallback.profileCompleted,
    name: typeof c.name === 'string' ? sanitizeString(c.name, 80) : fallback.name,
    educationStageLabel:
      typeof c.educationStageLabel === 'string'
        ? sanitizeString(c.educationStageLabel, 60)
        : fallback.educationStageLabel,
    academicYear:
      typeof c.academicYear === 'string' ? sanitizeString(c.academicYear, 60) : fallback.academicYear,
    degreeOrClass:
      typeof c.degreeOrClass === 'string'
        ? sanitizeString(c.degreeOrClass, 120)
        : fallback.degreeOrClass,
    location: typeof c.location === 'string' ? sanitizeString(c.location, 100) : fallback.location,
    interests: Array.isArray(c.interests)
      ? sanitizeStringArray(c.interests, 12, 60)
      : fallback.interests,
    preferredCareerDomains: Array.isArray(c.preferredCareerDomains)
      ? sanitizeStringArray(c.preferredCareerDomains, 8, 60)
      : fallback.preferredCareerDomains,
    careerGoals:
      typeof c.careerGoals === 'string' ? sanitizeString(c.careerGoals, 360) : fallback.careerGoals,
    selectedCareer: rawCareer
      ? {
          title: sanitizeString(rawCareer.title, 100),
          domain: sanitizeString(rawCareer.domain, 80),
          broadCategory: rawCareer.broadCategory
            ? sanitizeString(rawCareer.broadCategory, 40)
            : undefined,
          subArea: rawCareer.subArea ? sanitizeString(rawCareer.subArea, 80) : undefined,
          usefulSubjects: sanitizeStringArray(rawCareer.usefulSubjects, 6, 80),
          requiredSkills: sanitizeStringArray(rawCareer.requiredSkills, 8, 60),
        }
      : fallback.selectedCareer,
    knownSkills: Array.isArray(c.knownSkills)
      ? sanitizeStringArray(c.knownSkills, 20, 60)
      : fallback.knownSkills,
    roadmap: rawRoadmap
      ? {
          title: sanitizeString(rawRoadmap.title, 120),
          completionPercent: Math.max(0, Math.min(100, Number(rawRoadmap.completionPercent) || 0)),
          currentStageTitle: sanitizeString(rawRoadmap.currentStageTitle, 100),
          completedTasks: sanitizeStringArray(rawRoadmap.completedTasks, 6, 160),
          nextTasks: sanitizeStringArray(rawRoadmap.nextTasks, 4, 160),
        }
      : fallback.roadmap,
    learning: rawLearning
      ? {
          completedCount: Math.max(0, Math.min(200, Number(rawLearning.completedCount) || 0)),
          completedSkills: sanitizeStringArray(rawLearning.completedSkills, 10, 80),
        }
      : fallback.learning,
    projects: Array.isArray(c.projects)
      ? c.projects
          .filter((p) => p && typeof p === 'object')
          .slice(0, 6)
          .map((p) => ({
            title: sanitizeString(p.title, 120),
            status: sanitizeString(p.status, 30),
            skillsUsed: sanitizeStringArray(p.skillsUsed, 5, 50),
          }))
          .filter((p) => p.title.length > 0)
      : fallback.projects,
    resume: rawResume
      ? {
          started: Boolean(rawResume.started),
          templateId: rawResume.templateId ? sanitizeString(rawResume.templateId, 20) : undefined,
          hasEducation: Boolean(rawResume.hasEducation),
          skillsCount: Math.max(0, Math.min(50, Number(rawResume.skillsCount) || 0)),
          projectsCount: Math.max(0, Math.min(20, Number(rawResume.projectsCount) || 0)),
        }
      : fallback.resume,
  };
}

/**
 * Reliable Gemini call wrapper with bounded exponential backoff + jitter on temporary
 * errors (429, 500, 502, 503, 504, timeout, network), immediate fast-fail on permanent
 * errors (401, 403, 400, invalid API key), and secondary model fallback.
 */
async function generateAssistantContentWithFallback(
  ai: GoogleGenAI,
  contents: ReturnType<typeof buildGeminiConversationContents>,
  systemInstruction: string
): Promise<{ text: string; modelUsed: string; attempts: number }> {
  const attemptCall = async (model: string, useThinkingConfig: boolean) => {
    const config = useThinkingConfig
      ? {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        }
      : {
          systemInstruction,
        };

    const response = await withTimeout(
      ai.models.generateContent({
        model,
        contents,
        config,
      }),
      GEMINI_TIMEOUT_MS,
      `Gemini ${model}`
    );

    return (response.text ?? '').trim();
  };

  let attempts = 0;
  let lastPrimaryError: unknown = null;

  for (let retry = 0; retry <= MAX_PRIMARY_RETRIES; retry += 1) {
    attempts += 1;
    try {
      const text = await attemptCall(PRIMARY_ASSISTANT_MODEL, false);
      if (text) {
        return { text, modelUsed: PRIMARY_ASSISTANT_MODEL, attempts };
      }
      lastPrimaryError = new Error('Empty response from primary model');
    } catch (err) {
      lastPrimaryError = err;
      const summary = err instanceof Error ? err.message.slice(0, 140) : 'unknown error';

      // Never retry permanent auth / bad-request errors
      if (!isRetryableAssistantError(err)) {
        console.warn(
          `[CareerOS AI] Permanent error on ${PRIMARY_ASSISTANT_MODEL} (attempt ${attempts}): ${summary}`
        );
        throw err;
      }

      if (retry < MAX_PRIMARY_RETRIES) {
        const delayMs = computeRetryBackoffMs(retry, extractRetryAfterMs(err));
        console.warn(
          `[CareerOS AI] Temporary error on ${PRIMARY_ASSISTANT_MODEL} (attempt ${attempts}): ${summary}; retrying in ${delayMs}ms`
        );
        await sleep(delayMs);
        continue;
      }

      console.warn(
        `[CareerOS AI] Primary ${PRIMARY_ASSISTANT_MODEL} exhausted retries (${attempts} attempts); falling back to ${FALLBACK_ASSISTANT_MODEL}.`
      );
    }
  }

  // Secondary fallback model attempt (single bounded try)
  attempts += 1;
  try {
    const text = await attemptCall(FALLBACK_ASSISTANT_MODEL, true);
    if (text) {
      return { text, modelUsed: FALLBACK_ASSISTANT_MODEL, attempts };
    }
  } catch (fallbackErr) {
    console.warn(
      `[CareerOS AI] Fallback ${FALLBACK_ASSISTANT_MODEL} failed: ${
        fallbackErr instanceof Error ? fallbackErr.message.slice(0, 140) : 'unknown'
      }`
    );
    throw lastPrimaryError ?? fallbackErr;
  }

  if (lastPrimaryError) {
    throw lastPrimaryError;
  }
  return { text: '', modelUsed: FALLBACK_ASSISTANT_MODEL, attempts };
}

function requireCsrfGuard(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const customHeader = String(req.headers['x-requested-with'] ?? '');
  if (customHeader === 'CareerOS') {
    next();
    return;
  }
  const origin = req.headers.origin;
  const forwardedHost = String(req.headers['x-forwarded-host'] ?? '').split(',')[0]?.trim();
  const host = forwardedHost || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // Fall through to reject
    }
  }
  res.status(403).json({ error: 'Cross-site request rejected.' });
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const resolved = resolveSessionUser(req);
  if (!resolved) {
    res.status(401).json({
      available: false,
      reason: 'SESSION_REQUIRED',
      error: 'Please sign in to access your CareerOS workspace.',
    });
    return;
  }
  req.authUser = resolved.user;
  req.sessionTokenHash = resolved.tokenHash;
  next();
}

async function startServer() {
  ensureStorageDirs();
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Larger JSON body ONLY for profile avatar upload (2 MB image -> ~2.7 MB base64)
  app.use('/api/profile/avatar', express.json({ limit: '4mb' }));
  app.use(express.json({ limit: '512kb' }));

  // Security headers compatible with iframe preview environments
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health & safe capability readiness (booleans only, never exposes secrets)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      phase: 'CareerOS Galaxy',
      storageMode: 'local-development',
      geminiConfigured: Boolean(getConfiguredGeminiKey()),
      timestamp: new Date().toISOString(),
    });
  });

  // =========================================================================
  // AUTHENTICATION ENDPOINTS (Real scrypt + persistent HttpOnly sessions)
  // =========================================================================

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const resolved = resolveSessionUser(req);
    const accounts = loadAccounts();
    if (!resolved) {
      res.json({
        authenticated: false,
        user: null,
        sessionToken: null,
        hasLegacyData: accounts.length === 0 && hasMeaningfulLegacyWorkspace(),
      });
      return;
    }
    res.json({
      authenticated: true,
      user: resolved.user,
      sessionToken: resolved.rawToken,
      hasLegacyData: false,
    });
  });

  app.post('/api/auth/signup', requireCsrfGuard, (req: Request, res: Response) => {
    const body = req.body as {
      name?: unknown;
      email?: unknown;
      password?: unknown;
      importLegacyData?: unknown;
    } | null;

    const name = sanitizeString(body?.name, 80);
    const email = sanitizeString(body?.email, 120).toLowerCase();
    const password = typeof body?.password === 'string' ? body.password : '';
    const importLegacyData = Boolean(body?.importLegacyData);

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    const accounts = loadAccounts();
    if (accounts.some((a) => a.email === email)) {
      res.status(409).json({
        error: 'An account with this email already exists. Please log in instead.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const userId = `usr_${crypto.randomBytes(10).toString('hex')}`;
    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);

    const storedAccount: StoredAccount = {
      id: userId,
      email,
      name,
      passwordSalt: salt,
      passwordHash,
      createdAt: nowIso,
    };

    const isFirstAccount = accounts.length === 0;
    accounts.push(storedAccount);
    saveAccounts(accounts);

    const publicUser = toPublicAccount(storedAccount);

    let initialWorkspace = createFreshUserWorkspace(publicUser);
    if (importLegacyData && isFirstAccount && hasMeaningfulLegacyWorkspace()) {
      try {
        const legacy = JSON.parse(
          fs.readFileSync(LEGACY_WORKSPACE_FILE, 'utf-8')
        ) as WorkspaceState;
        if (legacy && typeof legacy === 'object' && legacy.studentProfile) {
          initialWorkspace = hydrateStoredWorkspace(legacy, publicUser);
        }
      } catch {
        // Keep clean workspace if legacy import fails
      }
    }

    writeUserWorkspace(publicUser.id, initialWorkspace);

    const { rawToken } = createSessionForUser(publicUser.id);
    setSessionCookie(req, res, rawToken);

    res.status(201).json({
      user: publicUser,
      workspace: initialWorkspace,
      sessionToken: rawToken,
    });
  });

  app.post('/api/auth/login', requireCsrfGuard, (req: Request, res: Response) => {
    const body = req.body as { email?: unknown; password?: unknown } | null;
    const email = sanitizeString(body?.email, 120).toLowerCase();
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!EMAIL_RE.test(email) || !password) {
      res.status(400).json({ error: 'Please enter both your email and password.' });
      return;
    }

    const accounts = loadAccounts();
    const account = accounts.find((a) => a.email === email);
    if (!account || !verifyPassword(password, account.passwordSalt, account.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const publicUser = toPublicAccount(account);
    const workspace = readUserWorkspace(publicUser);
    const { rawToken } = createSessionForUser(publicUser.id);
    setSessionCookie(req, res, rawToken);

    res.json({
      user: publicUser,
      workspace,
      sessionToken: rawToken,
    });
  });

  app.post('/api/auth/logout', requireCsrfGuard, (req: Request, res: Response) => {
    const resolved = resolveSessionUser(req);
    if (resolved) {
      const remaining = loadSessions().filter((s) => s.tokenHash !== resolved.tokenHash);
      saveSessions(remaining);
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // =========================================================================
  // AVATAR STATIC SERVING & UPLOAD (Magic-byte validated, path-confined)
  // =========================================================================

  app.get('/api/avatars/:filename', (req: Request, res: Response) => {
    const filename = sanitizeString(req.params.filename, 100);
    if (!SAFE_AVATAR_FILE_RE.test(filename)) {
      res.status(400).json({ error: 'Invalid avatar path.' });
      return;
    }
    const fullPath = path.resolve(AVATARS_DIR, filename);
    try {
      ensureSafePath(AVATARS_DIR, fullPath);
    } catch {
      res.status(400).json({ error: 'Invalid avatar path.' });
      return;
    }
    if (!fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'Avatar not found.' });
      return;
    }

    const ext = path.extname(filename).toLowerCase();
    const contentType =
      ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.sendFile(fullPath);
  });

  app.post(
    '/api/profile/avatar',
    requireCsrfGuard,
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const body = req.body as { dataUrl?: unknown } | null;
      const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl.trim() : '';

      const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\s]+)$/);
      if (!match) {
        res.status(400).json({
          error: 'Please upload a valid PNG, JPEG, or WebP image file.',
        });
        return;
      }

      const declaredMime = match[1];
      const base64Payload = match[2].replace(/\s+/g, '');
      const buffer = Buffer.from(base64Payload, 'base64');

      if (buffer.length === 0 || buffer.length > MAX_AVATAR_BYTES) {
        res.status(400).json({
          error: 'Profile picture must be smaller than 2 MB.',
        });
        return;
      }

      const detected = detectImageTypeFromMagicBytes(buffer);
      if (!detected || detected.mime !== declaredMime) {
        res.status(400).json({
          error: 'The uploaded file does not appear to be a valid PNG, JPEG, or WebP image.',
        });
        return;
      }

      ensureStorageDirs();
      const workspace = readUserWorkspace(user);
      const oldAvatarUrl = workspace.studentProfile.avatarUrl;

      const filename = `avatar_${user.id}_${crypto.randomBytes(6).toString('hex')}.${detected.ext}`;
      const fullPath = path.resolve(AVATARS_DIR, filename);
      ensureSafePath(AVATARS_DIR, fullPath);

      try {
        fs.writeFileSync(fullPath, buffer);
      } catch {
        res.status(500).json({ error: 'Could not save profile picture right now.' });
        return;
      }

      if (oldAvatarUrl) {
        deleteAvatarFileByUrl(oldAvatarUrl);
      }

      const nowIso = new Date().toISOString();
      const avatarUrl = `/api/avatars/${filename}`;
      const updatedWorkspace: WorkspaceState = {
        ...workspace,
        studentProfile: {
          ...workspace.studentProfile,
          avatarUrl,
          updatedAt: nowIso,
        },
        lastSyncedAt: nowIso,
      };
      writeUserWorkspace(user.id, updatedWorkspace);
      res.json(updatedWorkspace);
    }
  );

  app.delete(
    '/api/profile/avatar',
    requireCsrfGuard,
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const workspace = readUserWorkspace(user);
      if (workspace.studentProfile.avatarUrl) {
        deleteAvatarFileByUrl(workspace.studentProfile.avatarUrl);
      }
      const nowIso = new Date().toISOString();
      const updatedWorkspace: WorkspaceState = {
        ...workspace,
        studentProfile: {
          ...workspace.studentProfile,
          avatarUrl: undefined,
          updatedAt: nowIso,
        },
        lastSyncedAt: nowIso,
      };
      writeUserWorkspace(user.id, updatedWorkspace);
      res.json(updatedWorkspace);
    }
  );

  // =========================================================================
  // AUTHENTICATED, USER-ISOLATED WORKSPACE ENDPOINTS
  // =========================================================================

  app.get('/api/workspace', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const workspace = readUserWorkspace(req.authUser!);
    res.json(workspace);
  });

  app.put(
    '/api/workspace',
    requireCsrfGuard,
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const current = readUserWorkspace(user);
      const body = req.body as Partial<WorkspaceState> | null;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Invalid workspace update payload.' });
        return;
      }

      const nowIso = new Date().toISOString();

      const sanitizedNotifications = Array.isArray(body.notifications)
        ? body.notifications
            .filter((n) => n && typeof n === 'object' && typeof n.id === 'string')
            .slice(0, 30)
            .map((n) => ({
              id: sanitizeString(n.id, 64),
              title: sanitizeString(n.title, 120),
              body: sanitizeString(n.body, 280),
              timestamp: sanitizeString(n.timestamp, 40) || nowIso,
              read: Boolean(n.read),
              actionModule: n.actionModule,
              openOnboarding: Boolean(n.openOnboarding),
            }))
        : current.notifications;

      const nextDiscoveryState = body.discoveryState
        ? normalizeDiscoverState(body.discoveryState, nowIso)
        : current.discoveryState;

      const nextRoadmap = body.roadmap
        ? sanitizeRoadmapObject(body.roadmap, current.roadmap, nowIso)
        : current.roadmap;

      const nextArchivedRoadmaps: Record<string, CareerRoadmap> = {
        ...(current.archivedRoadmaps ?? {}),
      };
      if (body.archivedRoadmaps && typeof body.archivedRoadmaps === 'object') {
        for (const [cid, rm] of Object.entries(body.archivedRoadmaps).slice(0, 20)) {
          const cleanCid = sanitizeString(cid, 64);
          if (cleanCid && getCareerById(cleanCid) && rm && typeof rm === 'object') {
            nextArchivedRoadmaps[cleanCid] = sanitizeRoadmapObject(
              rm,
              nextArchivedRoadmaps[cleanCid] ?? current.roadmap,
              nowIso
            );
          }
        }
      }

      const nextSkills = Array.isArray(body.skills)
        ? body.skills
            .filter((s) => s && typeof s === 'object' && typeof s.name === 'string')
            .slice(0, 60)
            .map((s) => ({
              ...s,
              id: sanitizeString(s.id, 80) || `skill_${Date.now()}`,
              studentId: user.id,
              name: sanitizeString(s.name, 80),
              proficiency: Math.max(0, Math.min(100, Number(s.proficiency) || 0)),
              lastUpdatedAt: sanitizeString(s.lastUpdatedAt, 40) || nowIso,
            }))
        : current.skills;

      const nextStudentProfile =
        body.studentProfile && typeof body.studentProfile === 'object'
          ? {
              ...current.studentProfile,
              currentSkills: Array.isArray(body.studentProfile.currentSkills)
                ? sanitizeStringArray(body.studentProfile.currentSkills, 40, 60)
                : current.studentProfile.currentSkills,
              profileReminderDismissed:
                typeof body.studentProfile.profileReminderDismissed === 'boolean'
                  ? body.studentProfile.profileReminderDismissed
                  : current.studentProfile.profileReminderDismissed,
              updatedAt: nowIso,
            }
          : current.studentProfile;

      const nextLearningProgress = Array.isArray(body.learningProgress)
        ? body.learningProgress
            .filter((l) => l && typeof l === 'object' && typeof l.id === 'string')
            .slice(0, 60)
            .map((l) => ({
              id: sanitizeString(l.id, 80),
              studentId: user.id,
              skillId: sanitizeString(l.skillId, 80),
              skillName: l.skillName ? sanitizeString(l.skillName, 80) : undefined,
              moduleTitle: sanitizeString(l.moduleTitle, 160),
              platform: l.platform ? sanitizeString(l.platform, 80) : undefined,
              resourceUrl: l.resourceUrl ? sanitizeString(l.resourceUrl, 300) : undefined,
              hoursLogged: Math.max(0, Math.min(500, Number(l.hoursLogged) || 0)),
              targetHours: Math.max(1, Math.min(500, Number(l.targetHours) || 2)),
              completionPercent: Math.max(0, Math.min(100, Number(l.completionPercent) || 0)),
              completed: Boolean(l.completed),
              lastStudiedAt: sanitizeString(l.lastStudiedAt, 40) || nowIso,
            }))
        : current.learningProgress;

      const nextProjects = Array.isArray(body.projects)
        ? body.projects
            .filter((p) => p && typeof p === 'object' && typeof p.id === 'string')
            .slice(0, 40)
            .map((p) => ({
              id: sanitizeString(p.id, 80),
              studentId: user.id,
              title: sanitizeString(p.title, 120),
              summary: sanitizeString(p.summary, 400),
              expectedOutcome: p.expectedOutcome
                ? sanitizeString(p.expectedOutcome, 240)
                : undefined,
              status:
                p.status === 'planned' || p.status === 'in-progress' || p.status === 'published'
                  ? p.status
                  : 'planned',
              difficulty: (p.difficulty === 'Intermediate'
                ? 'Intermediate'
                : 'Beginner') as 'Beginner' | 'Intermediate',
              careerId: p.careerId ? sanitizeString(p.careerId, 64) : undefined,
              linkedSkillIds: sanitizeStringArray(p.linkedSkillIds, 12, 60),
              skillsUsed: sanitizeStringArray(p.skillsUsed, 12, 60),
              repositoryUrl: p.repositoryUrl ? sanitizeString(p.repositoryUrl, 300) : undefined,
              liveUrl: p.liveUrl ? sanitizeString(p.liveUrl, 300) : undefined,
              updatedAt: sanitizeString(p.updatedAt, 40) || nowIso,
            }))
        : current.projects;

      const nextApplications = Array.isArray(body.jobApplications)
        ? body.jobApplications
            .filter((a) => a && typeof a === 'object' && typeof a.id === 'string')
            .slice(0, 50)
            .map((a) => ({
              id: sanitizeString(a.id, 80),
              studentId: user.id,
              company: sanitizeString(a.company, 100),
              roleTitle: sanitizeString(a.roleTitle, 120),
              type:
                a.type === 'Internship' ||
                a.type === 'Job' ||
                a.type === 'Competition' ||
                a.type === 'Scholarship'
                  ? a.type
                  : 'Internship',
              stage:
                a.stage === 'saved' ||
                a.stage === 'applied' ||
                a.stage === 'interview' ||
                a.stage === 'offer'
                  ? a.stage
                  : 'saved',
              url: a.url ? sanitizeString(a.url, 300) : undefined,
              notes: a.notes ? sanitizeString(a.notes, 300) : undefined,
              appliedAt: a.appliedAt ? sanitizeString(a.appliedAt, 40) : undefined,
              updatedAt: sanitizeString(a.updatedAt, 40) || nowIso,
            }))
        : current.jobApplications;

      const nextProfessionalProfile =
        body.professionalProfile && typeof body.professionalProfile === 'object'
          ? {
              ...current.professionalProfile,
              headline: sanitizeString(body.professionalProfile.headline, 160),
              summary: body.professionalProfile.summary
                ? sanitizeString(body.professionalProfile.summary, 500)
                : undefined,
              githubUrl: body.professionalProfile.githubUrl
                ? sanitizeString(body.professionalProfile.githubUrl, 260)
                : undefined,
              linkedinUrl: body.professionalProfile.linkedinUrl
                ? sanitizeString(body.professionalProfile.linkedinUrl, 260)
                : undefined,
              portfolioUrl: body.professionalProfile.portfolioUrl
                ? sanitizeString(body.professionalProfile.portfolioUrl, 260)
                : undefined,
              githubConnected: Boolean(body.professionalProfile.githubConnected),
              linkedinConnected: Boolean(body.professionalProfile.linkedinConnected),
              portfolioPublished: Boolean(body.professionalProfile.portfolioPublished),
              resumeReadyPercent: Math.max(
                0,
                Math.min(100, Number(body.professionalProfile.resumeReadyPercent) || 0)
              ),
              updatedAt: nowIso,
            }
          : current.professionalProfile;

      const nextActivities = Array.isArray(body.activities)
        ? body.activities
            .filter((a) => a && typeof a === 'object' && typeof a.id === 'string')
            .slice(0, 20)
            .map((a) => ({
              id: sanitizeString(a.id, 80),
              studentId: user.id,
              category: a.category,
              title: sanitizeString(a.title, 140),
              detail: sanitizeString(a.detail, 280),
              timestamp: sanitizeString(a.timestamp, 40) || nowIso,
            }))
        : current.activities;

      const nextResumeData =
        body.resumeData !== undefined
          ? sanitizeResumeData(body.resumeData, nowIso)
          : current.resumeData;

      const updated: WorkspaceState = {
        ...current,
        studentProfile: nextStudentProfile,
        skills: nextSkills,
        roadmap: nextRoadmap,
        archivedRoadmaps: nextArchivedRoadmaps,
        learningProgress: nextLearningProgress,
        projects: nextProjects,
        jobApplications: nextApplications,
        professionalProfile: nextProfessionalProfile,
        resumeData: nextResumeData,
        activities: nextActivities,
        notifications: sanitizedNotifications,
        discoveryState: nextDiscoveryState,
        lastSyncedAt: nowIso,
      };
      writeUserWorkspace(user.id, updated);
      res.json(updated);
    }
  );

  // Discover interconnected server actions (single source of truth, user-scoped)
  app.post(
    '/api/discover/save',
    requireCsrfGuard,
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const careerId = sanitizeString((req.body as { careerId?: unknown })?.careerId, 64);
      if (!getCareerById(careerId)) {
        res.status(400).json({ error: 'Invalid careerId.' });
        return;
      }
      const updated = toggleSavedCareerInWorkspace(readUserWorkspace(user), careerId);
      writeUserWorkspace(user.id, updated);
      res.json(updated);
    }
  );

  app.post(
    '/api/discover/select-primary',
    requireCsrfGuard,
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const careerId = sanitizeString((req.body as { careerId?: unknown })?.careerId, 64);
      if (!getCareerById(careerId)) {
        res.status(400).json({ error: 'Invalid careerId.' });
        return;
      }
      const updated = selectPrimaryCareerInWorkspace(readUserWorkspace(user), careerId);
      writeUserWorkspace(user.id, updated);
      res.json(updated);
    }
  );

  app.post(
    '/api/discover/transfer-gaps',
    requireCsrfGuard,
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const careerId = sanitizeString((req.body as { careerId?: unknown })?.careerId, 64);
      if (!getCareerById(careerId)) {
        res.status(400).json({ error: 'Invalid careerId.' });
        return;
      }
      const updated = transferSkillGapsToWorkspace(readUserWorkspace(user), careerId);
      writeUserWorkspace(user.id, updated);
      res.json(updated);
    }
  );

  app.post(
    '/api/discover/view',
    requireCsrfGuard,
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const careerId = sanitizeString((req.body as { careerId?: unknown })?.careerId, 64);
      if (!getCareerById(careerId)) {
        res.status(400).json({ error: 'Invalid careerId.' });
        return;
      }
      const updated = recordViewedCareerInWorkspace(readUserWorkspace(user), careerId);
      writeUserWorkspace(user.id, updated);
      res.json(updated);
    }
  );

  // =========================================================================
  // SERVER-SIDE GEMINI AI ROUTES (Authenticated, bounded retries, no secrets)
  // =========================================================================

  app.post(
    '/api/ai/discover-insight',
    requireCsrfGuard,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const workspace = readUserWorkspace(user);
      const careerId = sanitizeString((req.body as { careerId?: unknown })?.careerId, 64);
      const career = getCareerById(careerId);
      if (!career) {
        res.status(400).json({ error: 'Invalid careerId.' });
        return;
      }

      const apiKey = getConfiguredGeminiKey();
      if (!apiKey) {
        res.status(200).json({
          available: false,
          reason: 'API_KEY_NOT_CONFIGURED',
          message:
            'Server-side Gemini narrative enhancement is optional and currently inactive. All compatibility scoring, comparisons, and skill gap intelligence run deterministically from your profile.',
        });
        return;
      }

      try {
        const evaluation = evaluateCareerCompatibility(
          career,
          workspace.studentProfile,
          workspace.skills
        );
        const ai = createGeminiClient(apiKey);
        const prompt = [
          `Student profile: Degree=${workspace.studentProfile.degree || 'Unspecified'}, Year=${workspace.studentProfile.academicYear || 'Unspecified'}, Skills=${workspace.studentProfile.currentSkills.join(', ') || 'None yet'}, Interests=${workspace.studentProfile.interests.join(', ') || 'None yet'}, Goal=${workspace.studentProfile.careerGoals || 'Exploring'}.`,
          `Evaluated Career: ${career.title} (${career.domain}).`,
          `Deterministic Compatibility Score: ${evaluation.overallScore}/100 (Skill ${evaluation.dimensions.skillAlignment}%, Interest ${evaluation.dimensions.interestAlignment}%, Academic ${evaluation.dimensions.academicAlignment}%, Goal ${evaluation.dimensions.careerGoalAlignment}%).`,
          `Missing skills: ${evaluation.missingRequirements.join(', ') || 'None'}.`,
          'Write a concise, grounded 3-sentence career fit assessment explaining concrete strengths, the single biggest gap to close first, and a practical next action. Do not invent certifications, durations, or fake statistics.',
        ].join('\n');

        const { text } = await generateAssistantContentWithFallback(
          ai,
          [{ role: 'user', parts: [{ text: prompt }] }],
          'You are CareerOS, a practical career guidance assistant. Respond concisely in 3 grounded sentences.'
        );

        res.json({
          available: true,
          narrative: text,
        });
      } catch (error) {
        const classified = classifyAssistantError(error);
        console.error(
          `[CareerOS AI] /api/ai/discover-insight failed (${classified.reason}):`,
          error instanceof Error ? error.message : 'Unknown error'
        );
        res.status(classified.httpStatus).json({
          available: false,
          reason: classified.reason,
          message: classified.userMessage,
        });
      }
    }
  );

  // Career Assistant endpoint (multi-turn, bounded retries on temporary errors)
  app.post(
    '/api/ai/assistant',
    requireCsrfGuard,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const workspace = readUserWorkspace(user);
      const body = req.body as {
        question?: unknown;
        history?: unknown;
        studentContext?: unknown;
      } | null;

      const question = sanitizeString(body?.question, 1200);
      if (!question) {
        res.status(400).json({
          available: false,
          reason: 'INVALID_INPUT',
          message: 'Please enter a question before sending.',
        });
        return;
      }

      const apiKey = getConfiguredGeminiKey();
      if (!apiKey) {
        res.status(200).json({
          available: false,
          reason: 'API_KEY_NOT_CONFIGURED',
          message:
            'Live AI chat is not configured on the server yet (GEMINI_API_KEY is missing in Settings > Secrets). You can still use the Built-in Career Guide below.',
        });
        return;
      }

      const startedAt = Date.now();
      try {
        const primaryCareer = getCareerById(workspace.discoveryState?.primaryCareerId);
        const serverSnapshot = buildStudentContextSnapshot(workspace, primaryCareer);
        const mergedContext = sanitizeClientStudentContext(body?.studentContext, serverSnapshot);
        const historyTurns = sanitizeHistoryTurns(body?.history);

        const systemInstruction = buildCareerAssistantSystemInstruction(mergedContext);
        const contents = buildGeminiConversationContents(historyTurns, question);

        const ai = createGeminiClient(apiKey);
        const { text, modelUsed, attempts } = await generateAssistantContentWithFallback(
          ai,
          contents,
          systemInstruction
        );

        const durationMs = Date.now() - startedAt;

        if (!text) {
          console.warn(
            `[CareerOS AI] Empty reply from ${modelUsed} after ${durationMs}ms (attempts=${attempts})`
          );
          res.status(502).json({
            available: false,
            reason: 'EMPTY_RESPONSE',
            message:
              'The assistant could not generate an answer for that question. Please try rephrasing or asking again.',
          });
          return;
        }

        console.info(
          `[CareerOS AI] /api/ai/assistant ok model=${modelUsed} turns=${contents.length} attempts=${attempts} durationMs=${durationMs}`
        );

        res.json({
          available: true,
          reply: text,
        });
      } catch (error) {
        const durationMs = Date.now() - startedAt;
        const classified = classifyAssistantError(error);
        console.error(
          `[CareerOS AI] /api/ai/assistant error reason=${classified.reason} durationMs=${durationMs}:`,
          error instanceof Error ? error.message : 'Unknown error'
        );
        res.status(classified.httpStatus).json({
          available: false,
          reason: classified.reason,
          message: classified.userMessage,
        });
      }
    }
  );

  // Interview Practice Studio — Generate Question (real server-side Gemini)
  app.post(
    '/api/ai/interview/question',
    requireCsrfGuard,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as {
        careerTitle?: unknown;
        domain?: unknown;
        educationLevel?: unknown;
        focusType?: unknown;
        difficulty?: unknown;
        previousPrompts?: unknown;
      } | null;

      const careerTitle = sanitizeString(body?.careerTitle, 100);
      const domain = sanitizeString(body?.domain, 80) || 'General Career';
      const educationLevel = sanitizeString(body?.educationLevel, 80) || 'College Undergraduate';
      const focusType = INTERVIEW_FOCUS_TYPES.includes(body?.focusType as InterviewFocusType)
        ? (body?.focusType as InterviewFocusType)
        : 'Conceptual & Basics';
      const difficulty = INTERVIEW_DIFFICULTIES.includes(body?.difficulty as InterviewDifficulty)
        ? (body?.difficulty as InterviewDifficulty)
        : 'Beginner';
      const previousPrompts = sanitizeStringArray(body?.previousPrompts, 8, 220);

      if (!careerTitle) {
        res.status(400).json({
          available: false,
          reason: 'INVALID_INPUT',
          message: 'Please select a career or field to practice.',
        });
        return;
      }

      const apiKey = getConfiguredGeminiKey();
      if (!apiKey) {
        res.status(200).json({
          available: false,
          reason: 'API_KEY_NOT_CONFIGURED',
          message:
            'Interview Practice Studio requires the server-side Gemini API key (GEMINI_API_KEY) to generate real practice questions.',
        });
        return;
      }

      try {
        const prompt = buildInterviewQuestionPrompt({
          careerTitle,
          domain,
          educationLevel,
          focusType,
          difficulty,
          previousPrompts,
        });
        const ai = createGeminiClient(apiKey);
        const { text, modelUsed } = await generateAssistantContentWithFallback(
          ai,
          [{ role: 'user', parts: [{ text: prompt }] }],
          'You generate structured JSON interview practice questions for students. Output ONLY valid JSON.'
        );

        const question = parseGeneratedInterviewQuestion(text, {
          careerTitle,
          domain,
          educationLevel,
          focusType,
          difficulty,
        });

        if (!question) {
          console.warn(`[CareerOS AI] Interview question JSON parse failed from ${modelUsed}`);
          res.status(502).json({
            available: false,
            reason: 'PARSE_ERROR',
            message:
              'Could not format a clean practice question right now. Please try generating again.',
          });
          return;
        }

        res.json({ available: true, question });
      } catch (error) {
        const classified = classifyAssistantError(error);
        console.error(
          `[CareerOS AI] /api/ai/interview/question error (${classified.reason}):`,
          error instanceof Error ? error.message : 'Unknown error'
        );
        res.status(classified.httpStatus).json({
          available: false,
          reason: classified.reason,
          message: classified.userMessage,
        });
      }
    }
  );

  // Interview Practice Studio — Evaluate Student Answer (real server-side Gemini)
  app.post(
    '/api/ai/interview/feedback',
    requireCsrfGuard,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as {
        question?: unknown;
        studentAnswer?: unknown;
        selectedOptionIndex?: unknown;
      } | null;

      const rawQ = body?.question as Partial<InterviewPracticeQuestion> | null;
      if (!rawQ || typeof rawQ !== 'object' || typeof rawQ.prompt !== 'string') {
        res.status(400).json({
          available: false,
          reason: 'INVALID_INPUT',
          message: 'Missing practice question context.',
        });
        return;
      }

      const question: InterviewPracticeQuestion = {
        id: sanitizeString(rawQ.id, 64) || 'iq_1',
        careerTitle: sanitizeString(rawQ.careerTitle, 100) || 'Career Practice',
        domain: sanitizeString(rawQ.domain, 80) || 'General',
        educationLevel: sanitizeString(rawQ.educationLevel, 80) || 'Student',
        focusType: INTERVIEW_FOCUS_TYPES.includes(rawQ.focusType as InterviewFocusType)
          ? (rawQ.focusType as InterviewFocusType)
          : 'Conceptual & Basics',
        difficulty: INTERVIEW_DIFFICULTIES.includes(rawQ.difficulty as InterviewDifficulty)
          ? (rawQ.difficulty as InterviewDifficulty)
          : 'Beginner',
        questionType: rawQ.questionType === 'multiple-choice' ? 'multiple-choice' : 'open-ended',
        prompt: sanitizeString(rawQ.prompt, 800),
        hint: rawQ.hint ? sanitizeString(rawQ.hint, 300) : undefined,
        options: Array.isArray(rawQ.options)
          ? sanitizeStringArray(rawQ.options, 4, 240)
          : undefined,
        correctOptionIndex:
          typeof rawQ.correctOptionIndex === 'number' ? rawQ.correctOptionIndex : undefined,
        keyPointsExpected: sanitizeStringArray(rawQ.keyPointsExpected, 5, 220),
      };

      const selectedOptionIndex =
        typeof body?.selectedOptionIndex === 'number' &&
        Number.isInteger(body.selectedOptionIndex)
          ? body.selectedOptionIndex
          : undefined;
      const studentAnswer = sanitizeString(body?.studentAnswer, 2000);

      if (question.questionType === 'open-ended' && studentAnswer.length < 3) {
        res.status(400).json({
          available: false,
          reason: 'INVALID_INPUT',
          message: 'Please write a short answer before submitting for feedback.',
        });
        return;
      }
      if (
        question.questionType === 'multiple-choice' &&
        (selectedOptionIndex === undefined || selectedOptionIndex < 0 || selectedOptionIndex > 3)
      ) {
        res.status(400).json({
          available: false,
          reason: 'INVALID_INPUT',
          message: 'Please pick one of the four options before submitting.',
        });
        return;
      }

      const apiKey = getConfiguredGeminiKey();
      if (!apiKey) {
        res.status(200).json({
          available: false,
          reason: 'API_KEY_NOT_CONFIGURED',
          message:
            'Interview feedback requires the server-side Gemini API key (GEMINI_API_KEY).',
        });
        return;
      }

      try {
        const prompt = buildInterviewFeedbackPrompt({
          question,
          studentAnswer,
          selectedOptionIndex,
        });
        const ai = createGeminiClient(apiKey);
        const { text, modelUsed } = await generateAssistantContentWithFallback(
          ai,
          [{ role: 'user', parts: [{ text: prompt }] }],
          'You evaluate student practice answers honestly and supportively. Output ONLY valid JSON.'
        );

        const feedback = parseInterviewFeedback(text, question, selectedOptionIndex);
        if (!feedback) {
          console.warn(`[CareerOS AI] Interview feedback JSON parse failed from ${modelUsed}`);
          res.status(502).json({
            available: false,
            reason: 'PARSE_ERROR',
            message: 'Could not format feedback right now. Please try submitting again.',
          });
          return;
        }

        res.json({ available: true, feedback });
      } catch (error) {
        const classified = classifyAssistantError(error);
        console.error(
          `[CareerOS AI] /api/ai/interview/feedback error (${classified.reason}):`,
          error instanceof Error ? error.message : 'Unknown error'
        );
        res.status(classified.httpStatus).json({
          available: false,
          reason: classified.reason,
          message: classified.userMessage,
        });
      }
    }
  );

  // Validate and persist student onboarding / profile updates (user-scoped)
  app.put(
    '/api/profile',
    requireCsrfGuard,
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const raw = req.body as Record<string, unknown> | null;
      if (!raw || typeof raw !== 'object') {
        res.status(400).json({ error: 'Request body must be a JSON object.' });
        return;
      }

      const input: StudentProfileInput = {
        name: sanitizeString(raw.name, 80),
        college: sanitizeString(raw.college, 140),
        degree: sanitizeString(raw.degree, 120),
        academicYear: sanitizeString(raw.academicYear, 60) as StudentProfileInput['academicYear'],
        currentSkills: sanitizeStringArray(raw.currentSkills, 25, 50),
        interests: sanitizeStringArray(raw.interests, 20, 50),
        preferredCareerDomains: sanitizeStringArray(raw.preferredCareerDomains, 12, 60),
        careerGoals: sanitizeString(raw.careerGoals, 360),
        preferredLearningStyle: sanitizeString(
          raw.preferredLearningStyle,
          60
        ) as StudentProfileInput['preferredLearningStyle'],
        availableStudyHoursPerWeek: Number(raw.availableStudyHoursPerWeek),
        location: sanitizeString(raw.location, 100),
      };

      const validationErrors = validateStudentProfileInput(input);
      if (Object.keys(validationErrors).length > 0) {
        res.status(400).json({
          error: 'Profile validation failed.',
          fields: validationErrors,
        });
        return;
      }

      const current = readUserWorkspace(user);
      const synced = syncProfileIntoWorkspace(current, input);
      const updated: WorkspaceState = {
        ...synced,
        studentProfile: {
          ...synced.studentProfile,
          id: user.id,
          email: user.email,
          avatarUrl: current.studentProfile.avatarUrl,
          profileReminderDismissed: current.studentProfile.profileReminderDismissed,
        },
      };

      // Sync account display name if changed
      if (input.name && input.name !== user.name) {
        const accounts = loadAccounts();
        const idx = accounts.findIndex((a) => a.id === user.id);
        if (idx >= 0) {
          accounts[idx] = { ...accounts[idx], name: input.name };
          saveAccounts(accounts);
        }
      }

      writeUserWorkspace(user.id, updated);
      res.json(updated);
    }
  );

  // Reserved server-side Gemini AI namespace
  app.all('/api/ai/*path', (_req: Request, res: Response) => {
    res.status(501).json({
      error: 'This AI workflow is scheduled for upcoming CareerOS modules.',
      code: 'NOT_IMPLEMENTED',
    });
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*path', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start CareerOS server:', error);
  process.exit(1);
});
