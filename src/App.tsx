import React from 'react';
import { BuildView } from './components/build/BuildView';
import { DashboardView } from './components/dashboard/DashboardView';
import { DiscoverView } from './components/discover/DiscoverView';
import { LaunchpadView } from './components/launchpad/LaunchpadView';
import { AppShell } from './components/layout/AppShell';
import { LearnView } from './components/learn/LearnView';
import { ProfileOnboardingView } from './components/onboarding/ProfileOnboardingView';
import { RoadmapView } from './components/roadmap/RoadmapView';
import { SettingsView } from './components/settings/SettingsView';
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
    case 'settings':
      return <SettingsView />;
    case 'overview':
    default:
      return <DashboardView />;
  }
}

export default function App() {
  return (
    <CareerOSProvider>
      <AppShell>
        <CareerOSContent />
      </AppShell>
    </CareerOSProvider>
  );
}
