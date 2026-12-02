import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  FileText,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import {
  buildResumePlainText,
  createEmptyResumeData,
  getCareerResumeSuggestions,
  importProfileIntoResume,
  reorderResumeSection,
  RESUME_SECTION_LABELS,
  validateResumeForExport,
} from '../../domain/resumeEngine';
import type {
  ResumeData,
  ResumeSectionId,
  ResumeTemplateId,
} from '../../types/domain';
import { downloadResumePdf } from '../../utils/resumePdf';
import { ActionButton, Panel } from '../ui/Primitives';

type BuilderStep = 1 | 2 | 3;

const TEMPLATES: Array<{
  id: ResumeTemplateId;
  name: string;
  tagline: string;
}> = [
  {
    id: 'classic',
    name: 'Classic',
    tagline: 'Centered header, traditional serif typography — great for academics & scholarships',
  },
  {
    id: 'modern',
    name: 'Modern',
    tagline: 'Clean left alignment with crisp blue accent bar — great for internships & tech/design',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    tagline: 'Compact, distraction-free monochrome layout — ultra-clean ATS parsing',
  },
];

export function ResumeBuilder() {
  const { workspace, primaryCareer, saveResumeData, importProfileToResume } =
    useCareerOS();

  const [step, setStep] = useState<BuilderStep>(1);
  const [draft, setDraft] = useState<ResumeData>(() => {
    if (workspace.resumeData) {
      return workspace.resumeData;
    }
    if (workspace.studentProfile.onboardingCompleted) {
      return importProfileIntoResume(workspace, createEmptyResumeData());
    }
    return createEmptyResumeData();
  });

  // Keep draft synced when workspace hydrates asynchronously from backend on first load
  useEffect(() => {
    if (workspace.resumeData && !draft.fullName && !draft.skills.length) {
      setDraft(workspace.resumeData);
    }
  }, [workspace.resumeData, draft.fullName, draft.skills.length]);

  const [skillInput, setSkillInput] = useState('');
  const [achievementInput, setAchievementInput] = useState('');
  const [certInput, setCertInput] = useState('');
  const [extraInput, setExtraInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloadedFile, setDownloadedFile] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const suggestions = useMemo(
    () => getCareerResumeSuggestions(primaryCareer),
    [primaryCareer]
  );

  const validation = useMemo(() => validateResumeForExport(draft), [draft]);

  const updateDraft = (patch: Partial<ResumeData>) => {
    setDraft((prev) => ({
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    }));
    setExportError(null);
  };

  const handleImportProfile = () => {
    const merged = importProfileToResume(draft);
    setDraft(merged);
  };

  const handleSave = () => {
    saveResumeData(draft, true);
  };

  const handleDownloadPdf = () => {
    const check = validateResumeForExport(draft);
    if (!check.isValid) {
      setExportError(check.errors[0] ?? 'Please fill in your name and at least one section.');
      return;
    }
    setExportError(null);
    saveResumeData(draft, false);
    const filename = downloadResumePdf(draft);
    setDownloadedFile(filename);
    setTimeout(() => setDownloadedFile(null), 4000);
  };

  const handleCopyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(buildResumePlainText(draft));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  // List helpers
  const addSkill = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (draft.skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkillInput('');
      return;
    }
    updateDraft({ skills: [...draft.skills, clean] });
    setSkillInput('');
  };

  const addSimpleItem = (
    field: 'achievements' | 'certifications' | 'extracurriculars',
    value: string,
    clear: () => void
  ) => {
    const clean = value.trim();
    if (!clean) return;
    updateDraft({ [field]: [...draft[field], clean] } as Partial<ResumeData>);
    clear();
  };

  const removeSimpleItem = (
    field: 'achievements' | 'certifications' | 'extracurriculars' | 'skills',
    index: number
  ) => {
    updateDraft({
      [field]: draft[field].filter((_, i) => i !== index),
    } as Partial<ResumeData>);
  };

  const addEducationRow = () => {
    updateDraft({
      education: [
        ...draft.education,
        {
          id: `edu_${Date.now()}`,
          institution: '',
          qualification: '',
          year: '',
          details: '',
        },
      ],
    });
  };

  const addProjectRow = () => {
    updateDraft({
      projects: [
        ...draft.projects,
        {
          id: `rproj_${Date.now()}`,
          title: '',
          category: 'Academic',
          description: '',
          skills: '',
          link: '',
        },
      ],
    });
  };

  const addExperienceRow = () => {
    updateDraft({
      experience: [
        ...draft.experience,
        {
          id: `rexp_${Date.now()}`,
          role: '',
          organization: '',
          duration: '',
          description: '',
        },
      ],
    });
  };

  const moveSection = (sectionId: ResumeSectionId, direction: 'up' | 'down') => {
    updateDraft({
      sectionOrder: reorderResumeSection(draft.sectionOrder, sectionId, direction),
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Action & 3-Step Indicator Bar */}
      <Panel className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
              Automatic Student Resume Builder
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Pull your saved CareerOS profile, choose a clean ATS-friendly template, and download a formatted PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={handleImportProfile}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Import from My Profile</span>
            </ActionButton>
            <ActionButton variant="primary" size="sm" onClick={handleSave}>
              <Save className="w-3.5 h-3.5" />
              <span>Save Resume</span>
            </ActionButton>
          </div>
        </div>

        {/* 3 Clear Steps */}
        <div
          className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5"
          role="tablist"
          aria-label="Resume Builder steps"
        >
          {(
            [
              { num: 1 as const, label: '1. Add or review details' },
              { num: 2 as const, label: '2. Choose template & preview' },
              { num: 3 as const, label: '3. Save & download PDF' },
            ] as const
          ).map((item) => {
            const active = step === item.num;
            return (
              <button
                key={item.num}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStep(item.num)}
                className={`px-3.5 py-2.5 rounded-lg border text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </Panel>

      {/* STEP 1: Add or Review Details */}
      {step === 1 ? (
        <div className="space-y-5">
          {/* Beginner reassurance & career-specific guidance */}
          <div className="px-4 py-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/60 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p>{suggestions.sectionTip}</p>
          </div>

          {/* Personal Details */}
          <Panel className="p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
              Contact & Headline
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="res-fullname"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                >
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="res-fullname"
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => updateDraft({ fullName: e.target.value })}
                  placeholder="Your full name"
                  className="w-full h-10 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] focus:outline-none focus:border-blue-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="res-headline"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                >
                  Headline / Target Role
                </label>
                <input
                  id="res-headline"
                  type="text"
                  value={draft.headline}
                  onChange={(e) => updateDraft({ headline: e.target.value })}
                  placeholder={suggestions.headlineIdeas[0]}
                  className="w-full h-10 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] focus:outline-none focus:border-blue-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="res-email"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                >
                  Email (optional)
                </label>
                <input
                  id="res-email"
                  type="email"
                  value={draft.email}
                  onChange={(e) => updateDraft({ email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full h-10 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] focus:outline-none focus:border-blue-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="res-phone"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                >
                  Phone (optional)
                </label>
                <input
                  id="res-phone"
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => updateDraft({ phone: e.target.value })}
                  placeholder="+1 / +91 ..."
                  className="w-full h-10 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] focus:outline-none focus:border-blue-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="res-location"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                >
                  City / Location
                </label>
                <input
                  id="res-location"
                  type="text"
                  value={draft.location}
                  onChange={(e) => updateDraft({ location: e.target.value })}
                  placeholder="e.g., Bengaluru, India or Austin, TX"
                  className="w-full h-10 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] focus:outline-none focus:border-blue-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="res-website"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                >
                  Portfolio, LinkedIn, or GitHub Link (optional)
                </label>
                <input
                  id="res-website"
                  type="url"
                  value={draft.website}
                  onChange={(e) => updateDraft({ website: e.target.value })}
                  placeholder="https://..."
                  className="w-full h-10 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] focus:outline-none focus:border-blue-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="res-summary"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                About / Career Objective (2–3 honest sentences)
              </label>
              <textarea
                id="res-summary"
                rows={3}
                value={draft.summary}
                onChange={(e) => updateDraft({ summary: e.target.value })}
                placeholder={suggestions.summaryPrompt}
                className="w-full px-3 py-2 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] focus:outline-none focus:border-blue-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
              />
            </div>
          </Panel>

          {/* Education */}
          <Panel className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                Education
              </h3>
              <ActionButton variant="secondary" size="sm" onClick={addEducationRow}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add Education</span>
              </ActionButton>
            </div>

            {draft.education.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                No education added yet. Click "Import from My Profile" above or "Add Education" to include your school or college.
              </p>
            ) : (
              <div className="space-y-4">
                {draft.education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Entry {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft({
                            education: draft.education.filter((e) => e.id !== edu.id),
                          })
                        }
                        aria-label="Remove education entry"
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={edu.qualification}
                        onChange={(e) =>
                          updateDraft({
                            education: draft.education.map((item) =>
                              item.id === edu.id
                                ? { ...item, qualification: e.target.value }
                                : item
                            ),
                          })
                        }
                        placeholder="Class / Degree (e.g., Class 12 PCB, B.Com)"
                        className="h-9 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                      />
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) =>
                          updateDraft({
                            education: draft.education.map((item) =>
                              item.id === edu.id
                                ? { ...item, institution: e.target.value }
                                : item
                            ),
                          })
                        }
                        placeholder="School or College name"
                        className="h-9 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                      />
                      <input
                        type="text"
                        value={edu.year}
                        onChange={(e) =>
                          updateDraft({
                            education: draft.education.map((item) =>
                              item.id === edu.id ? { ...item, year: e.target.value } : item
                            ),
                          })
                        }
                        placeholder="Year (e.g., 2024 – Present)"
                        className="h-9 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                      />
                    </div>
                    <input
                      type="text"
                      value={edu.details ?? ''}
                      onChange={(e) =>
                        updateDraft({
                          education: draft.education.map((item) =>
                            item.id === edu.id ? { ...item, details: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="Optional highlights (relevant subjects, GPA, honors)"
                      className="w-full h-9 px-3 text-xs rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    />
                  </div>
                ))}
              </div>
            )}
          </Panel>

          {/* Skills with Career-Specific Editable Suggestions */}
          <Panel className="p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
              Skills
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill(skillInput);
                  }
                }}
                placeholder="Add a real skill you have practiced..."
                aria-label="Add resume skill"
                className="flex-1 h-10 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
              />
              <ActionButton
                variant="secondary"
                size="sm"
                onClick={() => addSkill(skillInput)}
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </ActionButton>
            </div>

            {draft.skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {draft.skills.map((skill, idx) => (
                  <button
                    key={`${skill}_${idx}`}
                    type="button"
                    onClick={() => removeSimpleItem('skills', idx)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-50 text-blue-800 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-200 cursor-pointer"
                  >
                    <span>{skill}</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            ) : null}

            <div className="pt-1">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                {primaryCareer
                  ? `Suggested skills relevant to ${primaryCareer.title} (add only those you have practiced):`
                  : 'Common beginner skills you can add if they apply to you:'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.suggestedSkills
                  .filter(
                    (s) =>
                      !draft.skills.some(
                        (existing) => existing.toLowerCase() === s.toLowerCase()
                      )
                  )
                  .map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => addSkill(s)}
                      className="px-2.5 py-1 text-xs rounded-md border border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      + {s}
                    </button>
                  ))}
              </div>
            </div>
          </Panel>

          {/* Academic & Personal Projects */}
          <Panel className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                  Academic & Personal Projects
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  School projects, experiments, research papers, designs, case studies, or apps all count.
                </p>
              </div>
              <ActionButton variant="secondary" size="sm" onClick={addProjectRow}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </ActionButton>
            </div>

            {draft.projects.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                No projects listed yet. Add a school or personal project above, or finish one in Build and click "Import from My Profile".
              </p>
            ) : (
              <div className="space-y-4">
                {draft.projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={proj.category}
                        onChange={(e) =>
                          updateDraft({
                            projects: draft.projects.map((p) =>
                              p.id === proj.id
                                ? {
                                    ...p,
                                    category: e.target.value as 'Academic' | 'Personal',
                                  }
                                : p
                            ),
                          })
                        }
                        className="h-8 px-2.5 text-xs rounded-md bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                      >
                        <option value="Academic">Academic Project</option>
                        <option value="Personal">Personal Project</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft({
                            projects: draft.projects.filter((p) => p.id !== proj.id),
                          })
                        }
                        aria-label="Remove project"
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={proj.title}
                      onChange={(e) =>
                        updateDraft({
                          projects: draft.projects.map((p) =>
                            p.id === proj.id ? { ...p, title: e.target.value } : p
                          ),
                        })
                      }
                      placeholder="Project title"
                      className="w-full h-9 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    />
                    <textarea
                      rows={2}
                      value={proj.description}
                      onChange={(e) =>
                        updateDraft({
                          projects: draft.projects.map((p) =>
                            p.id === proj.id ? { ...p, description: e.target.value } : p
                          ),
                        })
                      }
                      placeholder="What did you build, research, or create, and what was the outcome?"
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={proj.skills ?? ''}
                        onChange={(e) =>
                          updateDraft({
                            projects: draft.projects.map((p) =>
                              p.id === proj.id ? { ...p, skills: e.target.value } : p
                            ),
                          })
                        }
                        placeholder="Skills used (optional)"
                        className="h-9 px-3 text-xs rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                      />
                      <input
                        type="url"
                        value={proj.link ?? ''}
                        onChange={(e) =>
                          updateDraft({
                            projects: draft.projects.map((p) =>
                              p.id === proj.id ? { ...p, link: e.target.value } : p
                            ),
                          })
                        }
                        placeholder="Project link (optional)"
                        className="h-9 px-3 text-xs rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          {/* Optional Sections for Beginners & Graduates */}
          <Panel className="p-6 space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                Optional Sections (Leave blank if not applicable)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Blank sections are automatically hidden from your preview and downloaded PDF.
              </p>
            </div>

            {/* Achievements */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Achievements & Awards
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={achievementInput}
                  onChange={(e) => setAchievementInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSimpleItem('achievements', achievementInput, () =>
                        setAchievementInput('')
                      );
                    }
                  }}
                  placeholder="e.g., 1st place in District Science Exhibition"
                  className="flex-1 h-9 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    addSimpleItem('achievements', achievementInput, () =>
                      setAchievementInput('')
                    )
                  }
                >
                  Add
                </ActionButton>
              </div>
              {draft.achievements.map((item, i) => (
                <div
                  key={`${item}_${i}`}
                  className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 px-3 py-2 rounded-lg"
                >
                  <span>• {item}</span>
                  <button
                    type="button"
                    onClick={() => removeSimpleItem('achievements', i)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Certifications */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Certifications & Courses
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={certInput}
                  onChange={(e) => setCertInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSimpleItem('certifications', certInput, () =>
                        setCertInput('')
                      );
                    }
                  }}
                  placeholder="e.g., Completed Khan Academy Biology Fundamentals"
                  className="flex-1 h-9 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    addSimpleItem('certifications', certInput, () =>
                      setCertInput('')
                    )
                  }
                >
                  Add
                </ActionButton>
              </div>
              {draft.certifications.map((item, i) => (
                <div
                  key={`${item}_${i}`}
                  className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 px-3 py-2 rounded-lg"
                >
                  <span>• {item}</span>
                  <button
                    type="button"
                    onClick={() => removeSimpleItem('certifications', i)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Extracurricular Activities */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Extracurricular Activities & Volunteering
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={extraInput}
                  onChange={(e) => setExtraInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSimpleItem('extracurriculars', extraInput, () =>
                        setExtraInput('')
                      );
                    }
                  }}
                  placeholder="e.g., School Debate Club Secretary / Community Health Volunteer"
                  className="flex-1 h-9 px-3 text-sm rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    addSimpleItem('extracurriculars', extraInput, () =>
                      setExtraInput('')
                    )
                  }
                >
                  Add
                </ActionButton>
              </div>
              {draft.extracurriculars.map((item, i) => (
                <div
                  key={`${item}_${i}`}
                  className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 px-3 py-2 rounded-lg"
                >
                  <span>• {item}</span>
                  <button
                    type="button"
                    onClick={() => removeSimpleItem('extracurriculars', i)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Internships / Experience (Optional) */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Internships & Work Experience (optional)
                </p>
                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={addExperienceRow}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Experience</span>
                </ActionButton>
              </div>
              {draft.experience.map((exp) => (
                <div
                  key={exp.id}
                  className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                >
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft({
                          experience: draft.experience.filter((e) => e.id !== exp.id),
                        })
                      }
                      aria-label="Remove experience"
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) =>
                        updateDraft({
                          experience: draft.experience.map((item) =>
                            item.id === exp.id ? { ...item, role: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="Role (e.g., Summer Intern)"
                      className="h-9 px-3 text-xs rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    />
                    <input
                      type="text"
                      value={exp.organization}
                      onChange={(e) =>
                        updateDraft({
                          experience: draft.experience.map((item) =>
                            item.id === exp.id
                              ? { ...item, organization: e.target.value }
                              : item
                          ),
                        })
                      }
                      placeholder="Organization"
                      className="h-9 px-3 text-xs rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    />
                    <input
                      type="text"
                      value={exp.duration}
                      onChange={(e) =>
                        updateDraft({
                          experience: draft.experience.map((item) =>
                            item.id === exp.id
                              ? { ...item, duration: e.target.value }
                              : item
                          ),
                        })
                      }
                      placeholder="Dates (e.g., Jun – Aug 2025)"
                      className="h-9 px-3 text-xs rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={exp.description}
                    onChange={(e) =>
                      updateDraft({
                        experience: draft.experience.map((item) =>
                          item.id === exp.id
                            ? { ...item, description: e.target.value }
                            : item
                        ),
                      })
                    }
                    placeholder="Briefly describe what you helped with"
                    className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 text-[#0B132B] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                  />
                </div>
              ))}
            </div>
          </Panel>

          <div className="flex justify-end">
            <ActionButton
              variant="primary"
              onClick={() => {
                saveResumeData(draft, false);
                setStep(2);
              }}
            >
              <span>Next: Choose Template & Preview</span>
            </ActionButton>
          </div>
        </div>
      ) : null}

      {/* STEP 2: Choose Template, Reorder Sections & Live Preview */}
      {step === 2 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Controls: Template + Section Order */}
          <div className="lg:col-span-5 space-y-5">
            <Panel className="p-5 space-y-3.5">
              <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                Choose a Clean ATS-Friendly Template
              </h3>
              <div className="space-y-2.5">
                {TEMPLATES.map((tpl) => {
                  const active = draft.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => updateDraft({ templateId: tpl.id })}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/50'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                      }`}
                    >
                      <p className="text-sm font-semibold text-[#0B132B] dark:text-white">
                        {tpl.name}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {tpl.tagline}
                      </p>
                    </button>
                  );
                })}
              </div>
            </Panel>

            <Panel className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                Reorder Sections
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Move your strongest sections (like Education, Skills, or Projects) higher up.
              </p>
              <div className="space-y-1.5">
                {draft.sectionOrder.map((secId, index) => (
                  <div
                    key={secId}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-xs"
                  >
                    <span className="font-medium text-[#0B132B] dark:text-slate-200">
                      {RESUME_SECTION_LABELS[secId]}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveSection(secId, 'up')}
                        aria-label={`Move ${RESUME_SECTION_LABELS[secId]} up`}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === draft.sectionOrder.length - 1}
                        onClick={() => moveSection(secId, 'down')}
                        aria-label={`Move ${RESUME_SECTION_LABELS[secId]} down`}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <div className="flex items-center justify-between gap-2">
              <ActionButton
                variant="secondary"
                size="sm"
                onClick={() => setStep(1)}
              >
                Back to Edit
              </ActionButton>
              <ActionButton
                variant="primary"
                size="sm"
                onClick={() => {
                  saveResumeData(draft, false);
                  setStep(3);
                }}
              >
                Next: Save & Download PDF
              </ActionButton>
            </div>
          </div>

          {/* Right: Live Printable Sheet Preview */}
          <div className="lg:col-span-7 lg:sticky lg:top-6 self-start">
            <ResumePaperPreview resume={draft} />
          </div>
        </div>
      ) : null}

      {/* STEP 3: Save & Download PDF */}
      {step === 3 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Panel className="p-6 lg:col-span-5 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
                  Ready to Save & Download
                </h3>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Template: <strong className="capitalize">{draft.templateId}</strong> · ATS-friendly text PDF.
                </p>
              </div>
            </div>

            {!validation.isValid || exportError ? (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 text-xs text-rose-800 dark:text-rose-200 space-y-1"
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Before downloading:</span>
                </div>
                {(exportError ? [exportError] : validation.errors).map((err) => (
                  <p key={err}>• {err}</p>
                ))}
              </div>
            ) : null}

            {validation.isValid && validation.warnings.length > 0 ? (
              <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <p className="font-semibold">Optional tips to make it stronger:</p>
                {validation.warnings.map((w) => (
                  <p key={w}>• {w}</p>
                ))}
              </div>
            ) : null}

            {downloadedFile ? (
              <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>Downloaded {downloadedFile}</span>
              </div>
            ) : null}

            <div className="space-y-2.5">
              <ActionButton
                variant="primary"
                onClick={handleDownloadPdf}
                className="w-full justify-center"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF Resume</span>
              </ActionButton>

              <div className="grid grid-cols-2 gap-2.5">
                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={handleSave}
                  className="justify-center"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Draft</span>
                </ActionButton>

                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleCopyPlainText()}
                  className="justify-center"
                >
                  {copied ? (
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
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="font-medium text-slate-600 hover:text-[#0B132B] dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                ← Edit Details
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
              >
                Change Template
              </button>
            </div>
          </Panel>

          <div className="lg:col-span-7">
            <ResumePaperPreview resume={draft} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ResumePaperPreview({ resume }: { resume: ResumeData }) {
  const isClassic = resume.templateId === 'classic';
  const isModern = resume.templateId === 'modern';

  const contact = [resume.location, resume.email, resume.phone, resume.website]
    .map((v) => v.trim())
    .filter(Boolean);

  const hasContent =
    Boolean(resume.summary.trim()) ||
    resume.education.some((e) => e.institution.trim() || e.qualification.trim()) ||
    resume.skills.length > 0 ||
    resume.projects.some((p) => p.title.trim()) ||
    resume.experience.some((e) => e.role.trim() || e.organization.trim()) ||
    resume.achievements.length > 0 ||
    resume.certifications.length > 0 ||
    resume.extracurriculars.length > 0;

  return (
    <div
      aria-label="Live Resume Preview"
      className={`rounded-xl bg-white text-slate-900 border border-slate-200 shadow-md overflow-hidden ${
        isClassic ? 'font-serif' : 'font-sans'
      }`}
    >
      {isModern ? <div className="h-2 w-full bg-blue-600" /> : null}

      <div className="p-6 sm:p-8 space-y-5">
        {/* Paper Header */}
        <header
          className={`pb-4 border-b ${
            isModern ? 'border-blue-200' : 'border-slate-200'
          } ${isClassic ? 'text-center' : 'text-left'}`}
        >
          <h3 className="text-2xl font-bold tracking-tight text-slate-900">
            {resume.fullName.trim() || 'Your Full Name'}
          </h3>
          {resume.headline.trim() ? (
            <p
              className={`mt-1 text-sm ${
                isModern
                  ? 'text-blue-700 font-medium'
                  : isClassic
                  ? 'text-slate-700 italic'
                  : 'text-slate-600'
              }`}
            >
              {resume.headline.trim()}
            </p>
          ) : null}
          {contact.length > 0 ? (
            <p className="mt-2 text-xs text-slate-600">
              {contact.join('  •  ')}
            </p>
          ) : null}
        </header>

        {!hasContent ? (
          <div className="py-10 text-center text-xs text-slate-500">
            Add your Education, Skills, or a Project in Step 1 (or click "Import from My Profile") to preview your formatted resume here.
          </div>
        ) : (
          <div className="space-y-4">
            {resume.sectionOrder.map((sectionId) => {
              if (sectionId === 'summary' && resume.summary.trim()) {
                return (
                  <PreviewSection key={sectionId} title="About" template={resume.templateId}>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {resume.summary.trim()}
                    </p>
                  </PreviewSection>
                );
              }

              if (sectionId === 'education') {
                const valid = resume.education.filter(
                  (e) => e.institution.trim() || e.qualification.trim()
                );
                if (valid.length === 0) return null;
                return (
                  <PreviewSection key={sectionId} title="Education" template={resume.templateId}>
                    <div className="space-y-2.5">
                      {valid.map((edu) => (
                        <div key={edu.id}>
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900">
                              {edu.qualification.trim() || edu.institution.trim()}
                            </p>
                            {edu.year.trim() ? (
                              <span className="text-[11px] text-slate-500 shrink-0">
                                {edu.year.trim()}
                              </span>
                            ) : null}
                          </div>
                          {edu.qualification.trim() && edu.institution.trim() ? (
                            <p className="text-xs text-slate-700">{edu.institution.trim()}</p>
                          ) : null}
                          {edu.details?.trim() ? (
                            <p className="text-[11px] text-slate-600 mt-0.5">
                              {edu.details.trim()}
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </PreviewSection>
                );
              }

              if (sectionId === 'skills' && resume.skills.length > 0) {
                return (
                  <PreviewSection key={sectionId} title="Skills" template={resume.templateId}>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {resume.skills.join('  •  ')}
                    </p>
                  </PreviewSection>
                );
              }

              if (sectionId === 'projects') {
                const valid = resume.projects.filter((p) => p.title.trim());
                if (valid.length === 0) return null;
                return (
                  <PreviewSection
                    key={sectionId}
                    title="Academic & Personal Projects"
                    template={resume.templateId}
                  >
                    <div className="space-y-2.5">
                      {valid.map((proj) => (
                        <div key={proj.id}>
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900">
                              {proj.title.trim()}
                            </p>
                            <span className="text-[11px] text-slate-500 shrink-0">
                              {proj.category} Project
                            </span>
                          </div>
                          {proj.description.trim() ? (
                            <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">
                              {proj.description.trim()}
                            </p>
                          ) : null}
                          {proj.skills?.trim() || proj.link?.trim() ? (
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {[
                                proj.skills?.trim() ? `Skills: ${proj.skills.trim()}` : '',
                                proj.link?.trim() ? proj.link.trim() : '',
                              ]
                                .filter(Boolean)
                                .join('  |  ')}
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </PreviewSection>
                );
              }

              if (sectionId === 'experience') {
                const valid = resume.experience.filter(
                  (e) => e.role.trim() || e.organization.trim()
                );
                if (valid.length === 0) return null;
                return (
                  <PreviewSection
                    key={sectionId}
                    title="Internships & Experience"
                    template={resume.templateId}
                  >
                    <div className="space-y-2.5">
                      {valid.map((exp) => (
                        <div key={exp.id}>
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900">
                              {[exp.role.trim(), exp.organization.trim()]
                                .filter(Boolean)
                                .join(' — ')}
                            </p>
                            {exp.duration.trim() ? (
                              <span className="text-[11px] text-slate-500 shrink-0">
                                {exp.duration.trim()}
                              </span>
                            ) : null}
                          </div>
                          {exp.description.trim() ? (
                            <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">
                              {exp.description.trim()}
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </PreviewSection>
                );
              }

              if (sectionId === 'achievements' && resume.achievements.length > 0) {
                return (
                  <PreviewSection
                    key={sectionId}
                    title="Achievements & Awards"
                    template={resume.templateId}
                  >
                    <ul className="space-y-1 text-xs text-slate-700">
                      {resume.achievements.map((a, i) => (
                        <li key={i}>• {a}</li>
                      ))}
                    </ul>
                  </PreviewSection>
                );
              }

              if (sectionId === 'certifications' && resume.certifications.length > 0) {
                return (
                  <PreviewSection
                    key={sectionId}
                    title="Certifications & Courses"
                    template={resume.templateId}
                  >
                    <ul className="space-y-1 text-xs text-slate-700">
                      {resume.certifications.map((c, i) => (
                        <li key={i}>• {c}</li>
                      ))}
                    </ul>
                  </PreviewSection>
                );
              }

              if (sectionId === 'extracurriculars' && resume.extracurriculars.length > 0) {
                return (
                  <PreviewSection
                    key={sectionId}
                    title="Extracurricular Activities"
                    template={resume.templateId}
                  >
                    <ul className="space-y-1 text-xs text-slate-700">
                      {resume.extracurriculars.map((ex, i) => (
                        <li key={i}>• {ex}</li>
                      ))}
                    </ul>
                  </PreviewSection>
                );
              }

              return null;
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function PreviewSection({
  title,
  template,
  children,
}: {
  title: string;
  template: ResumeTemplateId;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-1.5">
      <h4
        className={`text-[11px] font-bold uppercase tracking-wider pb-1 ${
          template === 'modern'
            ? 'text-blue-700 border-b border-blue-100'
            : template === 'minimal'
            ? 'text-slate-600'
            : 'text-slate-900 border-b border-slate-200'
        }`}
      >
        {title}
      </h4>
      {children}
    </section>
  );
}
