import React, { useState } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { getPortalsForDomain } from '../../data/learningResources';
import { useCareerOS } from '../../context/CareerOSContext';
import { buildBuiltInCareerGuideReply } from '../../domain/journeyEngine';
import type { JobApplication } from '../../types/domain';
import { ActionButton, Panel } from '../ui/Primitives';

type LaunchpadTab = 'opportunities' | 'resume' | 'assistant';

interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sourceLabel?: 'Career Assistant (AI)' | 'Built-in Career Guide';
}

export function LaunchpadView() {
  const {
    workspace,
    primaryCareer,
    addApplication,
    updateApplicationStage,
    deleteApplication,
    updateProfessionalProfile,
  } = useCareerOS();

  const [activeTab, setActiveTab] = useState<LaunchpadTab>('opportunities');

  // Opportunities tracker form state
  const [company, setCompany] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [oppType, setOppType] = useState<
    'Internship' | 'Job' | 'Competition' | 'Scholarship'
  >('Internship');
  const [oppUrl, setOppUrl] = useState('');
  const [oppError, setOppError] = useState<string | null>(null);

  // Resume & Profile form state
  const { studentProfile, professionalProfile, projects, jobApplications } =
    workspace;
  const [headline, setHeadline] = useState(
    professionalProfile.headline === 'Student profile awaiting onboarding'
      ? ''
      : professionalProfile.headline
  );
  const [summary, setSummary] = useState(professionalProfile.summary ?? '');
  const [githubUrl, setGithubUrl] = useState(
    professionalProfile.githubUrl ?? ''
  );
  const [linkedinUrl, setLinkedinUrl] = useState(
    professionalProfile.linkedinUrl ?? ''
  );
  const [portfolioUrl, setPortfolioUrl] = useState(
    professionalProfile.portfolioUrl ?? ''
  );
  const [copiedResume, setCopiedResume] = useState(false);

  // Embedded Assistant state
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'lp_welcome',
      role: 'assistant',
      text: 'Ask me about internships, student competitions, building your resume, or what to do next in your career plan.',
      sourceLabel: 'Built-in Career Guide',
    },
  ]);
  const [chatDraft, setChatDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);

  const portals = getPortalsForDomain(primaryCareer?.domain);
  const completedProjects = projects.filter((p) => p.status === 'published');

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

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfessionalProfile({
      headline,
      summary,
      githubUrl,
      linkedinUrl,
      portfolioUrl,
    });
  };

  const buildPlainResumeText = () => {
    const lines: string[] = [];
    lines.push(studentProfile.name || 'Student Name');
    if (headline.trim()) lines.push(headline.trim());
    if (studentProfile.college || studentProfile.degree) {
      lines.push(
        `Education: ${[studentProfile.degree, studentProfile.college, studentProfile.academicYear].filter(Boolean).join(' · ')}`
      );
    }
    if (summary.trim()) {
      lines.push('', 'About Me:', summary.trim());
    }
    if (studentProfile.currentSkills.length > 0) {
      lines.push('', `Skills: ${studentProfile.currentSkills.join(', ')}`);
    }
    if (completedProjects.length > 0) {
      lines.push('', 'Projects:');
      completedProjects.forEach((p) => {
        lines.push(`- ${p.title}: ${p.summary}`);
      });
    }
    const links = [githubUrl, linkedinUrl, portfolioUrl].filter(Boolean);
    if (links.length > 0) {
      lines.push('', `Links: ${links.join(' | ')}`);
    }
    return lines.join('\n');
  };

  const handleCopyResume = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainResumeText());
      setCopiedResume(true);
      setTimeout(() => setCopiedResume(false), 2000);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const sendAssistantQuestion = async (raw: string) => {
    const question = raw.trim();
    if (!question || isSending) return;
    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, role: 'user', text: question },
    ]);
    setChatDraft('');
    setIsSending(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ question }),
      });
      const payload = (await res.json()) as {
        available?: boolean;
        reply?: string;
        message?: string;
      };
      if (payload.available && payload.reply) {
        setAiNotice(null);
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            text: payload.reply!,
            sourceLabel: 'Career Assistant (AI)',
          },
        ]);
      } else {
        setAiNotice(
          payload.message ||
            'Live AI chat is not connected right now — answering using the Built-in Career Guide.'
        );
        setMessages((prev) => [
          ...prev,
          {
            id: `g_${Date.now()}`,
            role: 'assistant',
            text: buildBuiltInCareerGuideReply(
              question,
              workspace,
              primaryCareer
            ),
            sourceLabel: 'Built-in Career Guide',
          },
        ]);
      }
    } catch {
      setAiNotice(
        'Live AI chat is offline — answering using the Built-in Career Guide.'
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `g_${Date.now()}`,
          role: 'assistant',
          text: buildBuiltInCareerGuideReply(
            question,
            workspace,
            primaryCareer
          ),
          sourceLabel: 'Built-in Career Guide',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
          Career Launchpad
        </h1>
        <p className="mt-1 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300">
          When you are ready for the next step: explore real opportunities, prepare your resume and profile, or ask the Career Assistant.
        </p>
      </div>

      {/* Simple 3-Tab Switcher */}
      <div
        role="tablist"
        aria-label="Career Launchpad sections"
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80"
      >
        {(
          [
            {
              id: 'opportunities',
              label: 'Internships & Jobs',
              icon: Briefcase,
            },
            {
              id: 'resume',
              label: 'Resume & Profile',
              icon: FileText,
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
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                active
                  ? 'bg-white text-[#0B132B] shadow-sm dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-[#0B132B] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Opportunities (Real Search Portals + Student's Own Tracker) */}
      {activeTab === 'opportunities' ? (
        <div className="space-y-6">
          <Panel className="p-6">
            <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
              Trusted Places to Find Student Opportunities
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Browse real public platforms for internships, entry-level jobs, hackathons, and student programs.
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {portals.map((portal) => (
                <a
                  key={portal.id}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                      {portal.category}
                    </p>
                    <h3 className="mt-0.5 text-sm font-semibold text-[#0B132B] dark:text-white">
                      {portal.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {portal.description}
                    </p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                </a>
              ))}
            </div>
          </Panel>

          <Panel className="p-6">
            <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
              My Tracked Applications ({jobApplications.length})
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Keep track of internships, jobs, competitions, or scholarships you want to apply to.
            </p>

            <form
              onSubmit={handleAddApplication}
              className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-3"
            >
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Company or organization"
                aria-label="Company or organization"
                className="sm:col-span-4 h-10 px-3 text-sm rounded-lg bg-slate-50 border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
              />
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Role or program title"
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
                <option value="Job">Job</option>
                <option value="Competition">Competition</option>
                <option value="Scholarship">Scholarship</option>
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
                No tracked opportunities yet. Add one above when you find a program or internship you like.
              </p>
            )}
          </Panel>
        </div>
      ) : null}

      {/* TAB 2: Resume & Professional Profile */}
      {activeTab === 'resume' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Panel className="p-6 lg:col-span-6">
            <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
              Your Professional Profile
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Add a short headline, bio, and links to build your student profile.
            </p>

            <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="lp-headline"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1"
                >
                  Headline
                </label>
                <input
                  id="lp-headline"
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g., High School Student · Exploring UX Design"
                  className="w-full h-10 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="lp-summary"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1"
                >
                  Short About Me (2–3 sentences)
                </label>
                <textarea
                  id="lp-summary"
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Write a simple intro about what you enjoy learning and building."
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="lp-github"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1"
                >
                  GitHub Link (optional)
                </label>
                <input
                  id="lp-github"
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/your-username"
                  className="w-full h-10 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="lp-linkedin"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1"
                >
                  LinkedIn Link (optional)
                </label>
                <input
                  id="lp-linkedin"
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/your-name"
                  className="w-full h-10 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="lp-portfolio"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1"
                >
                  Portfolio Website (optional)
                </label>
                <input
                  id="lp-portfolio"
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://your-portfolio.com"
                  className="w-full h-10 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <ActionButton type="submit" variant="primary" size="sm">
                Save Profile Details
              </ActionButton>
            </form>
          </Panel>

          {/* Live Student Resume Summary Preview */}
          <Panel className="p-6 lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
                Resume Summary Preview
              </h2>
              <ActionButton
                variant="secondary"
                size="sm"
                onClick={() => void handleCopyResume()}
              >
                {copiedResume ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Text</span>
                  </>
                )}
              </ActionButton>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-4 text-sm">
              <div>
                <h3 className="text-lg font-bold text-[#0B132B] dark:text-white font-display">
                  {studentProfile.name || 'Your Name'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {headline.trim() ||
                    (primaryCareer
                      ? `Aspiring ${primaryCareer.title}`
                      : 'Add your headline on the left')}
                </p>
                {studentProfile.college || studentProfile.degree ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {[
                      studentProfile.degree,
                      studentProfile.college,
                      studentProfile.location,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                ) : null}
              </div>

              {summary.trim() ? (
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    About Me
                  </p>
                  <p className="mt-1 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {summary}
                  </p>
                </div>
              ) : null}

              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Skills
                </p>
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                  {studentProfile.currentSkills.length > 0
                    ? studentProfile.currentSkills.join(' · ')
                    : 'Skills you add in Profile or Learn will appear here.'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Completed Projects
                </p>
                {completedProjects.length > 0 ? (
                  <ul className="mt-1.5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {completedProjects.map((p) => (
                      <li key={p.id}>
                        <strong className="font-semibold">{p.title}:</strong>{' '}
                        {p.summary}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Completed projects from Build will appear here automatically.
                  </p>
                )}
              </div>
            </div>
          </Panel>
        </div>
      ) : null}

      {/* TAB 3: Career Assistant */}
      {activeTab === 'assistant' ? (
        <Panel className="p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
              Career Assistant
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              Ask questions in simple words about careers, skills, projects, or resumes.
            </p>
          </div>

          {aiNotice ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60 px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800">
              {aiNotice}
            </p>
          ) : null}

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
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
                {msg.sourceLabel ? (
                  <span className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                    {msg.sourceLabel}
                  </span>
                ) : null}
              </div>
            ))}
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
