import { syncProfileIntoWorkspace } from '../domain/careerEngine';
import type {
  StudentProfileInput,
  SystemReadinessStatus,
  WorkspaceState,
} from '../types/domain';
import { inspectFirebaseReadiness } from './firebaseConfig';
import type { DataRepository } from './interfaces';
import { createInitialWorkspace } from './seedData';
import { buildAuthHeaders } from './sessionToken';

const STORAGE_KEY_PREFIX = 'careeros_workspace_v2_';
let activeCacheUserId: string | null = null;

export function setActiveCacheUserId(userId: string | null): void {
  activeCacheUserId = userId;
}

function getUserStorageKey(userId?: string | null): string | null {
  const id = userId ?? activeCacheUserId;
  if (!id) return null;
  return `${STORAGE_KEY_PREFIX}${id}`;
}

export function hydrateWorkspaceDefaults(state: WorkspaceState): WorkspaceState {
  const nowIso = state.lastSyncedAt || new Date().toISOString();
  return {
    ...state,
    skills: Array.isArray(state.skills) ? state.skills : [],
    learningProgress: Array.isArray(state.learningProgress) ? state.learningProgress : [],
    projects: Array.isArray(state.projects) ? state.projects : [],
    jobApplications: Array.isArray(state.jobApplications) ? state.jobApplications : [],
    activities: Array.isArray(state.activities) ? state.activities : [],
    notifications: Array.isArray(state.notifications) ? state.notifications : [],
    archivedRoadmaps:
      state.archivedRoadmaps && typeof state.archivedRoadmaps === 'object'
        ? state.archivedRoadmaps
        : {},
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
    const key = getUserStorageKey();
    if (!key || typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(key);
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

export function writeBrowserStorage(state: WorkspaceState): void {
  try {
    const key = getUserStorageKey(state.studentProfile?.id);
    if (!key || typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export class LocalDataRepository implements DataRepository {
  public readonly providerName = 'local-api' as const;

  async loadWorkspace(): Promise<WorkspaceState> {
    try {
      const response = await fetch('/api/workspace', {
        headers: buildAuthHeaders(),
        credentials: 'same-origin',
      });
      if (response.ok) {
        const data = hydrateWorkspaceDefaults(
          (await response.json()) as WorkspaceState
        );
        writeBrowserStorage(data);
        return data;
      }
    } catch {
      // Fall back to user-scoped browser store if backend unreachable
    }

    const cached = readBrowserStorage();
    if (cached) {
      return { ...cached, storageProvider: 'local-browser' };
    }

    return { ...createInitialWorkspace(), storageProvider: 'local-browser' };
  }

  async saveProfile(input: StudentProfileInput): Promise<WorkspaceState> {
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
        credentials: 'same-origin',
        body: JSON.stringify(input),
      });
      if (response.ok) {
        const updated = hydrateWorkspaceDefaults(
          (await response.json()) as WorkspaceState
        );
        writeBrowserStorage(updated);
        return updated;
      }
      if (!response.ok) {
        const errPayload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          errPayload?.error ||
            (response.status >= 500
              ? 'Unable to save your profile to the server right now. Please try again.'
              : 'Profile validation failed on the server.')
        );
      }
    } catch (err) {
      if (
        err instanceof Error &&
        (err.message.includes('validation') ||
          err.message.includes('sign in') ||
          err.message.includes('server') ||
          err.message.includes('Database') ||
          err.message.includes('Unable to save'))
      ) {
        throw err;
      }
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
        headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
        credentials: 'same-origin',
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
    return this.loadWorkspace();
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
          storageMode?: 'local-development' | 'firestore';
        };
        const isFirestore = payload.storageMode === 'firestore' || firebase.isConfigured;
        return {
          backendConnected: true,
          storageMode: isFirestore ? 'firestore' : 'local-development',
          firebaseConfigured: isFirestore,
          geminiConfigured: Boolean(payload.geminiConfigured),
          phase: 'CareerOS Galaxy',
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
      phase: 'CareerOS Galaxy',
    };
  }
}

export const careerRepository: DataRepository = new LocalDataRepository();
