import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Bookmark,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserPen,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getModuleConfig, NAVIGATION_MODULES } from '../../config/navigation';
import { CAREER_CATALOG } from '../../data/careerCatalog';
import { useCareerOS } from '../../context/CareerOSContext';
import { UserAvatar } from '../ui/Primitives';

interface TopNavProps {
  onOpenMobileMenu: () => void;
}

export function TopNav({ onOpenMobileMenu }: TopNavProps) {
  const {
    authUser,
    logoutAccount,
    activeModule,
    setActiveModule,
    isOnboardingOpen,
    openOnboarding,
    workspace,
    searchQuery,
    setSearchQuery,
    theme,
    toggleTheme,
    soundEnabled,
    toggleSound,
    unreadNotificationsCount,
    markAllNotificationsRead,
    markNotificationRead,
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

  const { studentProfile } = workspace;
  const activeConfig = getModuleConfig(activeModule);
  const displayName =
    studentProfile.name?.trim() || authUser?.name || 'Student Account';

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const sectionMatches = NAVIGATION_MODULES.filter(
      (m) =>
        m.label.toLowerCase().includes(q) ||
        m.tagline.toLowerCase().includes(q)
    ).map((m) => ({
      id: `mod_${m.id}`,
      label: m.label,
      meta: m.tagline,
      onSelect: () => {
        setActiveModule(m.id);
        setSearchQuery('');
        setSearchFocused(false);
      },
    }));

    const careerMatches = CAREER_CATALOG.filter(
      (c) =>
        c.title.toLowerCase().includes(q) || c.domain.toLowerCase().includes(q)
    )
      .slice(0, 4)
      .map((c) => ({
        id: `career_${c.id}`,
        label: c.title,
        meta: `Career · ${c.domain}`,
        onSelect: () => {
          setActiveModule('discover');
          setSearchFocused(false);
        },
      }));

    return [...sectionMatches, ...careerMatches].slice(0, 6);
  }, [searchQuery, setActiveModule, setSearchQuery]);

  return (
    <header className="sticky top-0 z-30 h-14 sm:h-16 bg-[#EBF1FF]/86 dark:bg-[#080E24]/88 backdrop-blur-md border-b border-indigo-200/85 dark:border-indigo-400/18 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      {/* Left zone: mobile drawer button + current section */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:bg-indigo-50 dark:text-slate-300 dark:hover:bg-indigo-500/15 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-400 dark:text-indigo-300/60 whitespace-nowrap">
            CareerOS
          </span>
          <span
            className="hidden sm:inline text-slate-300 dark:text-indigo-500/40"
            aria-hidden="true"
          >
            /
          </span>
          <span className="font-display font-semibold text-[#0B132B] dark:text-white truncate">
            {isOnboardingOpen
              ? studentProfile.onboardingCompleted
                ? 'Edit My Profile'
                : 'My Profile'
              : activeConfig.label}
          </span>
        </div>
      </div>

      {/* Center zone: Quick Search */}
      <div ref={searchRef} className="relative flex-1 max-w-md hidden md:block">
        <label htmlFor="careeros-global-search" className="sr-only">
          Search careers or sections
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
          placeholder="Search careers, specialisations, or sections..."
          className="w-full h-10 pl-10 pr-4 text-sm rounded-xl bg-white/80 border border-indigo-200/85 text-[#0B132B] placeholder:text-slate-500/80 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:bg-[#0D1533] dark:border-indigo-400/20 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-cyan-400 transition-colors"
        />

        {searchFocused && searchQuery.trim().length > 0 ? (
          <div
            role="region"
            aria-label="Search results"
            className="absolute left-0 right-0 mt-2 bg-[#F9FAFF]/98 dark:bg-[#0C1329] border border-indigo-200/90 dark:border-indigo-400/25 rounded-xl shadow-[0_16px_40px_-16px_rgba(79,70,229,0.28)] overflow-hidden z-40"
          >
            {searchResults.length > 0 ? (
              <ul className="divide-y divide-indigo-50 dark:divide-indigo-400/15">
                {searchResults.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={item.onSelect}
                      className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-indigo-50/70 dark:hover:bg-indigo-500/15 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-medium text-[#0B132B] dark:text-slate-100 truncate">
                        {item.label}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                        {item.meta}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div
                role="status"
                aria-live="polite"
                className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400"
              >
                No matches for “{searchQuery.trim()}”.
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Right zone: Sound toggle, Theme toggle, Notifications, Profile Dropdown */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable subtle sound effects'}
          title={
            soundEnabled
              ? 'Sound effects: On (click to mute)'
              : 'Sound effects: Off (click to enable)'
          }
          className={`p-2 rounded-xl transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            soundEnabled
              ? 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:text-cyan-300 dark:bg-indigo-500/20 dark:hover:bg-indigo-500/30'
              : 'text-slate-500 hover:text-[#0B132B] hover:bg-indigo-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-indigo-500/15'
          }`}
        >
          {soundEnabled ? (
            <Volume2 className="w-[18px] h-[18px]" />
          ) : (
            <VolumeX className="w-[18px] h-[18px]" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === 'light'
              ? 'Switch to Midnight Galaxy dark theme'
              : 'Switch to Aurora Galaxy light theme'
          }
          title={
            theme === 'light'
              ? 'Switch to Midnight Galaxy (Dark)'
              : 'Switch to Aurora Galaxy (Light)'
          }
          className="p-2 rounded-xl text-slate-600 hover:text-[#0B132B] hover:bg-indigo-50 dark:text-cyan-200 dark:hover:text-white dark:hover:bg-indigo-500/15 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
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
            className="relative p-2 rounded-xl text-slate-600 hover:text-[#0B132B] hover:bg-indigo-50 dark:text-slate-300 dark:hover:text-white dark:hover:bg-indigo-500/15 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadNotificationsCount > 0 ? (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-indigo-600 dark:bg-cyan-400 text-white dark:text-[#050816] text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                {unreadNotificationsCount}
              </span>
            ) : null}
          </button>

          {notificationsOpen ? (
            <div
              role="region"
              aria-label="Notifications"
              className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-[#F9FAFF]/98 dark:bg-[#0C1329] border border-indigo-200/90 dark:border-indigo-400/25 rounded-2xl shadow-[0_16px_40px_-16px_rgba(79,70,229,0.28)] overflow-hidden z-40"
            >
              <div className="px-4 py-3 border-b border-indigo-100/80 dark:border-indigo-400/15 flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                  Updates
                </h3>
                {unreadNotificationsCount > 0 ? (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-cyan-300 cursor-pointer"
                  >
                    Mark all read
                  </button>
                ) : null}
              </div>
              <div className="divide-y divide-indigo-50 dark:divide-indigo-400/15 max-h-72 overflow-y-auto">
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
                      className={`w-full px-4 py-3 text-left transition-colors hover:bg-indigo-50/70 dark:hover:bg-indigo-500/10 cursor-pointer ${
                        notif.read ? 'opacity-70' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[#0B132B] dark:text-slate-100">
                          {notif.title}
                        </p>
                        {!notif.read ? (
                          <span className="text-[11px] font-semibold text-indigo-600 dark:text-cyan-300 shrink-0">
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
            aria-label="Open profile menu"
            aria-expanded={profileMenuOpen}
            className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-xl hover:bg-indigo-50/80 dark:hover:bg-indigo-500/15 transition-colors cursor-pointer min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <UserAvatar
              name={displayName}
              avatarUrl={studentProfile.avatarUrl}
              size="sm"
            />
            <span className="hidden sm:block text-left min-w-0 max-w-[140px]">
              <span className="block text-xs font-semibold text-[#0B132B] dark:text-slate-100 truncate">
                {displayName}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-indigo-200/70 truncate">
                {studentProfile.onboardingCompleted
                  ? studentProfile.academicYear || 'Student'
                  : authUser?.email || 'Student Account'}
              </span>
            </span>
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {profileMenuOpen ? (
            <div
              role="menu"
              aria-label="Profile options"
              className="absolute right-0 mt-2 w-64 bg-[#F9FAFF]/98 dark:bg-[#0C1329] border border-indigo-200/90 dark:border-indigo-400/25 rounded-2xl shadow-[0_16px_40px_-16px_rgba(79,70,229,0.28)] overflow-hidden z-40"
            >
              <div className="px-4 py-3.5 border-b border-indigo-100/80 dark:border-indigo-400/15 flex items-center gap-3">
                <UserAvatar
                  name={displayName}
                  avatarUrl={studentProfile.avatarUrl}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B132B] dark:text-white truncate">
                    {displayName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {authUser?.email || studentProfile.college || 'Student Account'}
                  </p>
                </div>
              </div>
              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    openOnboarding();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-indigo-50/80 dark:hover:bg-indigo-500/15 rounded-xl transition-colors cursor-pointer"
                >
                  <UserPen className="w-4 h-4 text-indigo-500 dark:text-cyan-300" />
                  <span>
                    {studentProfile.onboardingCompleted
                      ? 'Edit My Profile & Photo'
                      : 'Complete My Profile'}
                  </span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setActiveModule('saved');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-indigo-50/80 dark:hover:bg-indigo-500/15 rounded-xl transition-colors cursor-pointer"
                >
                  <Bookmark className="w-4 h-4 text-indigo-500 dark:text-cyan-300" />
                  <span>Saved Items</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setActiveModule('settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-indigo-50/80 dark:hover:bg-indigo-500/15 rounded-xl transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-indigo-500 dark:text-cyan-300" />
                  <span>Settings</span>
                </button>
                <div className="my-1 border-t border-indigo-100/80 dark:border-indigo-400/15" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    void logoutAccount();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
