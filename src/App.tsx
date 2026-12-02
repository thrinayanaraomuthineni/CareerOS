import React from 'react';
import { DashboardView } from './components/dashboard/DashboardView';
import { AppShell } from './components/layout/AppShell';
import { ModuleComingSoonView } from './components/modules/ModuleComingSoonView';
import { ProfileOnboardingView } from './components/onboarding/ProfileOnboardingView';
import { SettingsView } from './components/settings/SettingsView';
import { CareerOSProvider, useCareerOS } from './context/CareerOSContext';

function CareerOSContent() {
  const { activeModule, isOnboardingOpen } = useCareerOS();

  if (isOnboardingOpen) {
    return <ProfileOnboardingView />;
  }

  if (activeModule === 'overview') {
    return <DashboardView />;
  }

  if (activeModule === 'settings') {
    return <SettingsView />;
  }

  return <ModuleComingSoonView moduleId={activeModule} />;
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
