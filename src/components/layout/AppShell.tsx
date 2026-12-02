import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import { AssistantDrawer } from '../assistant/AssistantDrawer';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { statusBanner, clearStatusBanner, errorMessage } = useCareerOS();

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0B132B] dark:bg-[#090E1A] dark:text-slate-100">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopNav onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-24">
          {errorMessage ? (
            <div
              role="alert"
              className="mb-6 flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-900/70 dark:text-rose-200 text-sm"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">{errorMessage}</span>
              </div>
            </div>
          ) : null}

          {statusBanner ? (
            <div
              role="status"
              className="mb-6 flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-blue-50/90 border border-blue-200/80 text-blue-900 dark:bg-blue-950/40 dark:border-blue-900/70 dark:text-blue-200 text-sm"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <span>{statusBanner}</span>
              </div>
              <button
                type="button"
                onClick={clearStatusBanner}
                aria-label="Dismiss message"
                className="p-1 rounded-md hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null}

          {children}
        </main>
      </div>

      <AssistantDrawer />
    </div>
  );
}
