import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getCareerById } from '../data/careerCatalog';
import {
  buildCareerTwinComparison,
  buildNextBestMove,
  buildWeeklyStudySeries,
  calculateCareerReadiness,
} from '../domain/careerEngine';
import {
  type DomainSummaryMetric,
  evaluateAllCareers,
  normalizeDiscoverState,
  recordViewedCareerInWorkspace,
  selectPrimaryCareerInWorkspace,
  summarizeDomains,
  toggleSavedCareerInWorkspace,
  transferSkillGapsToWorkspace,
} from '../domain/discoverEngine';
import {
  addApplicationInWorkspace,
  addProjectInWorkspace,
  addSkillInWorkspace,
  type ApplicationInput,
  computeStudentDashboardSummary,
  deleteApplicationInWorkspace,
  deleteProjectInWorkspace,
  type ProjectInput,
  type StudentDashboardSummary,
  toggleLearningActivityInWorkspace,
  toggleRoadmapTaskInWorkspace,
  updateApplicationStageInWorkspace,
  updateProfessionalProfileInWorkspace,
  updateProjectInWorkspace,
} from '../domain/journeyEngine';
import { importProfileIntoResume } from '../domain/resumeEngine';
import {
  deleteProfileAvatar,
  fetchAuthMe,
  loginWithEmail,
  logoutSession,
  signupWithEmail,
  uploadProfileAvatarDataUrl,
} from '../services/authApi';
import {
  careerRepository,
  hydrateWorkspaceDefaults,
  setActiveCacheUserId,
  writeBrowserStorage,
} from '../services/localRepository';
import { createInitialWorkspace } from '../services/seedData';
import { buildAuthHeaders, clearSessionToken } from '../services/sessionToken';
import type {
  AuthUserAccount,
  BroadCareerCategoryId,
  CareerCatalogEntry,
  CareerCompatibilityEvaluation,
  CareerReadinessBreakdown,
  CareerRecommendation,
  CareerTwinComparison,
  JobApplication,
  NavigationModuleId,
  ProfessionalProfile,
  ResumeData,
  StudentProfileInput,
  SystemReadinessStatus,
  WeeklyTrajectoryPoint,
  WorkspaceState,
} from '../types/domain';
import {
  playSubtleClick,
  playSubtleSuccess,
  readSoundEnabledPreference,
  saveSoundEnabledPreference,
} from '../utils/soundEffects';

type ThemeMode = 'light' | 'dark';

interface CareerOSContextValue {
  // Authentication state
  authUser: AuthUserAccount | null;
  authReady: boolean;
  hasLegacyData: boolean;
  loginAccount: (email: string, password: string) => Promise<void>;
  signupAccount: (params: {
    name: string;
    email: string;
    password: string;
    importLegacyData?: boolean;
  }) => Promise<void>;
  logoutAccount: () => Promise<void>;
  refreshAuthSession: () => Promise<boolean>;
  // Workspace state
  workspace: WorkspaceState;
  isLoading: boolean;
  isSaving: boolean;
  errorMessage: string | null;
  statusBanner: string | null;
  activeModule: NavigationModuleId;
  setActiveModule: (moduleId: NavigationModuleId) => void;
  // Constellation cross-view jump state
  pendingConstellationCategory: BroadCareerCategoryId | null;
  openDiscoverWithCategory: (categoryId: BroadCareerCategoryId | null) => void;
  clearPendingConstellationCategory: () => void;
  isOnboardingOpen: boolean;
  openOnboarding: () => void;
  closeOnboarding: () => void;
  isAssistantOpen: boolean;
  openAssistant: () => void;
  closeAssistant: () => void;
  saveStudentProfile: (input: StudentProfileInput) => Promise<boolean>;
  uploadProfileAvatar: (dataUrl: string) => Promise<boolean>;
  removeProfileAvatar: () => Promise<boolean>;
  dismissProfileReminder: () => void;
  reopenProfileReminder: () => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  clearStatusBanner: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  triggerClickSound: () => void;
  triggerSuccessSound: () => void;
  systemReadiness: SystemReadinessStatus;
  readiness: CareerReadinessBreakdown;
  careerTwin: CareerTwinComparison;
  nextBestMove: CareerRecommendation;
  weeklySeries: WeeklyTrajectoryPoint[];
  dashboardSummary: StudentDashboardSummary;
  unreadNotificationsCount: number;
  // Discover state & actions
  discoverEvaluations: CareerCompatibilityEvaluation[];
  domainSummaries: DomainSummaryMetric[];
  primaryCareer: CareerCatalogEntry | undefined;
  toggleSaveCareer: (careerId: string) => Promise<void>;
  toggleCompareCareer: (careerId: string) => void;
  clearCompareCareers: () => void;
  selectPrimaryCareer: (careerId: string) => Promise<void>;
  transferSkillGaps: (careerId: string) => Promise<void>;
  markCareerViewed: (careerId: string) => void;
  // Roadmap, Learn, Build & Launchpad interconnected actions
  toggleRoadmapTask: (milestoneId: string, taskId: string) => void;
  addKnownSkill: (skillName: string) => void;
  toggleLearningActivity: (input: {
    id: string;
    skillName: string;
    moduleTitle: string;
    platform?: string;
    resourceUrl?: string;
  }) => void;
  addProject: (input: ProjectInput) => void;
  updateProject: (projectId: string, patch: Partial<ProjectInput>) => void;
  deleteProject: (projectId: string) => void;
  addApplication: (input: ApplicationInput) => void;
  updateApplicationStage: (appId: string, stage: JobApplication['stage']) => void;
  deleteApplication: (appId: string) => void;
  updateProfessionalProfile: (
    patch: Partial<
      Pick<
        ProfessionalProfile,
        'headline' | 'summary' | 'githubUrl' | 'linkedinUrl' | 'portfolioUrl'
      >
    >
  ) => void;
  saveResumeData: (resume: ResumeData, showBanner?: boolean) => void;
  importProfileToResume: (existing?: ResumeData) => ResumeData;
}

const THEME_STORAGE_KEY = 'careeros_theme_v1';

const CareerOSContext = createContext<CareerOSContextValue | null>(null);

async function postDiscoverMutation(
  endpoint: string,
  careerId: string
): Promise<WorkspaceState | null> {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({ careerId }),
    });
    if (res.ok) {
      return hydrateWorkspaceDefaults((await res.json()) as WorkspaceState);
    }
  } catch {
    // Graceful fallback handled by caller
  }
  return null;
}

export function CareerOSProvider({ children }: { children: React.ReactNode }) {
  const [authUser, setAuthUser] = useState<AuthUserAccount | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [hasLegacyData, setHasLegacyData] = useState<boolean>(false);

  const [workspace, setWorkspace] = useState<WorkspaceState>(() =>
    createInitialWorkspace()
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [activeModule, setActiveModuleState] =
    useState<NavigationModuleId>('overview');
  const [pendingConstellationCategory, setPendingConstellationCategory] =
    useState<BroadCareerCategoryId | null>(null);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
      return 'dark'; // Galaxy Midnight default, cleanly toggleable to Aurora Light
    } catch {
      return 'dark';
    }
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    readSoundEnabledPreference()
  );
  const [systemReadiness, setSystemReadiness] = useState<SystemReadinessStatus>({
    backendConnected: true,
    storageMode: 'local-development',
    firebaseConfigured: false,
    geminiConfigured: false,
    phase: 'CareerOS Galaxy',
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Initial session & workspace bootstrap
  useEffect(() => {
    let active = true;
    async function bootstrap() {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const [me, readinessStatus] = await Promise.all([
          fetchAuthMe(),
          careerRepository.getSystemReadiness(),
        ]);
        if (!active) return;
        setSystemReadiness(readinessStatus);
        setHasLegacyData(Boolean(me.hasLegacyData));

        if (me.authenticated && me.user) {
          setAuthUser(me.user);
          setActiveCacheUserId(me.user.id);
          const loadedWorkspace = await careerRepository.loadWorkspace();
          if (!active) return;
          setWorkspace(loadedWorkspace);
        } else {
          setAuthUser(null);
          setActiveCacheUserId(null);
          setWorkspace(createInitialWorkspace());
        }
      } catch (err) {
        if (!active) return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to connect to CareerOS right now.'
        );
      } finally {
        if (active) {
          setAuthReady(true);
          setIsLoading(false);
        }
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const triggerClickSound = useCallback(() => {
    playSubtleClick(soundEnabled);
  }, [soundEnabled]);

  const triggerSuccessSound = useCallback(() => {
    playSubtleSuccess(soundEnabled);
  }, [soundEnabled]);

  // =========================================================================
  // Authentication Actions
  // =========================================================================

  const loginAccount = useCallback(
    async (email: string, password: string) => {
      const { user, workspace: loaded } = await loginWithEmail({ email, password });
      const hydrated = hydrateWorkspaceDefaults(loaded);
      setActiveCacheUserId(user.id);
      writeBrowserStorage(hydrated);
      setAuthUser(user);
      setHasLegacyData(false);
      setWorkspace(hydrated);
      setActiveModuleState('overview');
      setIsOnboardingOpen(false);
      setErrorMessage(null);
      playSubtleSuccess(soundEnabled);
      setStatusBanner(`Welcome back, ${hydrated.studentProfile.name || user.name}!`);
    },
    [soundEnabled]
  );

  const signupAccount = useCallback(
    async (params: {
      name: string;
      email: string;
      password: string;
      importLegacyData?: boolean;
    }) => {
      const { user, workspace: created } = await signupWithEmail(params);
      const hydrated = hydrateWorkspaceDefaults(created);
      setActiveCacheUserId(user.id);
      writeBrowserStorage(hydrated);
      setAuthUser(user);
      setHasLegacyData(false);
      setWorkspace(hydrated);
      setActiveModuleState('overview');
      setIsOnboardingOpen(false);
      setErrorMessage(null);
      playSubtleSuccess(soundEnabled);
      setStatusBanner(
        params.importLegacyData
          ? `Account created! Your existing CareerOS workspace is ready, ${user.name}.`
          : `Welcome to CareerOS, ${user.name}! Explore the Career Constellation whenever you're ready.`
      );
    },
    [soundEnabled]
  );

  const logoutAccount = useCallback(async () => {
    playSubtleClick(soundEnabled);
    try {
      await logoutSession();
    } catch {
      // Clear local session state even on transient network hiccup
    }
    clearSessionToken();
    setAuthUser(null);
    setActiveCacheUserId(null);
    setWorkspace(createInitialWorkspace());
    setIsOnboardingOpen(false);
    setIsAssistantOpen(false);
    setActiveModuleState('overview');
    setStatusBanner(null);
    setErrorMessage(null);
  }, [soundEnabled]);

  const refreshAuthSession = useCallback(async (): Promise<boolean> => {
    try {
      const me = await fetchAuthMe();
      if (me.authenticated && me.user) {
        setAuthUser(me.user);
        setActiveCacheUserId(me.user.id);
        return true;
      }
      clearSessionToken();
      setAuthUser(null);
      setActiveCacheUserId(null);
      return false;
    } catch {
      return Boolean(authUser);
    }
  }, [authUser]);

  // =========================================================================
  // Navigation & Profile Actions
  // =========================================================================

  const setActiveModule = useCallback(
    (moduleId: NavigationModuleId) => {
      playSubtleClick(soundEnabled);
      setIsOnboardingOpen(false);
      setActiveModuleState(moduleId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [soundEnabled]
  );

  const openDiscoverWithCategory = useCallback(
    (categoryId: BroadCareerCategoryId | null) => {
      playSubtleClick(soundEnabled);
      setPendingConstellationCategory(categoryId);
      setIsOnboardingOpen(false);
      setActiveModuleState('discover');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [soundEnabled]
  );

  const clearPendingConstellationCategory = useCallback(() => {
    setPendingConstellationCategory(null);
  }, []);

  const openOnboarding = useCallback(() => {
    playSubtleClick(soundEnabled);
    setIsOnboardingOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [soundEnabled]);

  const closeOnboarding = useCallback(() => {
    playSubtleClick(soundEnabled);
    setIsOnboardingOpen(false);
  }, [soundEnabled]);

  const openAssistant = useCallback(() => {
    playSubtleClick(soundEnabled);
    setIsAssistantOpen(true);
  }, [soundEnabled]);

  const closeAssistant = useCallback(() => {
    playSubtleClick(soundEnabled);
    setIsAssistantOpen(false);
  }, [soundEnabled]);

  const saveStudentProfile = useCallback(
    async (input: StudentProfileInput): Promise<boolean> => {
      setIsSaving(true);
      setErrorMessage(null);
      try {
        const updated = await careerRepository.saveProfile(input);
        setWorkspace(updated);
        if (updated.studentProfile.name) {
          setAuthUser((prev) =>
            prev ? { ...prev, name: updated.studentProfile.name } : prev
          );
        }
        setIsOnboardingOpen(false);
        setActiveModuleState('overview');
        playSubtleSuccess(soundEnabled);
        setStatusBanner(
          'Profile saved! Your career suggestions, learning plan, and resume summary are now updated.'
        );
        return true;
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to save your profile.'
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [soundEnabled]
  );

  const uploadProfileAvatar = useCallback(
    async (dataUrl: string): Promise<boolean> => {
      setIsSaving(true);
      setErrorMessage(null);
      try {
        const updated = hydrateWorkspaceDefaults(
          await uploadProfileAvatarDataUrl(dataUrl)
        );
        setWorkspace(updated);
        writeBrowserStorage(updated);
        playSubtleSuccess(soundEnabled);
        setStatusBanner('Profile picture updated!');
        return true;
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to upload profile picture.'
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [soundEnabled]
  );

  const removeProfileAvatar = useCallback(async (): Promise<boolean> => {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const updated = hydrateWorkspaceDefaults(await deleteProfileAvatar());
      setWorkspace(updated);
      writeBrowserStorage(updated);
      playSubtleClick(soundEnabled);
      setStatusBanner('Profile picture removed.');
      return true;
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to remove profile picture.'
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [soundEnabled]);

  const dismissProfileReminder = useCallback(() => {
    playSubtleClick(soundEnabled);
    setWorkspace((prev) => {
      const next: WorkspaceState = {
        ...prev,
        studentProfile: {
          ...prev.studentProfile,
          profileReminderDismissed: true,
        },
      };
      void careerRepository.saveWorkspace(next);
      return next;
    });
  }, [soundEnabled]);

  const reopenProfileReminder = useCallback(() => {
    playSubtleClick(soundEnabled);
    setWorkspace((prev) => {
      const next: WorkspaceState = {
        ...prev,
        studentProfile: {
          ...prev.studentProfile,
          profileReminderDismissed: false,
        },
      };
      void careerRepository.saveWorkspace(next);
      return next;
    });
  }, [soundEnabled]);

  const markAllNotificationsRead = useCallback(() => {
    playSubtleClick(soundEnabled);
    setWorkspace((prev) => {
      const next: WorkspaceState = {
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      };
      void careerRepository.saveWorkspace(next);
      return next;
    });
  }, [soundEnabled]);

  const markNotificationRead = useCallback((id: string) => {
    setWorkspace((prev) => {
      const next: WorkspaceState = {
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
      };
      void careerRepository.saveWorkspace(next);
      return next;
    });
  }, []);

  // =========================================================================
  // Discover Interconnected Actions
  // =========================================================================

  const toggleSaveCareer = useCallback(
    async (careerId: string) => {
      const career = getCareerById(careerId);
      if (!career) return;

      const serverUpdated = await postDiscoverMutation('/api/discover/save', careerId);
      if (serverUpdated) {
        setWorkspace(serverUpdated);
        writeBrowserStorage(serverUpdated);
        const isNowSaved = serverUpdated.discoveryState.savedCareerIds.includes(careerId);
        if (isNowSaved) playSubtleSuccess(soundEnabled);
        else playSubtleClick(soundEnabled);
        setStatusBanner(
          isNowSaved
            ? `Saved ${career.title} to Saved Items.`
            : `Removed ${career.title} from Saved Items.`
        );
        return;
      }

      setWorkspace((prev) => {
        const next = toggleSavedCareerInWorkspace(prev, careerId);
        void careerRepository.saveWorkspace(next);
        const isNowSaved = next.discoveryState.savedCareerIds.includes(careerId);
        if (isNowSaved) playSubtleSuccess(soundEnabled);
        else playSubtleClick(soundEnabled);
        setStatusBanner(
          isNowSaved
            ? `Saved ${career.title} to Saved Items.`
            : `Removed ${career.title} from Saved Items.`
        );
        return next;
      });
    },
    [soundEnabled]
  );

  const toggleCompareCareer = useCallback(
    (careerId: string) => {
      const career = getCareerById(careerId);
      if (!career) return;
      playSubtleClick(soundEnabled);

      setWorkspace((prev) => {
        const current = normalizeDiscoverState(prev.discoveryState);
        const exists = current.comparedCareerIds.includes(careerId);
        if (!exists && current.comparedCareerIds.length >= 3) {
          setStatusBanner(
            'You can compare up to 3 careers at a time. Remove one before adding another.'
          );
          return prev;
        }
        const comparedCareerIds = exists
          ? current.comparedCareerIds.filter((id) => id !== careerId)
          : [...current.comparedCareerIds, careerId];

        const next: WorkspaceState = {
          ...prev,
          discoveryState: {
            ...current,
            comparedCareerIds,
            lastUpdatedAt: new Date().toISOString(),
          },
        };
        void careerRepository.saveWorkspace(next);
        return next;
      });
    },
    [soundEnabled]
  );

  const clearCompareCareers = useCallback(() => {
    playSubtleClick(soundEnabled);
    setWorkspace((prev) => {
      const current = normalizeDiscoverState(prev.discoveryState);
      const next: WorkspaceState = {
        ...prev,
        discoveryState: {
          ...current,
          comparedCareerIds: [],
          lastUpdatedAt: new Date().toISOString(),
        },
      };
      void careerRepository.saveWorkspace(next);
      return next;
    });
  }, [soundEnabled]);

  const selectPrimaryCareer = useCallback(
    async (careerId: string) => {
      const career = getCareerById(careerId);
      if (!career) return;
      setIsSaving(true);
      try {
        const serverUpdated = await postDiscoverMutation(
          '/api/discover/select-primary',
          careerId
        );
        if (serverUpdated) {
          setWorkspace(serverUpdated);
          writeBrowserStorage(serverUpdated);
          const restored = serverUpdated.roadmap.completionPercent > 0;
          playSubtleSuccess(soundEnabled);
          setStatusBanner(
            restored
              ? `Switched back to ${career.title} and restored your saved roadmap progress (${serverUpdated.roadmap.completionPercent}%).`
              : `${career.title} is now your career goal! Your Roadmap, Learn skills, and Build projects are ready.`
          );
        } else {
          setWorkspace((prev) => {
            const next = selectPrimaryCareerInWorkspace(prev, careerId);
            void careerRepository.saveWorkspace(next);
            return next;
          });
          playSubtleSuccess(soundEnabled);
          setStatusBanner(
            `${career.title} is now your career goal! Your Roadmap, Learn skills, and Build projects are ready.`
          );
        }
      } finally {
        setIsSaving(false);
      }
    },
    [soundEnabled]
  );

  const transferSkillGaps = useCallback(
    async (careerId: string) => {
      const career = getCareerById(careerId);
      if (!career) return;
      setIsSaving(true);
      try {
        const serverUpdated = await postDiscoverMutation(
          '/api/discover/transfer-gaps',
          careerId
        );
        if (serverUpdated) {
          setWorkspace(serverUpdated);
          writeBrowserStorage(serverUpdated);
        } else {
          setWorkspace((prev) => {
            const next = transferSkillGapsToWorkspace(prev, careerId);
            void careerRepository.saveWorkspace(next);
            return next;
          });
        }
        playSubtleSuccess(soundEnabled);
        setStatusBanner(`Added skills to learn for ${career.title} in Learn.`);
      } finally {
        setIsSaving(false);
      }
    },
    [soundEnabled]
  );

  const markCareerViewed = useCallback((careerId: string) => {
    setWorkspace((prev) => {
      const current = normalizeDiscoverState(prev.discoveryState);
      if (current.viewedCareerIds.includes(careerId)) return prev;
      const next = recordViewedCareerInWorkspace(prev, careerId);
      void postDiscoverMutation('/api/discover/view', careerId);
      return next;
    });
  }, []);

  // =========================================================================
  // Roadmap, Learn, Build & Career Launchpad Actions
  // =========================================================================

  const toggleRoadmapTask = useCallback(
    (milestoneId: string, taskId: string) => {
      playSubtleSuccess(soundEnabled);
      setWorkspace((prev) => {
        const next = toggleRoadmapTaskInWorkspace(prev, milestoneId, taskId);
        void careerRepository.saveWorkspace(next);
        return next;
      });
    },
    [soundEnabled]
  );

  const addKnownSkill = useCallback(
    (skillName: string) => {
      const cleaned = skillName.trim();
      if (!cleaned) return;
      playSubtleSuccess(soundEnabled);
      setWorkspace((prev) => {
        const next = addSkillInWorkspace(prev, cleaned);
        void careerRepository.saveWorkspace(next);
        return next;
      });
      setStatusBanner(`Added "${cleaned}" to your skills.`);
    },
    [soundEnabled]
  );

  const toggleLearningActivity = useCallback(
    (input: {
      id: string;
      skillName: string;
      moduleTitle: string;
      platform?: string;
      resourceUrl?: string;
    }) => {
      playSubtleSuccess(soundEnabled);
      setWorkspace((prev) => {
        const next = toggleLearningActivityInWorkspace(prev, input);
        void careerRepository.saveWorkspace(next);
        return next;
      });
    },
    [soundEnabled]
  );

  const addProject = useCallback(
    (input: ProjectInput) => {
      if (!input.title.trim()) return;
      playSubtleSuccess(soundEnabled);
      setWorkspace((prev) => {
        const next = addProjectInWorkspace(prev, input);
        void careerRepository.saveWorkspace(next);
        return next;
      });
      setStatusBanner(`Added "${input.title.trim()}" to your projects.`);
    },
    [soundEnabled]
  );

  const updateProject = useCallback(
    (projectId: string, patch: Partial<ProjectInput>) => {
      playSubtleClick(soundEnabled);
      setWorkspace((prev) => {
        const next = updateProjectInWorkspace(prev, projectId, patch);
        void careerRepository.saveWorkspace(next);
        return next;
      });
    },
    [soundEnabled]
  );

  const deleteProject = useCallback(
    (projectId: string) => {
      playSubtleClick(soundEnabled);
      setWorkspace((prev) => {
        const next = deleteProjectInWorkspace(prev, projectId);
        void careerRepository.saveWorkspace(next);
        return next;
      });
      setStatusBanner('Project removed.');
    },
    [soundEnabled]
  );

  const addApplication = useCallback(
    (input: ApplicationInput) => {
      if (!input.company.trim() || !input.roleTitle.trim()) return;
      playSubtleSuccess(soundEnabled);
      setWorkspace((prev) => {
        const next = addApplicationInWorkspace(prev, input);
        void careerRepository.saveWorkspace(next);
        return next;
      });
      setStatusBanner(`Saved "${input.roleTitle.trim()}" to Saved Items & Launchpad.`);
    },
    [soundEnabled]
  );

  const updateApplicationStage = useCallback(
    (appId: string, stage: JobApplication['stage']) => {
      playSubtleClick(soundEnabled);
      setWorkspace((prev) => {
        const next = updateApplicationStageInWorkspace(prev, appId, stage);
        void careerRepository.saveWorkspace(next);
        return next;
      });
    },
    [soundEnabled]
  );

  const deleteApplication = useCallback(
    (appId: string) => {
      playSubtleClick(soundEnabled);
      setWorkspace((prev) => {
        const next = deleteApplicationInWorkspace(prev, appId);
        void careerRepository.saveWorkspace(next);
        return next;
      });
    },
    [soundEnabled]
  );

  const updateProfessionalProfile = useCallback(
    (
      patch: Partial<
        Pick<
          ProfessionalProfile,
          'headline' | 'summary' | 'githubUrl' | 'linkedinUrl' | 'portfolioUrl'
        >
      >
    ) => {
      playSubtleSuccess(soundEnabled);
      setWorkspace((prev) => {
        const next = updateProfessionalProfileInWorkspace(prev, patch);
        void careerRepository.saveWorkspace(next);
        return next;
      });
      setStatusBanner('Saved your resume & profile details.');
    },
    [soundEnabled]
  );

  const saveResumeData = useCallback(
    (resume: ResumeData, showBanner = true) => {
      const nowIso = new Date().toISOString();
      const stamped: ResumeData = { ...resume, updatedAt: nowIso };
      setWorkspace((prev) => {
        const next: WorkspaceState = {
          ...prev,
          resumeData: stamped,
          lastSyncedAt: nowIso,
        };
        void careerRepository.saveWorkspace(next);
        return next;
      });
      if (showBanner) {
        playSubtleSuccess(soundEnabled);
        setStatusBanner('Resume saved to your workspace.');
      }
    },
    [soundEnabled]
  );

  const importProfileToResume = useCallback(
    (existing?: ResumeData): ResumeData => {
      const imported = importProfileIntoResume(workspace, existing ?? workspace.resumeData);
      playSubtleClick(soundEnabled);
      setWorkspace((prev) => {
        const next: WorkspaceState = {
          ...prev,
          resumeData: imported,
          lastSyncedAt: imported.updatedAt,
        };
        void careerRepository.saveWorkspace(next);
        return next;
      });
      setStatusBanner('Imported your saved profile, skills, and projects into your resume.');
      return imported;
    },
    [workspace, soundEnabled]
  );

  const clearStatusBanner = useCallback(() => setStatusBanner(null), []);

  const toggleTheme = useCallback(() => {
    playSubtleClick(soundEnabled);
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, [soundEnabled]);

  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      playSubtleClick(soundEnabled);
      setTheme(mode);
    },
    [soundEnabled]
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveSoundEnabledPreference(next);
      if (next) {
        playSubtleSuccess(true);
      }
      return next;
    });
  }, []);

  const readiness = useMemo(
    () => calculateCareerReadiness(workspace),
    [workspace]
  );

  const careerTwin = useMemo(
    () =>
      buildCareerTwinComparison(
        workspace.studentProfile,
        workspace.skills,
        workspace.discoveryState?.primaryCareerId ?? null
      ),
    [
      workspace.studentProfile,
      workspace.skills,
      workspace.discoveryState?.primaryCareerId,
    ]
  );

  const nextBestMove = useMemo(
    () => buildNextBestMove(workspace),
    [workspace]
  );

  const weeklySeries = useMemo(
    () => buildWeeklyStudySeries(workspace.studentProfile),
    [workspace.studentProfile]
  );

  const unreadNotificationsCount = useMemo(
    () => workspace.notifications.filter((n) => !n.read).length,
    [workspace.notifications]
  );

  const discoverEvaluations = useMemo(
    () => evaluateAllCareers(workspace.studentProfile, workspace.skills),
    [workspace.studentProfile, workspace.skills]
  );

  const domainSummaries = useMemo(
    () => summarizeDomains(discoverEvaluations),
    [discoverEvaluations]
  );

  const primaryCareer = useMemo(
    () => getCareerById(workspace.discoveryState?.primaryCareerId),
    [workspace.discoveryState?.primaryCareerId]
  );

  const dashboardSummary = useMemo(
    () => computeStudentDashboardSummary(workspace, primaryCareer),
    [workspace, primaryCareer]
  );

  const value: CareerOSContextValue = {
    authUser,
    authReady,
    hasLegacyData,
    loginAccount,
    signupAccount,
    logoutAccount,
    refreshAuthSession,
    workspace,
    isLoading,
    isSaving,
    errorMessage,
    statusBanner,
    activeModule,
    setActiveModule,
    pendingConstellationCategory,
    openDiscoverWithCategory,
    clearPendingConstellationCategory,
    isOnboardingOpen,
    openOnboarding,
    closeOnboarding,
    isAssistantOpen,
    openAssistant,
    closeAssistant,
    saveStudentProfile,
    uploadProfileAvatar,
    removeProfileAvatar,
    dismissProfileReminder,
    reopenProfileReminder,
    markAllNotificationsRead,
    markNotificationRead,
    clearStatusBanner,
    searchQuery,
    setSearchQuery,
    theme,
    toggleTheme,
    setThemeMode,
    soundEnabled,
    toggleSound,
    triggerClickSound,
    triggerSuccessSound,
    systemReadiness,
    readiness,
    careerTwin,
    nextBestMove,
    weeklySeries,
    dashboardSummary,
    unreadNotificationsCount,
    discoverEvaluations,
    domainSummaries,
    primaryCareer,
    toggleSaveCareer,
    toggleCompareCareer,
    clearCompareCareers,
    selectPrimaryCareer,
    transferSkillGaps,
    markCareerViewed,
    toggleRoadmapTask,
    addKnownSkill,
    toggleLearningActivity,
    addProject,
    updateProject,
    deleteProject,
    addApplication,
    updateApplicationStage,
    deleteApplication,
    updateProfessionalProfile,
    saveResumeData,
    importProfileToResume,
  };

  return (
    <CareerOSContext.Provider value={value}>
      {children}
    </CareerOSContext.Provider>
  );
}

export function useCareerOS(): CareerOSContextValue {
  const ctx = useContext(CareerOSContext);
  if (!ctx) {
    throw new Error('useCareerOS must be used within a CareerOSProvider');
  }
  return ctx;
}
