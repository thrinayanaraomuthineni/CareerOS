import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  buildCareerTwinComparison,
  buildNextBestMove,
  buildWeeklyStudySeries,
  calculateCareerReadiness,
} from '../domain/careerEngine';
import { careerRepository } from '../services/localRepository';
import { createInitialWorkspace } from '../services/seedData';
import type {
  CareerReadinessBreakdown,
  CareerRecommendation,
  CareerTwinComparison,
  NavigationModuleId,
  StudentProfileInput,
  SystemReadinessStatus,
  WeeklyTrajectoryPoint,
  WorkspaceState,
} from '../types/domain';

type ThemeMode = 'light' | 'dark';

interface CareerOSContextValue {
  workspace: WorkspaceState;
  isLoading: boolean;
  isSaving: boolean;
  errorMessage: string | null;
  statusBanner: string | null;
  activeModule: NavigationModuleId;
  setActiveModule: (moduleId: NavigationModuleId) => void;
  isOnboardingOpen: boolean;
  openOnboarding: () => void;
  closeOnboarding: () => void;
  saveStudentProfile: (input: StudentProfileInput) => Promise<boolean>;
  resetWorkspaceData: () => Promise<void>;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  clearStatusBanner: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  systemReadiness: SystemReadinessStatus;
  readiness: CareerReadinessBreakdown;
  careerTwin: CareerTwinComparison;
  nextBestMove: CareerRecommendation;
  weeklySeries: WeeklyTrajectoryPoint[];
  unreadNotificationsCount: number;
}

const THEME_STORAGE_KEY = 'careeros_theme_v1';

const CareerOSContext = createContext<CareerOSContextValue | null>(null);

export function CareerOSProvider({ children }: { children: React.ReactNode }) {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() =>
    createInitialWorkspace()
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [activeModule, setActiveModuleState] =
    useState<NavigationModuleId>('overview');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [systemReadiness, setSystemReadiness] = useState<SystemReadinessStatus>({
    backendConnected: true,
    storageMode: 'local-development',
    firebaseConfigured: false,
    geminiConfigured: false,
    phase: 'Phase 1 — Foundation',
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

  useEffect(() => {
    let active = true;
    async function hydrate() {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const [loadedWorkspace, readinessStatus] = await Promise.all([
          careerRepository.loadWorkspace(),
          careerRepository.getSystemReadiness(),
        ]);
        if (!active) return;
        setWorkspace(loadedWorkspace);
        setSystemReadiness(readinessStatus);
      } catch (err) {
        if (!active) return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to load workspace state.'
        );
      } finally {
        if (active) setIsLoading(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const setActiveModule = useCallback((moduleId: NavigationModuleId) => {
    setIsOnboardingOpen(false);
    setActiveModuleState(moduleId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openOnboarding = useCallback(() => {
    setIsOnboardingOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeOnboarding = useCallback(() => {
    setIsOnboardingOpen(false);
  }, []);

  const saveStudentProfile = useCallback(
    async (input: StudentProfileInput): Promise<boolean> => {
      setIsSaving(true);
      setErrorMessage(null);
      try {
        const updated = await careerRepository.saveProfile(input);
        setWorkspace(updated);
        setIsOnboardingOpen(false);
        setActiveModuleState('overview');
        setStatusBanner(
          'Profile saved. Career Readiness Index, Career Twin, and Skill Intelligence have been updated.'
        );
        return true;
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to save student profile.'
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    []
  );

  const resetWorkspaceData = useCallback(async () => {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const fresh = await careerRepository.resetWorkspace();
      setWorkspace(fresh);
      setIsOnboardingOpen(false);
      setActiveModuleState('overview');
      setStatusBanner(
        'Workspace reset to the illustrative Phase 1 baseline state.'
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to reset workspace.'
      );
    } finally {
      setIsSaving(false);
    }
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setWorkspace((prev) => {
      const next: WorkspaceState = {
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      };
      void careerRepository.saveWorkspace(next);
      return next;
    });
  }, []);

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

  const clearStatusBanner = useCallback(() => setStatusBanner(null), []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setTheme(mode);
  }, []);

  const readiness = useMemo(
    () => calculateCareerReadiness(workspace),
    [workspace]
  );

  const careerTwin = useMemo(
    () => buildCareerTwinComparison(workspace.studentProfile, workspace.skills),
    [workspace.studentProfile, workspace.skills]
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

  const value: CareerOSContextValue = {
    workspace,
    isLoading,
    isSaving,
    errorMessage,
    statusBanner,
    activeModule,
    setActiveModule,
    isOnboardingOpen,
    openOnboarding,
    closeOnboarding,
    saveStudentProfile,
    resetWorkspaceData,
    markAllNotificationsRead,
    markNotificationRead,
    clearStatusBanner,
    searchQuery,
    setSearchQuery,
    theme,
    toggleTheme,
    setThemeMode,
    systemReadiness,
    readiness,
    careerTwin,
    nextBestMove,
    weeklySeries,
    unreadNotificationsCount,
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
