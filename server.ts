import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  syncProfileIntoWorkspace,
  validateStudentProfileInput,
} from './src/domain/careerEngine.ts';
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

function readStoredWorkspace(): WorkspaceState {
  ensureSafeStoragePath(WORKSPACE_FILE);
  try {
    if (fs.existsSync(WORKSPACE_FILE)) {
      const raw = fs.readFileSync(WORKSPACE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as WorkspaceState;
      if (parsed && typeof parsed === 'object' && parsed.studentProfile) {
        return { ...parsed, storageProvider: 'local-api' };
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

async function startServer() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  // Basic security headers compatible with iframe preview environments
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health & safe capability readiness (booleans only, never exposes secrets)
  app.get('/api/health', (_req: Request, res: Response) => {
    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() !== '' &&
        process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({
      status: 'ok',
      phase: 'Phase 1 — Foundation',
      storageMode: 'local-development',
      geminiConfigured,
      timestamp: new Date().toISOString(),
    });
  });

  // Read unified workspace state
  app.get('/api/workspace', (_req: Request, res: Response) => {
    res.json(inMemoryWorkspace);
  });

  // Update non-profile workspace metadata (e.g. notification read states)
  app.put('/api/workspace', (req: Request, res: Response) => {
    const body = req.body as Partial<WorkspaceState> | null;
    if (!body || typeof body !== 'object' || !Array.isArray(body.notifications)) {
      res.status(400).json({ error: 'Invalid workspace update payload.' });
      return;
    }

    const sanitizedNotifications = body.notifications
      .filter((n) => n && typeof n === 'object' && typeof n.id === 'string')
      .slice(0, 30)
      .map((n) => ({
        id: sanitizeString(n.id, 64),
        title: sanitizeString(n.title, 120),
        body: sanitizeString(n.body, 280),
        timestamp: sanitizeString(n.timestamp, 40) || new Date().toISOString(),
        read: Boolean(n.read),
        actionModule: n.actionModule,
        openOnboarding: Boolean(n.openOnboarding),
      }));

    inMemoryWorkspace = {
      ...inMemoryWorkspace,
      notifications: sanitizedNotifications,
      lastSyncedAt: new Date().toISOString(),
    };
    writeStoredWorkspace(inMemoryWorkspace);
    res.json(inMemoryWorkspace);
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

  // Reset local workspace back to Phase 1 illustrative baseline
  app.post('/api/workspace/reset', (_req: Request, res: Response) => {
    inMemoryWorkspace = createInitialWorkspace();
    writeStoredWorkspace(inMemoryWorkspace);
    res.json(inMemoryWorkspace);
  });

  // Reserved server-side Gemini AI namespace (Phase 2+) — never returns fake AI responses
  app.all('/api/ai/*path', (_req: Request, res: Response) => {
    res.status(501).json({
      error: 'AI career workflows are scheduled for Phase 2+ modules.',
      code: 'PHASE_1_NOT_IMPLEMENTED',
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
