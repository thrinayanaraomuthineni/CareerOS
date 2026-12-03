import type {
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
