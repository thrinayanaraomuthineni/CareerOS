import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { getCareerById } from './src/data/careerCatalog.ts';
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
import { createInitialWorkspace } from './src/services/seedData.ts';
import type { StudentProfileInput, WorkspaceState } from './src/types/domain.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Fixed, server-confined local development storage path (never accepts user-supplied paths)
const DATA_DIR = path.resolve(process.cwd(), '.careeros-data');
const WORKSPACE_FILE = path.resolve(DATA_DIR, 'workspace.json');

function ensureSafeStoragePath(filePath: string): void {
  const normalizedBase = DATA_DIR + path.sep;
  if (!filePath.startsWith(normalizedBase)) {
    throw new Error('Invalid storage path boundary');
  }
}

function hydrateStoredWorkspace(parsed: WorkspaceState): WorkspaceState {
  const nowIso = parsed.lastSyncedAt || new Date().toISOString();
  return {
    ...parsed,
    discoveryState: normalizeDiscoverState(parsed.discoveryState, nowIso),
    storageProvider: 'local-api',
  };
}

function readStoredWorkspace(): WorkspaceState {
  ensureSafeStoragePath(WORKSPACE_FILE);
  try {
    if (fs.existsSync(WORKSPACE_FILE)) {
      const raw = fs.readFileSync(WORKSPACE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as WorkspaceState;
      if (parsed && typeof parsed === 'object' && parsed.studentProfile) {
        return hydrateStoredWorkspace(parsed);
      }
    }
  } catch {
    // Fall back to fresh workspace if local file is corrupted
  }
  const initial = createInitialWorkspace();
  writeStoredWorkspace(initial);
  return initial;
}

function writeStoredWorkspace(state: WorkspaceState): void {
  ensureSafeStoragePath(WORKSPACE_FILE);
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(
      WORKSPACE_FILE,
      JSON.stringify({ ...state, storageProvider: 'local-api' }, null, 2),
      'utf-8'
    );
  } catch {
    // Non-fatal in read-only filesystems; in-memory state still operates
  }
}

let inMemoryWorkspace: WorkspaceState = readStoredWorkspace();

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

function getConfiguredGeminiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return key;
}

async function startServer() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  // Basic security headers compatible with iframe preview environments
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health & safe capability readiness (booleans only, never exposes secrets)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      phase: 'CareerOS Active',
      storageMode: 'local-development',
      geminiConfigured: Boolean(getConfiguredGeminiKey()),
      timestamp: new Date().toISOString(),
    });
  });

  // Read unified workspace state
  app.get('/api/workspace', (_req: Request, res: Response) => {
    res.json(inMemoryWorkspace);
  });

  // Persist workspace updates across Discover, Roadmap, Learn, Build, and Career Launchpad
  app.put('/api/workspace', (req: Request, res: Response) => {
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
      : inMemoryWorkspace.notifications;

    const nextDiscoveryState = body.discoveryState
      ? normalizeDiscoverState(body.discoveryState, nowIso)
      : inMemoryWorkspace.discoveryState;

    const nextRoadmap =
      body.roadmap && typeof body.roadmap === 'object' && Array.isArray(body.roadmap.milestones)
        ? {
            ...inMemoryWorkspace.roadmap,
            ...body.roadmap,
            title: sanitizeString(body.roadmap.title, 140) || inMemoryWorkspace.roadmap.title,
            completionPercent: Math.max(
              0,
              Math.min(100, Number(body.roadmap.completionPercent) || 0)
            ),
            milestones: body.roadmap.milestones.slice(0, 12).map((m) => ({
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
                ? m.resources.slice(0, 6).map((r) => ({
                    id: sanitizeString(r.id, 80),
                    title: sanitizeString(r.title, 140),
                    platform: sanitizeString(r.platform, 80),
                    url: sanitizeString(r.url, 300),
                    summary: sanitizeString(r.summary, 260),
                    skillTags: sanitizeStringArray(r.skillTags, 8, 40),
                    free: Boolean(r.free),
                  }))
                : undefined,
            })),
            updatedAt: nowIso,
          }
        : inMemoryWorkspace.roadmap;

    const nextSkills = Array.isArray(body.skills)
      ? body.skills
          .filter((s) => s && typeof s === 'object' && typeof s.name === 'string')
          .slice(0, 60)
          .map((s) => ({
            ...s,
            id: sanitizeString(s.id, 80) || `skill_${Date.now()}`,
            studentId: inMemoryWorkspace.studentProfile.id,
            name: sanitizeString(s.name, 80),
            proficiency: Math.max(0, Math.min(100, Number(s.proficiency) || 0)),
            lastUpdatedAt: sanitizeString(s.lastUpdatedAt, 40) || nowIso,
          }))
      : inMemoryWorkspace.skills;

    const nextStudentProfile =
      body.studentProfile &&
      typeof body.studentProfile === 'object' &&
      Array.isArray(body.studentProfile.currentSkills)
        ? {
            ...inMemoryWorkspace.studentProfile,
            currentSkills: sanitizeStringArray(body.studentProfile.currentSkills, 40, 60),
            updatedAt: nowIso,
          }
        : inMemoryWorkspace.studentProfile;

    const nextLearningProgress = Array.isArray(body.learningProgress)
      ? body.learningProgress
          .filter((l) => l && typeof l === 'object' && typeof l.id === 'string')
          .slice(0, 60)
          .map((l) => ({
            id: sanitizeString(l.id, 80),
            studentId: inMemoryWorkspace.studentProfile.id,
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
      : inMemoryWorkspace.learningProgress;

    const nextProjects = Array.isArray(body.projects)
      ? body.projects
          .filter((p) => p && typeof p === 'object' && typeof p.id === 'string')
          .slice(0, 40)
          .map((p) => ({
            id: sanitizeString(p.id, 80),
            studentId: inMemoryWorkspace.studentProfile.id,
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
      : inMemoryWorkspace.projects;

    const nextApplications = Array.isArray(body.jobApplications)
      ? body.jobApplications
          .filter((a) => a && typeof a === 'object' && typeof a.id === 'string')
          .slice(0, 50)
          .map((a) => ({
            id: sanitizeString(a.id, 80),
            studentId: inMemoryWorkspace.studentProfile.id,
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
      : inMemoryWorkspace.jobApplications;

    const nextProfessionalProfile =
      body.professionalProfile && typeof body.professionalProfile === 'object'
        ? {
            ...inMemoryWorkspace.professionalProfile,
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
        : inMemoryWorkspace.professionalProfile;

    const nextActivities = Array.isArray(body.activities)
      ? body.activities
          .filter((a) => a && typeof a === 'object' && typeof a.id === 'string')
          .slice(0, 20)
          .map((a) => ({
            id: sanitizeString(a.id, 80),
            studentId: inMemoryWorkspace.studentProfile.id,
            category: a.category,
            title: sanitizeString(a.title, 140),
            detail: sanitizeString(a.detail, 280),
            timestamp: sanitizeString(a.timestamp, 40) || nowIso,
          }))
      : inMemoryWorkspace.activities;

    inMemoryWorkspace = {
      ...inMemoryWorkspace,
      studentProfile: nextStudentProfile,
      skills: nextSkills,
      roadmap: nextRoadmap,
      learningProgress: nextLearningProgress,
      projects: nextProjects,
      jobApplications: nextApplications,
      professionalProfile: nextProfessionalProfile,
      activities: nextActivities,
      notifications: sanitizedNotifications,
      discoveryState: nextDiscoveryState,
      lastSyncedAt: nowIso,
    };
    writeStoredWorkspace(inMemoryWorkspace);
    res.json(inMemoryWorkspace);
  });

  // Discover interconnected server actions (single source of truth)
  app.post('/api/discover/save', (req: Request, res: Response) => {
    const careerId = sanitizeString((req.body as { careerId?: unknown })?.careerId, 64);
    if (!getCareerById(careerId)) {
      res.status(400).json({ error: 'Invalid careerId.' });
      return;
    }
    inMemoryWorkspace = toggleSavedCareerInWorkspace(inMemoryWorkspace, careerId);
    writeStoredWorkspace(inMemoryWorkspace);
    res.json(inMemoryWorkspace);
  });

  app.post('/api/discover/select-primary', (req: Request, res: Response) => {
    const careerId = sanitizeString((req.body as { careerId?: unknown })?.careerId, 64);
    if (!getCareerById(careerId)) {
      res.status(400).json({ error: 'Invalid careerId.' });
      return;
    }
    inMemoryWorkspace = selectPrimaryCareerInWorkspace(inMemoryWorkspace, careerId);
    writeStoredWorkspace(inMemoryWorkspace);
    res.json(inMemoryWorkspace);
  });

  app.post('/api/discover/transfer-gaps', (req: Request, res: Response) => {
    const careerId = sanitizeString((req.body as { careerId?: unknown })?.careerId, 64);
    if (!getCareerById(careerId)) {
      res.status(400).json({ error: 'Invalid careerId.' });
      return;
    }
    inMemoryWorkspace = transferSkillGapsToWorkspace(inMemoryWorkspace, careerId);
    writeStoredWorkspace(inMemoryWorkspace);
    res.json(inMemoryWorkspace);
  });

  app.post('/api/discover/view', (req: Request, res: Response) => {
    const careerId = sanitizeString((req.body as { careerId?: unknown })?.careerId, 64);
    if (!getCareerById(careerId)) {
      res.status(400).json({ error: 'Invalid careerId.' });
      return;
    }
    inMemoryWorkspace = recordViewedCareerInWorkspace(inMemoryWorkspace, careerId);
    writeStoredWorkspace(inMemoryWorkspace);
    res.json(inMemoryWorkspace);
  });

  // Optional real server-side Gemini career fit explanation (never fakes AI when unconfigured)
  app.post('/api/ai/discover-insight', async (req: Request, res: Response) => {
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
        inMemoryWorkspace.studentProfile,
        inMemoryWorkspace.skills
      );

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = [
        `Student profile: Degree=${inMemoryWorkspace.studentProfile.degree || 'Unspecified'}, Year=${inMemoryWorkspace.studentProfile.academicYear || 'Unspecified'}, Skills=${inMemoryWorkspace.studentProfile.currentSkills.join(', ') || 'None yet'}, Interests=${inMemoryWorkspace.studentProfile.interests.join(', ') || 'None yet'}, Goal=${inMemoryWorkspace.studentProfile.careerGoals || 'Exploring'}, StudyHours=${inMemoryWorkspace.studentProfile.availableStudyHoursPerWeek}/wk.`,
        `Evaluated Career: ${career.title} (${career.domain}).`,
        `Deterministic Compatibility Score: ${evaluation.overallScore}/100 (Skill ${evaluation.dimensions.skillAlignment}%, Interest ${evaluation.dimensions.interestAlignment}%, Academic ${evaluation.dimensions.academicAlignment}%, Goal ${evaluation.dimensions.careerGoalAlignment}%, Capacity ${evaluation.dimensions.learningCapacityAlignment}%).`,
        `Missing skills: ${evaluation.missingRequirements.join(', ') || 'None'}.`,
        'Write a concise, grounded 3-sentence career fit assessment explaining concrete strengths, the single biggest gap to close first, and a practical 30-day action. Do not invent certifications or fake statistics.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
      });

      res.json({
        available: true,
        narrative: (response.text ?? '').trim(),
      });
    } catch (error) {
      res.status(502).json({
        available: false,
        reason: 'UPSTREAM_ERROR',
        message:
          error instanceof Error
            ? `AI service error: ${error.message}`
            : 'Unable to generate insight at this time.',
      });
    }
  });

  // Student-friendly Career Assistant endpoint (honest when GEMINI_API_KEY is unset)
  app.post('/api/ai/assistant', async (req: Request, res: Response) => {
    const question = sanitizeString((req.body as { question?: unknown })?.question, 500);
    if (!question) {
      res.status(400).json({ error: 'Please enter a question.' });
      return;
    }

    const apiKey = getConfiguredGeminiKey();
    if (!apiKey) {
      res.status(200).json({
        available: false,
        reason: 'API_KEY_NOT_CONFIGURED',
        message:
          'Live AI chat is not connected right now. You can still use the Built-in Career Guide below for tailored steps based on your saved profile.',
      });
      return;
    }

    try {
      const primaryCareer = getCareerById(inMemoryWorkspace.discoveryState?.primaryCareerId);
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = [
        'You are a friendly, clear career counselor helping a high school or college student.',
        'Explain everything in simple, encouraging, jargon-free language (short paragraphs or up to 3 brief steps).',
        'Never invent fake company job openings, salaries, or unverified course URLs.',
        `Student profile: Name=${inMemoryWorkspace.studentProfile.name || 'Student'}, Level=${inMemoryWorkspace.studentProfile.academicYear || 'Unspecified'}, Education=${inMemoryWorkspace.studentProfile.degree || 'Unspecified'}, Skills=${inMemoryWorkspace.studentProfile.currentSkills.join(', ') || 'None yet'}, Interests=${inMemoryWorkspace.studentProfile.interests.join(', ') || 'None yet'}.`,
        `Chosen Career Goal: ${primaryCareer ? `${primaryCareer.title} (${primaryCareer.domain})` : 'Not selected yet'}.`,
        `Roadmap progress: ${inMemoryWorkspace.roadmap.completionPercent}%. Projects tracked: ${inMemoryWorkspace.projects.length}.`,
        `Student question: ${question}`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
      });

      res.json({
        available: true,
        reply: (response.text ?? '').trim(),
      });
    } catch (error) {
      res.status(502).json({
        available: false,
        reason: 'UPSTREAM_ERROR',
        message:
          error instanceof Error
            ? `Assistant temporarily unavailable: ${error.message}`
            : 'Assistant is temporarily unavailable.',
      });
    }
  });

  // Validate and persist student onboarding / profile updates
  app.put('/api/profile', (req: Request, res: Response) => {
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
      preferredCareerDomains: sanitizeStringArray(raw.preferredCareerDomains, 8, 60),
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

    inMemoryWorkspace = syncProfileIntoWorkspace(inMemoryWorkspace, input);
    writeStoredWorkspace(inMemoryWorkspace);
    res.json(inMemoryWorkspace);
  });

  // Reset local workspace back to baseline
  app.post('/api/workspace/reset', (_req: Request, res: Response) => {
    inMemoryWorkspace = createInitialWorkspace();
    writeStoredWorkspace(inMemoryWorkspace);
    res.json(inMemoryWorkspace);
  });

  // Reserved server-side Gemini AI namespace for future Phase 3+ modules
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
