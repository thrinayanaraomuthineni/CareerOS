import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  ChevronRight,
  ExternalLink,
  FileText,
  GraduationCap,
  Loader2,
  Mic,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BROAD_CAREER_CATEGORIES } from '../../data/careerCatalog';
import {
  filterOpportunityPortals,
  OPPORTUNITY_CATEGORIES,
  type OpportunityCategoryId,
} from '../../data/learningResources';
import { useCareerOS } from '../../context/CareerOSContext';
import { useCareerAssistant } from '../../hooks/useCareerAssistant';
import type {
  BroadCareerCategoryId,
  EducationStage,
  JobApplication,
} from '../../types/domain';
import { AssistantMessageText } from '../assistant/AssistantMessageText';
import { ActionButton, Panel } from '../ui/Primitives';
import { InterviewPracticeStudio } from './InterviewPracticeStudio';
import { ResumeBuilder } from './ResumeBuilder';

type LaunchpadTab = 'opportunities' | 'resume' | 'interview' | 'assistant';

const OPP_CATEGORY_ICONS: Record<
  OpportunityCategoryId,
  React.ComponentType<{ className?: string }>
> = {
  Internships: Briefcase,
  Scholarships: GraduationCap,
  Competitions: Trophy,
  'Student Programs': Users,
  'Entry-Level Jobs': Award,
};

export function LaunchpadView() {
  const {
    workspace,
    addApplication,
    updateApplicationStage,
    deleteApplication,
  } = useCareerOS();

  const [activeTab, setActiveTab] = useState<LaunchpadTab>('opportunities');

  // Category-based Opportunity explorer state
  const [selectedOppCategory, setSelectedOppCategory] =
    useState<OpportunityCategoryId | null>(null);
  const [careerAreaFilter, setCareerAreaFilter] = useState<
    BroadCareerCategoryId | 'all'
  >('all');
  const [eduFilter, setEduFilter] = useState<EducationStage | 'all'>('all');
  const [workModeFilter, setWorkModeFilter] = useState<
    'All' | 'Remote' | 'In-Person'
  >('All');

  // Opportunities personal tracker form state
  const [company, setCompany] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [oppType, setOppType] = useState<
    'Internship' | 'Job' | 'Competition' | 'Scholarship'
  >('Internship');
  const [oppUrl, setOppUrl] = useState('');
  const [oppError, setOppError] = useState<string | null>(null);

  // Embedded Assistant powered by shared multi-turn Gemini hook
  const {
    messages,
    draft: chatDraft,
    setDraft: setChatDraft,
    isSending,
    errorState: aiErrorState,
    sendQuestion: sendAssistantQuestion,
    retryLastQuestion,
    cancelRequest,
    useBuiltInGuide: handleAskBuiltInGuide,
  } = useCareerAssistant(
    'Ask anything about careers across any stream, subjects, qualifications, scholarships, competitions, internships, or building your resume.'
  );
  const assistantEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeTab === 'assistant') {
      assistantEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, aiErrorState, isSending, activeTab]);

  const { jobApplications } = workspace;

  const filteredPortals = useMemo(() => {
    if (!selectedOppCategory) return [];
    return filterOpportunityPortals({
      category: selectedOppCategory,
      broadCategory: careerAreaFilter,
      educationStage: eduFilter,
      workMode: workModeFilter,
    });
  }, [selectedOppCategory, careerAreaFilter, eduFilter, workModeFilter]);

  const handleAddApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !roleTitle.trim()) {
      setOppError('Enter both the organization name and role or program name.');
      return;
    }
    setOppError(null);
    addApplication({
      company: company.trim(),
      roleTitle: roleTitle.trim(),
      type: oppType,
      stage: 'saved',
      url: oppUrl.trim() || undefined,
    });
    setCompany('');
    setRoleTitle('');
    setOppUrl('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-5xl mx-auto space-y-6"
    >
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
          Career Launchpad
        </h1>
        <p className="mt-1 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300/85">
          Explore verified student opportunity portals, craft & export an ATS PDF resume, practise real interviews, or ask the Career Assistant.
        </p>
      </div>

      {/* 4-Tab Switcher */}
      <div
        role="tablist"
        aria-label="Career Launchpad sections"
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-indigo-50/90 dark:bg-[#0D1533] border border-indigo-100 dark:border-indigo-400/20"
      >
        {(
          [
            {
              id: 'opportunities',
              label: 'Opportunities',
              icon: Briefcase,
            },
            {
              id: 'resume',
              label: 'Resume Builder',
              icon: FileText,
            },
            {
              id: 'interview',
              label: 'Interview Practice',
              icon: Mic,
            },
            {
              id: 'assistant',
              label: 'Career Assistant',
              icon: Sparkles,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all cursor-pointer min-h-[40px] ${
                active
                  ? 'bg-white text-[#0B132B] shadow-sm dark:bg-indigo-600 dark:text-white'
                  : 'text-slate-600 hover:text-[#0B132B] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Category-Based Opportunities */}
      {activeTab === 'opportunities' ? (
        <div className="space-y-6">
          <Panel className="p-6 space-y-5">
            {!selectedOppCategory ? (
              <>
                <div>
                  <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
                    Step 1 — Choose an Opportunity Category
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    All links open verified public platforms — CareerOS never invents fake job openings or deadlines.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {OPPORTUNITY_CATEGORIES.map((cat) => {
                    const Icon = OPP_CATEGORY_ICONS[cat.id];
                    const count = filterOpportunityPortals({
                      category: cat.id,
                    }).length;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setSelectedOppCategory(cat.id);
                          setCareerAreaFilter('all');
                          setEduFilter('all');
                          setWorkModeFilter('All');
                        }}
                        className="group text-left p-5 rounded-xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 bg-white dark:bg-[#0D1322] transition-all cursor-pointer flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                              <Icon className="w-4 h-4" />
                            </span>
                            <span className="text-xs font-mono tabular-nums text-slate-400">
                              {count} platforms
                            </span>
                          </div>
                          <div>
                            <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 font-display">
                              {cat.label}
                            </h3>
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                              {cat.tagline}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                          <span>Browse platforms</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedOppCategory(null)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B132B] dark:text-slate-400 dark:hover:text-white cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>All Opportunity Categories</span>
                  </button>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Public Opportunity Platforms
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#0B132B] dark:text-white font-display">
                    {selectedOppCategory}
                  </h2>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    Filter by career area, education stage, or remote preference.
                  </p>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={careerAreaFilter}
                    onChange={(e) =>
                      setCareerAreaFilter(
                        e.target.value as BroadCareerCategoryId | 'all'
                      )
                    }
                    aria-label="Filter opportunities by career area"
                    className="h-9 px-3 text-xs rounded-lg bg-slate-50 border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                  >
                    <option value="all">All Career Areas</option>
                    {BROAD_CAREER_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={eduFilter}
                    onChange={(e) =>
                      setEduFilter(e.target.value as EducationStage | 'all')
                    }
                    aria-label="Filter opportunities by education level"
                    className="h-9 px-3 text-xs rounded-lg bg-slate-50 border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                  >
                    <option value="all">All Education Levels</option>
                    <option value="class10">Class 9–10</option>
                    <option value="intermediate">Class 11–12</option>
                    <option value="college">College Student</option>
                    <option value="graduate">Graduate / Masters</option>
                  </select>

                  <select
                    value={workModeFilter}
                    onChange={(e) =>
                      setWorkModeFilter(
                        e.target.value as 'All' | 'Remote' | 'In-Person'
                      )
                    }
                    aria-label="Filter opportunities by remote or in-person"
                    className="h-9 px-3 text-xs rounded-lg bg-slate-50 border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                  >
                    <option value="All">Remote & In-Person</option>
                    <option value="Remote">Remote Friendly</option>
                    <option value="In-Person">In-Person / Local</option>
                  </select>
                </div>

                {filteredPortals.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    No platforms matched those exact filters. Try selecting "All Career Areas" or "All Education Levels".
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {filteredPortals.map((portal) => (
                      <a
                        key={portal.id}
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-[11px] font-medium text-blue-700 dark:text-blue-400">
                                {portal.listingType} · {portal.workMode}
                              </p>
                              <h3 className="mt-0.5 text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                                {portal.name}
                              </h3>
                            </div>
                            <ExternalLink className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          </div>
                          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {portal.whatItOffers}
                          </p>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <strong className="font-medium">Who can apply:</strong>{' '}
                          {portal.whoCanApply}
                        </p>
                      </a>
                    ))}
                  </div>
                )}
              </>
            )}
          </Panel>

          {/* Personal Tracked Applications */}
          <Panel className="p-6">
            <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
              My Tracked Applications ({jobApplications.length})
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Save real internships, scholarships, competitions, or jobs you find on public portals and track your progress.
            </p>

            <form
              onSubmit={handleAddApplication}
              className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-3"
            >
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Organization or program"
                aria-label="Company or organization"
                className="sm:col-span-4 h-10 px-3 text-sm rounded-lg bg-slate-50 border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
              />
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Role, scholarship, or contest title"
                aria-label="Role or program title"
                className="sm:col-span-4 h-10 px-3 text-sm rounded-lg bg-slate-50 border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
              />
              <select
                value={oppType}
                onChange={(e) =>
                  setOppType(
                    e.target.value as
                      | 'Internship'
                      | 'Job'
                      | 'Competition'
                      | 'Scholarship'
                  )
                }
                aria-label="Opportunity type"
                className="sm:col-span-2 h-10 px-2.5 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
              >
                <option value="Internship">Internship</option>
                <option value="Scholarship">Scholarship</option>
                <option value="Competition">Competition</option>
                <option value="Job">Job</option>
              </select>
              <ActionButton
                type="submit"
                variant="primary"
                size="sm"
                className="sm:col-span-2 justify-center"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </ActionButton>
            </form>
            {oppError ? (
              <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                {oppError}
              </p>
            ) : null}

            {jobApplications.length > 0 ? (
              <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
                {jobApplications.map((app) => (
                  <div
                    key={app.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B132B] dark:text-white">
                        {app.roleTitle}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {app.company} · {app.type ?? 'Internship'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={app.stage}
                        onChange={(e) =>
                          updateApplicationStage(
                            app.id,
                            e.target.value as JobApplication['stage']
                          )
                        }
                        aria-label={`Stage for ${app.roleTitle}`}
                        className="h-9 px-2.5 text-xs rounded-lg bg-slate-50 border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                      >
                        <option value="saved">Saved</option>
                        <option value="applied">Applied</option>
                        <option value="interview">Interview</option>
                        <option value="offer">Offer</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteApplication(app.id)}
                        aria-label={`Delete ${app.roleTitle}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                No tracked opportunities yet. Add one above whenever you find a real opportunity you want to apply to.
              </p>
            )}
          </Panel>
        </div>
      ) : null}

      {/* TAB 2: Integrated 3-Step Automatic Resume Builder */}
      {activeTab === 'resume' ? <ResumeBuilder /> : null}

      {/* TAB 3: Real Gemini Interview Practice Studio */}
      {activeTab === 'interview' ? <InterviewPracticeStudio /> : null}

      {/* TAB 4: Context-Aware Career Assistant */}
      {activeTab === 'assistant' ? (
        <Panel className="p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
              Career Assistant
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              Ask questions about any stream, subjects, skills, projects, or your resume.
            </p>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-[#0B132B] dark:bg-slate-800/80 dark:text-slate-100'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <AssistantMessageText text={msg.text} />
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  )}
                </div>
                {msg.sourceLabel ? (
                  <span className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                    {msg.sourceLabel}
                  </span>
                ) : null}
              </div>
            ))}

            {aiErrorState ? (
              <div
                role="alert"
                className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-2.5 text-xs text-amber-950 dark:text-amber-200"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <p className="leading-relaxed">{aiErrorState.message}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {aiErrorState.canRetry ? (
                    <ActionButton
                      variant="primary"
                      size="sm"
                      disabled={isSending}
                      onClick={() => void retryLastQuestion()}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Try Again</span>
                    </ActionButton>
                  ) : null}
                  {aiErrorState.offerBuiltInGuide ? (
                    <ActionButton
                      variant="secondary"
                      size="sm"
                      onClick={handleAskBuiltInGuide}
                    >
                      <span>Get Built-in Career Guide Tip</span>
                    </ActionButton>
                  ) : null}
                </div>
              </div>
            ) : null}

            {isSending ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300"
              >
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                  <span>Thinking...</span>
                </span>
                <button
                  type="button"
                  onClick={cancelRequest}
                  className="text-xs font-medium text-slate-500 hover:text-[#0B132B] dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : null}
            <div ref={assistantEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendAssistantQuestion(chatDraft);
            }}
            className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"
          >
            <label htmlFor="lp-assistant-input" className="sr-only">
              Ask Career Assistant
            </label>
            <input
              id="lp-assistant-input"
              type="text"
              value={chatDraft}
              onChange={(e) => setChatDraft(e.target.value)}
              placeholder="Ask anything about your career path..."
              className="flex-1 h-10 px-3.5 text-sm rounded-lg bg-slate-50 border border-slate-200 text-[#0B132B] focus:outline-none focus:bg-white focus:border-blue-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
            />
            <ActionButton
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSending || !chatDraft.trim()}
            >
              <Send className="w-4 h-4" />
              <span>Ask</span>
            </ActionButton>
          </form>
        </Panel>
      ) : null}
    </motion.div>
  );
}
