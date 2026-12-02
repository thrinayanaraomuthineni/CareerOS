import React from 'react';
import { AuthScreen } from './components/auth/AuthScreen';
import { BuildView } from './components/build/BuildView';
import { DashboardView } from './components/dashboard/DashboardView';
import { DiscoverView } from './components/discover/DiscoverView';
import { LaunchpadView } from './components/launchpad/LaunchpadView';
import { AppShell } from './components/layout/AppShell';
import { LearnView } from './components/learn/LearnView';
import { ProfileOnboardingView } from './components/onboarding/ProfileOnboardingView';
import { RoadmapView } from './components/roadmap/RoadmapView';
import { SavedItemsView } from './components/saved/SavedItemsView';
import { SettingsView } from './components/settings/SettingsView';
import { CareerOSMark } from './components/ui/Primitives';
import { CareerOSProvider, useCareerOS } from './context/CareerOSContext';

function CareerOSContent() {
  const { activeModule, isOnboardingOpen } = useCareerOS();

  if (isOnboardingOpen) {
    return <ProfileOnboardingView />;
  }

  switch (activeModule) {
    case 'discover':
      return <DiscoverView />;
    case 'roadmap':
      return <RoadmapView />;
    case 'learn':
      return <LearnView />;
    case 'build':
      return <BuildView />;
    case 'launchpad':
      return <LaunchpadView />;
    case 'saved':
      return <SavedItemsView />;
    case 'settings':
      return <SettingsView />;
    case 'overview':
    default:
      return <DashboardView />;
  }
}

function CareerOSGate() {
  const { authReady, authUser } = useCareerOS();

  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#F5F7FF] dark:bg-[#050816] text-[#0B132B] dark:text-white">
        <CareerOSMark className="w-12 h-12 animate-pulse" />
        <p className="text-sm font-medium text-slate-600 dark:text-indigo-200/80">
          Loading your CareerOS universe...
        </p>
      </div>
    );
  }

  if (!authUser) {
    return <AuthScreen />;
  }

  return (
    <AppShell>
      <CareerOSContent />
    </AppShell>
  );
}

export default function App() {
  return (
    <CareerOSProvider>
      <CareerOSGate />
    </CareerOSProvider>
  );
}
