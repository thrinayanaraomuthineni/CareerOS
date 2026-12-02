import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Moon,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import { AmbientCanvas } from '../ui/AmbientCanvas';
import { FloatingCareerCosmos } from '../ui/FloatingCareerCosmos';
import { ActionButton, CareerOSLogo } from '../ui/Primitives';
import { Footer } from '../layout/Footer';

export function AuthScreen() {
  const { loginAccount, signupAccount, hasLegacyData, theme, toggleTheme } =
    useCareerOS();

  const [mode, setMode] = useState<'login' | 'signup'>(
    hasLegacyData ? 'signup' : 'login'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [importLegacy, setImportLegacy] = useState(hasLegacyData);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    if (mode === 'signup' && name.trim().length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await signupAccount({
          name: name.trim(),
          email: trimmedEmail,
          password,
          importLegacyData: importLegacy,
        });
      } else {
        await loginAccount(trimmedEmail, password);
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-br from-[#DFECFF] via-[#EDE9FF] to-[#E1EAFF] text-[#0B132B] dark:bg-none dark:bg-[#050816] dark:text-slate-100">
      <AmbientCanvas />
      <div className="relative z-10 flex-1 flex flex-col">
        {/* Top bar */}
        <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <CareerOSLogo size="md" showTagline />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'light'
                ? 'Switch to Midnight Galaxy dark theme'
                : 'Switch to Aurora Galaxy light theme'
            }
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-white/85 dark:bg-[#0F1835]/85 border border-indigo-200/70 dark:border-indigo-400/20 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-[#16224A] transition-colors cursor-pointer min-h-[40px]"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span>Midnight Galaxy</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-cyan-300" />
                <span>Aurora Light</span>
              </>
            )}
          </button>
        </header>

        {/* Main hero + auth card */}
        <main className="relative flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14 flex items-center">
          <div className="relative w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left cosmos narrative */}
            <div className="lg:col-span-7 relative rounded-3xl p-7 sm:p-10 overflow-hidden bg-gradient-to-br from-[#DBEAFE]/92 via-[#EFE9FF]/92 to-[#E0E7FF]/92 dark:from-[#0C1433] dark:via-[#12183E] dark:to-[#1B1344] border border-indigo-200/90 dark:border-indigo-400/20 shadow-[0_20px_54px_-22px_rgba(79,70,229,0.32)]">
              <FloatingCareerCosmos density="subtle" />

              <div className="relative z-10 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-100/90 dark:bg-indigo-500/20 border border-indigo-200/80 dark:border-indigo-400/30 text-xs font-semibold text-indigo-700 dark:text-cyan-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>CareerOS · Your Future, Engineered.</span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.12] text-[#0B132B] dark:text-white">
                  Your future is a universe of possibilities.
                </h1>

                <p className="text-sm sm:text-base text-slate-600 dark:text-indigo-100/80 leading-relaxed max-w-xl">
                  Discover what excites you, explore the paths ahead, build your skills
                  and turn your ambitions into opportunities.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {[
                    {
                      title: 'Career Constellation',
                      desc: 'Explore 8 career realms across science, medicine, arts, commerce & tech.',
                    },
                    {
                      title: 'Personal Roadmap',
                      desc: 'Check off clear steps, save progress across careers, and track projects.',
                    },
                    {
                      title: 'AI Career & Interview Guide',
                      desc: 'Ask real career questions and practise interviews with instant feedback.',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl p-3.5 bg-white/80 dark:bg-[#080E24]/70 border border-indigo-100 dark:border-indigo-400/15"
                    >
                      <p className="text-xs font-semibold text-[#0B132B] dark:text-white font-display">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300/80 mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Login / Create Account card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white/88 dark:bg-[#0C1329]/92 backdrop-blur-md border border-indigo-200/90 dark:border-indigo-400/25 shadow-[0_20px_50px_-20px_rgba(79,70,229,0.24)] p-6 sm:p-8">
                {/* Mode switcher */}
                <div
                  role="tablist"
                  aria-label="Account access"
                  className="grid grid-cols-2 p-1 rounded-xl bg-indigo-50/90 dark:bg-[#070C1F] border border-indigo-100 dark:border-indigo-500/20 mb-6"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    onClick={() => {
                      setMode('login');
                      setFormError(null);
                    }}
                    className={`py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer min-h-[42px] ${
                      mode === 'login'
                        ? 'bg-white dark:bg-indigo-600 text-[#0B132B] dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#0B132B] dark:hover:text-white'
                    }`}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    onClick={() => {
                      setMode('signup');
                      setFormError(null);
                    }}
                    className={`py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer min-h-[42px] ${
                      mode === 'signup'
                        ? 'bg-white dark:bg-indigo-600 text-[#0B132B] dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#0B132B] dark:hover:text-white'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <div className="mb-5">
                  <h2 className="font-display text-xl font-bold text-[#0B132B] dark:text-white">
                    {mode === 'login' ? 'Welcome back' : 'Start your career universe'}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {mode === 'login'
                      ? 'Sign in to continue your saved roadmap, projects, resume, and career shortlist.'
                      : 'Create a personal student account so all your progress stays private and saved.'}
                  </p>
                </div>

                {formError ? (
                  <div
                    role="alert"
                    className="mb-4 flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs text-rose-800 dark:text-rose-200"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === 'signup' ? (
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                      >
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="auth-name"
                          type="text"
                          autoComplete="name"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g., Ananya Sharma"
                          className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-slate-50 dark:bg-[#080E24] border border-indigo-200/80 dark:border-indigo-400/25 text-sm text-[#0B132B] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                        />
                      </div>
                    </div>
                  ) : null}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-slate-50 dark:bg-[#080E24] border border-indigo-200/80 dark:border-indigo-400/25 text-sm text-[#0B132B] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={
                          mode === 'login' ? 'current-password' : 'new-password'
                        }
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          mode === 'signup'
                            ? 'At least 6 characters'
                            : 'Enter your password'
                        }
                        className="w-full h-11 pl-10 pr-11 rounded-xl bg-slate-50 dark:bg-[#080E24] border border-indigo-200/80 dark:border-indigo-400/25 text-sm text-[#0B132B] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {mode === 'signup' && hasLegacyData ? (
                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-500/30 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={importLegacy}
                        onChange={(e) => setImportLegacy(e.target.checked)}
                        className="mt-0.5 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-xs text-slate-700 dark:text-indigo-100 leading-relaxed">
                        <strong>Keep my existing local progress:</strong> Import the
                        saved profile, roadmap, and career shortlist found on this device
                        into this new account.
                      </span>
                    </label>
                  ) : null}

                  <ActionButton
                    type="submit"
                    disabled={submitting}
                    className="w-full justify-center py-3"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>
                          {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                        </span>
                      </>
                    ) : (
                      <>
                        <span>
                          {mode === 'login' ? 'Log In to CareerOS' : 'Create My Account'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </ActionButton>
                </form>

                <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
                  {mode === 'login' ? (
                    <>
                      New to CareerOS?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signup');
                          setFormError(null);
                        }}
                        className="font-semibold text-indigo-600 dark:text-cyan-300 hover:underline cursor-pointer"
                      >
                        Create a free account
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('login');
                          setFormError(null);
                        }}
                        className="font-semibold text-indigo-600 dark:text-cyan-300 hover:underline cursor-pointer"
                      >
                        Log in here
                      </button>
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </main>

        <Footer showNavigation={false} />
      </div>
    </div>
  );
}
