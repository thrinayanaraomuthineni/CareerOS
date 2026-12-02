import { syncProfileIntoWorkspace } from '../domain/careerEngine';
import type {
  StudentProfile,
  StudentProfileInput,
  SystemReadinessStatus,
  WorkspaceState,
} from '../types/domain';
import { inspectFirebaseReadiness } from './firebaseConfig';
import type {
  AIServiceUnavailableResult,
  AuthService,
  AuthUserSummary,
  DataRepository,
  GeminiCareerService,
} from './interfaces';
import { createInitialWorkspace } from './seedData';

const STORAGE_KEY = 'careeros_workspace_v1';

function hydrateWorkspaceDefaults(state: WorkspaceState): WorkspaceState {
  const nowIso = state.lastSyncedAt || new Date().toISOString();
  return {
    ...state,
    skills: Array.isArray(state.skills) ? state.skills : [],
    learningProgress: Array.isArray(state.learningProgress) ? state.learningProgress : [],
    projects: Array.isArray(state.projects) ? state.projects : [],
    jobApplications: Array.isArray(state.jobApplications) ? state.jobApplications : [],
    activities: Array.isArray(state.activities) ? state.activities : [],
    notifications: Array.isArray(state.notifications) ? state.notifications : [],
    discoveryState: state.discoveryState ?? {
      primaryCareerId: null,
      savedCareerIds: [],
      comparedCareerIds: [],
      viewedCareerIds: [],
      transferredGapCareerId: null,
      transferredGapSkills: [],
      lastUpdatedAt: nowIso,
    },
  };
}

function readBrowserStorage(): WorkspaceState | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorkspaceState;
    if (!parsed || typeof parsed !== 'object' || !parsed.studentProfile) {
      return null;
    }
    return hydrateWorkspaceDefaults(parsed);
  } catch {
    return null;
  }
}

function writeBrowserStorage(state: WorkspaceState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/**
 * Local Development Data Repository.
 * Persists through the Node.js Express backend (`/api/*`) and mirrors to browser
 * storage for resilient offline/preview fallback. Designed to be cleanly swapped
 * with a FirestoreDataRepository once Firebase credentials are provisioned.
 */
export class LocalDataRepository implements DataRepository {
  public readonly providerName = 'local-api' as const;

  async loadWorkspace(): Promise<WorkspaceState> {
    try {
      const response = await fetch('/api/workspace', {
        headers: { Accept: 'application/json' },
      });
      if (response.ok) {
        const data = hydrateWorkspaceDefaults(
          (await response.json()) as WorkspaceState
        );
        writeBrowserStorage(data);
        return data;
      }
    } catch {
      // Fall back to local browser store if backend unreachable
    }

    const cached = readBrowserStorage();
    if (cached) {
      return { ...cached, storageProvider: 'local-browser' };
    }

    const seeded = createInitialWorkspace();
    writeBrowserStorage(seeded);
    return { ...seeded, storageProvider: 'local-browser' };
  }

  async saveProfile(input: StudentProfileInput): Promise<WorkspaceState> {
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(input),
      });
      if (response.ok) {
        const updated = hydrateWorkspaceDefaults(
          (await response.json()) as WorkspaceState
        );
        writeBrowserStorage(updated);
        return updated;
      }
      if (response.status === 400) {
        const errPayload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          errPayload?.error || 'Profile validation failed on the server.'
        );
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('validation')) {
        throw err;
      }
      // Graceful local fallback if server request fails transiently
    }

    const current = (await this.loadWorkspace()) ?? createInitialWorkspace();
    const updated = syncProfileIntoWorkspace(current, input);
    writeBrowserStorage(updated);
    return { ...updated, storageProvider: 'local-browser' };
  }

  async saveWorkspace(state: WorkspaceState): Promise<WorkspaceState> {
    const normalized = hydrateWorkspaceDefaults(state);
    writeBrowserStorage(normalized);
    try {
      const response = await fetch('/api/workspace', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(normalized),
      });
      if (response.ok) {
        const saved = hydrateWorkspaceDefaults(
          (await response.json()) as WorkspaceState
        );
        writeBrowserStorage(saved);
        return saved;
      }
    } catch {
      // Keep browser copy
    }
    return normalized;
  }

  async resetWorkspace(): Promise<WorkspaceState> {
    try {
      const response = await fetch('/api/workspace/reset', {
        method: 'POST',
        headers: { Accept: 'application/json' },
      });
      if (response.ok) {
        const fresh = hydrateWorkspaceDefaults(
          (await response.json()) as WorkspaceState
        );
        writeBrowserStorage(fresh);
        return fresh;
      }
    } catch {
      // Fallback to local reset
    }

    const fresh = createInitialWorkspace();
    writeBrowserStorage(fresh);
    return { ...fresh, storageProvider: 'local-browser' };
  }

  async getSystemReadiness(): Promise<SystemReadinessStatus> {
    const firebase = inspectFirebaseReadiness();
    try {
      const response = await fetch('/api/health', {
        headers: { Accept: 'application/json' },
      });
      if (response.ok) {
        const payload = (await response.json()) as {
          geminiConfigured?: boolean;
        };
        return {
          backendConnected: true,
          storageMode: firebase.isConfigured ? 'firestore' : 'local-development',
          firebaseConfigured: firebase.isConfigured,
          geminiConfigured: Boolean(payload.geminiConfigured),
          phase: 'CareerOS Active',
        };
      }
    } catch {
      // Backend offline fallback
    }

    return {
      backendConnected: false,
      storageMode: 'local-development',
      firebaseConfigured: firebase.isConfigured,
      geminiConfigured: false,
      phase: 'CareerOS Active',
    };
  }
}

export class LocalAuthService implements AuthService {
  public readonly isFirebaseConfigured: boolean;

  constructor() {
    this.isFirebaseConfigured = inspectFirebaseReadiness().isConfigured;
  }

  getCurrentUser(): AuthUserSummary {
    return {
      uid: 'stu_local_primary',
      email: null,
      displayName: 'Student Account',
      provider: this.isFirebaseConfigured ? 'firebase' : 'local-dev',
    };
  }

  async signOut(): Promise<void> {
    // Local dev session remains active; Firebase signOut will plug in here in Phase 2+
  }
}

/**
 * Phase 1 Gemini Career Service contract stub.
 * Intentionally does NOT fabricate AI responses; verifies readiness via `/api/health`
 * and returns typed unavailability responses until Phase 2+ modules activate Gemini endpoints.
 */
export class Phase1GeminiCareerService implements GeminiCareerService {
  async isReady(): Promise<boolean> {
    try {
      const response = await fetch('/api/health');
      if (!response.ok) return false;
      const payload = (await response.json()) as { geminiConfigured?: boolean };
      return Boolean(payload.geminiConfigured);
    } catch {
      return false;
    }
  }

  private unavailable(workflow: string): AIServiceUnavailableResult {
    return {
      available: false,
      reason: 'PHASE_1_INTERFACE_ONLY',
      message: `${workflow} is architected for Phase 2+ via server-side Gemini API endpoints.`,
    };
  }

  async discoverCareerPaths(_profile: StudentProfile): Promise<AIServiceUnavailableResult> {
    return this.unavailable('Career Path Discovery');
  }

  async generatePersonalizedRoadmap(_profile: StudentProfile): Promise<AIServiceUnavailableResult> {
    return this.unavailable('Personalized Roadmap Generation');
  }

  async analyzeCareerTwin(_profile: StudentProfile): Promise<AIServiceUnavailableResult> {
    return this.unavailable('AI Career Twin Deep Analysis');
  }

  async suggestProjectIdeas(_profile: StudentProfile): Promise<AIServiceUnavailableResult> {
    return this.unavailable('Project Idea Generation');
  }
}

export const careerRepository: DataRepository = new LocalDataRepository();
export const careerAuthService: AuthService = new LocalAuthService();
export const geminiCareerService: GeminiCareerService =
  new Phase1GeminiCareerService();
