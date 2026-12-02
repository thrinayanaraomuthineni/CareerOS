import type {
  CareerRoadmap,
  CareerTwinComparison,
  StudentProfile,
  StudentProfileInput,
  SystemReadinessStatus,
  WorkspaceState,
} from '../types/domain';

export interface DataRepository {
  readonly providerName: 'local-api' | 'local-browser' | 'firestore';
  loadWorkspace(): Promise<WorkspaceState>;
  saveProfile(input: StudentProfileInput): Promise<WorkspaceState>;
  saveWorkspace(state: WorkspaceState): Promise<WorkspaceState>;
  resetWorkspace(): Promise<WorkspaceState>;
  getSystemReadiness(): Promise<SystemReadinessStatus>;
}

export interface AuthUserSummary {
  uid: string;
  email: string | null;
  displayName: string | null;
  provider: 'local-dev' | 'firebase';
}

export interface AuthService {
  readonly isFirebaseConfigured: boolean;
  getCurrentUser(): AuthUserSummary;
  signOut(): Promise<void>;
}

export interface AIServiceUnavailableResult {
  available: false;
  reason: 'PHASE_1_INTERFACE_ONLY' | 'API_KEY_NOT_CONFIGURED';
  message: string;
}

/**
 * Service interface prepared for Phase 2–8 server-side Gemini AI workflows.
 * All concrete implementations must call secure backend `/api/ai/*` endpoints
 * and never embed API keys or fabricate synthetic responses on the client.
 */
export interface GeminiCareerService {
  isReady(): Promise<boolean>;
  discoverCareerPaths(profile: StudentProfile): Promise<AIServiceUnavailableResult>;
  generatePersonalizedRoadmap(
    profile: StudentProfile
  ): Promise<CareerRoadmap | AIServiceUnavailableResult>;
  analyzeCareerTwin(
    profile: StudentProfile
  ): Promise<CareerTwinComparison | AIServiceUnavailableResult>;
  suggestProjectIdeas(profile: StudentProfile): Promise<AIServiceUnavailableResult>;
}
