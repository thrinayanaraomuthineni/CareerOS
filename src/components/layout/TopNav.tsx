import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Settings,
  Sun,
  UserPen,
} from 'lucide-react';
import { getModuleConfig, NAVIGATION_MODULES } from '../../config/navigation';
import { useCareerOS } from '../../context/CareerOSContext';

interface TopNavProps {
  onOpenMobileMenu: () => void;
}

export function TopNav({ onOpenMobileMenu }: TopNavProps) {
  const {
    activeModule,
    setActiveModule,
    isOnboardingOpen,
    openOnboarding,
    workspace,
    searchQuery,
    setSearchQuery,
    theme,
    toggleTheme,
    unreadNotificationsCount,
    markAllNotificationsRead,
    markNotificationRead,
    resetWorkspaceData,
  } = useCareerOS();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setNotificationsOpen(false);
        setProfileMenuOpen(false);
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const { studentProfile, skills } = workspace;
  const activeConfig = getModuleConfig(activeModule);

  const initials = useMemo(() => {
    if (!studentProfile.name.trim()) return 'ST';
    const parts = studentProfile.name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [studentProfile.name]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const moduleMatches = NAVIGATION_MODULES.filter(
      (m) =>
        m.label.toLowerCase().includes(q) ||
        m.tagline.toLowerCase().includes(q)
    ).map((m) => ({
      id: `mod_${m.id}`,
      label: m.label,
      meta: m.implementedInPhase1 ? 'Workspace section' : m.plannedPhase,
      onSelect: () => {
        setActiveModule(m.id);
        setSearchQuery('');
        setSearchFocused(false);
      },
    }));

    const skillMatches = skills
      .filter((s) => s.name.toLowerCase().includes(q))
      .map((s) => ({
        id: `skill_${s.id}`,
        label: s.name,
        meta: `Skill · ${s.proficiency}% ${s.level}`,
        onSelect: () => {
          setActiveModule('overview');
          setSearchQuery('');
          setSearchFocused(false);
        },
      }));

    return [...moduleMatches, ...skillMatches].slice(0, 6);
  }, [searchQuery, skills, setActiveModule, setSearchQuery]);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0D1322]/95 backdrop-blur-sm border-b border-slate-200/90 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Left zone: mobile drawer button + contextual title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-400 dark:text-slate-500 whitespace-nowrap">
            CareerOS
          </span>
          <span
            className="hidden sm:inline text-slate-300 dark:text-slate-700"
            aria-hidden="true"
          >
            /
          </span>
          <span className="font-display font-semibold text-[#0B132B] dark:text-white truncate">
            {isOnboardingOpen
              ? studentProfile.onboardingCompleted
                ? 'Edit Student Profile'
                : 'Student Onboarding'
              : activeConfig.label}
          </span>
        </div>
      </div>

      {/* Center zone: Search interface */}
      <div ref={searchRef} className="relative flex-1 max-w-md hidden md:block">
        <label htmlFor="careeros-global-search" className="sr-only">
          Search CareerOS modules and skills
        </label>
        <Search
          className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id="careeros-global-search"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setSearchFocused(true)}
          placeholder="Search modules, skills, or career domains..."
          className="w-full h-10 pl-10 pr-4 text-sm rounded-lg bg-slate-50 border border-slate-200 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 transition-colors"
        />

        {searchFocused && searchQuery.trim().length > 0 ? (
          <div
            role="listbox"
            aria-label="Search results"
            className="absolute left-0 right-0 mt-2 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden z-40"
          >
            {searchResults.length > 0 ? (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {searchResults.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={item.onSelect}
                      className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-medium text-[#0B132B] dark:text-slate-100 truncate">
                        {item.label}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                        {item.meta}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                No modules or tracked skills match “{searchQuery.trim()}”.
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Right zone: Theme toggle, Notifications, Profile Dropdown */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
          }
          title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          className="p-2 rounded-lg text-slate-600 hover:text-[#0B132B] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          {theme === 'light' ? (
            <Moon className="w-[18px] h-[18px]" />
          ) : (
            <Sun className="w-[18px] h-[18px]" />
          )}
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen((prev) => !prev);
              setProfileMenuOpen(false);
            }}
            aria-label={`Notifications (${unreadNotificationsCount} unread)`}
            aria-expanded={notificationsOpen}
            className="relative p-2 rounded-lg text-slate-600 hover:text-[#0B132B] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadNotificationsCount > 0 ? (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-mono font-semibold flex items-center justify-center tabular-nums">
                {unreadNotificationsCount}
              </span>
            ) : null}
          </button>

          {notificationsOpen ? (
            <div
              role="region"
              aria-label="Notifications"
              className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden z-40"
            >
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                  Notifications
                </h3>
                {unreadNotificationsCount > 0 ? (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
                  >
                    Mark all read
                  </button>
                ) : null}
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                {workspace.notifications.length > 0 ? (
                  workspace.notifications.map((notif) => (
                    <button
                      key={notif.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(notif.id);
                        setNotificationsOpen(false);
                        if (notif.openOnboarding) {
                          openOnboarding();
                        } else if (notif.actionModule) {
                          setActiveModule(notif.actionModule);
                        }
                      }}
                      className={`w-full px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer ${
                        notif.read ? 'opacity-70' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[#0B132B] dark:text-slate-100">
                          {notif.title}
                        </p>
                        {!notif.read ? (
                          <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 shrink-0">
                            New
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        {notif.body}
                      </p>
                    </button>
                  ))
                ) : (
                  <p className="px-4 py-6 text-xs text-center text-slate-500">
                    All caught up.
                  </p>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Profile avatar & dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileMenuOpen((prev) => !prev);
              setNotificationsOpen(false);
            }}
            aria-label="Open student profile menu"
            aria-expanded={profileMenuOpen}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <span className="w-8 h-8 rounded-lg bg-[#0B132B] dark:bg-blue-600 text-white font-display text-xs font-semibold flex items-center justify-center shrink-0">
              {initials}
            </span>
            <span className="hidden sm:block text-left min-w-0 max-w-[140px]">
              <span className="block text-xs font-semibold text-[#0B132B] dark:text-slate-100 truncate">
                {studentProfile.onboardingCompleted
                  ? studentProfile.name
                  : 'Student Profile'}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {studentProfile.onboardingCompleted
                  ? studentProfile.academicYear || 'Active Student'
                  : 'Setup pending'}
              </span>
            </span>
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {profileMenuOpen ? (
            <div
              role="menu"
              aria-label="Profile options"
              className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden z-40"
            >
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <p className="text-sm font-semibold text-[#0B132B] dark:text-white truncate">
                  {studentProfile.onboardingCompleted
                    ? studentProfile.name
                    : 'Guest Student'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {studentProfile.onboardingCompleted
                    ? `${studentProfile.college}`
                    : 'Local Development Session'}
                </p>
              </div>
              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    openOnboarding();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <UserPen className="w-4 h-4 text-slate-400" />
                  <span>
                    {studentProfile.onboardingCompleted
                      ? 'Edit Student Profile'
                      : 'Complete Onboarding'}
                  </span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setActiveModule('settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Workspace Settings</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    void resetWorkspaceData();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Baseline Data</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
