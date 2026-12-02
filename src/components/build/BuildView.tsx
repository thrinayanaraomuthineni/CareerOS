import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  FolderGit2,
  Globe,
  Layers,
  Pencil,
  Plus,
  Rocket,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCareerOS } from '../../context/CareerOSContext';
import type { Project } from '../../types/domain';
import { ActionButton, EmptyState, Panel } from '../ui/Primitives';

type StatusFilter = 'all' | Project['status'];

const STATUS_META: Record<
  Project['status'],
  { label: string; shortLabel: string; badgeClass: string }
> = {
  planned: {
    label: 'Planned',
    shortLabel: 'Planned',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700',
  },
  'in-progress': {
    label: 'In Progress',
    shortLabel: 'In Progress',
    badgeClass:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/20 dark:text-cyan-200 dark:border-indigo-400/30',
  },
  published: {
    label: 'Completed & Showcased',
    shortLabel: 'Completed',
    badgeClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/30',
  },
};

function toSafeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const candidate = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

interface ProjectFormState {
  title: string;
  summary: string;
  expectedOutcome: string;
  status: Project['status'];
  difficulty: 'Beginner' | 'Intermediate';
  skillsCsv: string;
  repositoryUrl: string;
  liveUrl: string;
}

const EMPTY_FORM: ProjectFormState = {
  title: '',
  summary: '',
  expectedOutcome: '',
  status: 'in-progress',
  difficulty: 'Beginner',
  skillsCsv: '',
  repositoryUrl: '',
  liveUrl: '',
};

export function BuildView() {
  const {
    workspace,
    primaryCareer,
    dashboardSummary,
    addProject,
    updateProject,
    deleteProject,
    setActiveModule,
  } = useCareerOS();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newForm, setNewForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<ProjectFormState>(EMPTY_FORM);

  const projects = workspace.projects;

  const counts = useMemo(() => {
    let planned = 0;
    let inProgress = 0;
    let published = 0;
    for (const p of projects) {
      if (p.status === 'published') published += 1;
      else if (p.status === 'in-progress') inProgress += 1;
      else planned += 1;
    }
    return { total: projects.length, planned, inProgress, published };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (statusFilter === 'all') return projects;
    return projects.filter((p) => p.status === statusFilter);
  }, [projects, statusFilter]);

  const existingTitlesLower = useMemo(
    () => new Set(projects.map((p) => p.title.trim().toLowerCase())),
    [projects]
  );

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.title.trim()) return;
    const skillsUsed = newForm.skillsCsv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);

    addProject({
      title: newForm.title.trim(),
      summary:
        newForm.summary.trim() ||
        'Hands-on project built to demonstrate practical understanding.',
      expectedOutcome: newForm.expectedOutcome.trim() || undefined,
      status: newForm.status,
      difficulty: newForm.difficulty,
      careerId: primaryCareer?.id,
      skillsUsed,
      repositoryUrl: newForm.repositoryUrl.trim() || undefined,
      liveUrl: newForm.liveUrl.trim() || undefined,
    });

    setNewForm(EMPTY_FORM);
    setShowAddForm(false);
  };

  const beginEdit = (project: Project) => {
    setEditingId(project.id);
    setEditForm({
      title: project.title,
      summary: project.summary,
      expectedOutcome: project.expectedOutcome ?? '',
      status: project.status,
      difficulty: project.difficulty ?? 'Beginner',
      skillsCsv: (project.skillsUsed ?? []).join(', '),
      repositoryUrl: project.repositoryUrl ?? '',
      liveUrl: project.liveUrl ?? '',
    });
  };

  const handleSaveEdit = (e: React.FormEvent, projectId: string) => {
    e.preventDefault();
    if (!editForm.title.trim()) return;
    updateProject(projectId, {
      title: editForm.title.trim(),
      summary: editForm.summary.trim(),
      expectedOutcome: editForm.expectedOutcome.trim(),
      status: editForm.status,
      repositoryUrl: editForm.repositoryUrl.trim(),
      liveUrl: editForm.liveUrl.trim(),
    });
    setEditingId(null);
  };

  const handleStartIdea = (idea: {
    title: string;
    scope: string;
    skillsPracticed: string[];
  }) => {
    addProject({
      title: idea.title,
      summary: idea.scope,
      status: 'in-progress',
      difficulty: 'Beginner',
      careerId: primaryCareer?.id,
      skillsUsed: idea.skillsPracticed,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B132B] dark:text-white font-display">
            Build & Showcase
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300">
            {primaryCareer
              ? `Create practical projects for ${primaryCareer.title} and turn your work into portfolio proof.`
              : 'Track hands-on academic, creative, research, or technical projects and sync them straight to your resume.'}
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
          <ActionButton
            variant="primary"
            size="sm"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            {showAddForm ? (
              <>
                <X className="w-4 h-4" />
                <span>Close Form</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Add Project</span>
              </>
            )}
          </ActionButton>

          {projects.length > 0 ? (
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={() => setActiveModule('launchpad')}
            >
              <Rocket className="w-4 h-4 text-indigo-600 dark:text-cyan-300" />
              <span>Add to Resume</span>
            </ActionButton>
          ) : null}
        </div>
      </div>

      {/* Portfolio Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Panel className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              In Progress
            </p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0B132B] dark:text-white">
              {dashboardSummary.activeProjectsCount}
            </p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-cyan-300 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </span>
        </Panel>

        <Panel className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Completed & Showcased
            </p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0B132B] dark:text-white">
              {dashboardSummary.completedProjectsCount}
            </p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </span>
        </Panel>

        <Panel className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Projects
            </p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0B132B] dark:text-white">
              {counts.total}
            </p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-500/20 text-violet-600 dark:text-violet-300 flex items-center justify-center">
            <FolderGit2 className="w-5 h-5" />
          </span>
        </Panel>
      </div>

      {/* Add New Project Form */}
      {showAddForm ? (
        <Panel className="p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
                Add a Project to Your Portfolio
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Any real project counts — a science report, design case study, business plan, community campaign, or software app.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateProject} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="build-project-title"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Project Title
                </label>
                <input
                  id="build-project-title"
                  type="text"
                  required
                  maxLength={120}
                  value={newForm.title}
                  onChange={(e) =>
                    setNewForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g., Community Water Quality Study, Personal Finance Sheet, or Study Planner App"
                  className="w-full h-10 px-3.5 text-sm rounded-xl bg-white/90 border border-indigo-200/90 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:bg-[#0D1533] dark:border-indigo-400/25 dark:text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="build-project-summary"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  What are you building or creating?
                </label>
                <textarea
                  id="build-project-summary"
                  rows={3}
                  maxLength={400}
                  value={newForm.summary}
                  onChange={(e) =>
                    setNewForm((prev) => ({ ...prev, summary: e.target.value }))
                  }
                  placeholder="Briefly describe the goal, what you did, and what you learned."
                  className="w-full p-3.5 text-sm rounded-xl bg-white/90 border border-indigo-200/90 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:bg-[#0D1533] dark:border-indigo-400/25 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="build-project-status"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Current Status
                </label>
                <select
                  id="build-project-status"
                  value={newForm.status}
                  onChange={(e) =>
                    setNewForm((prev) => ({
                      ...prev,
                      status: e.target.value as Project['status'],
                    }))
                  }
                  className="w-full h-10 px-3 text-sm rounded-xl bg-white/90 border border-indigo-200/90 text-[#0B132B] focus:outline-none focus:border-indigo-500 dark:bg-[#0D1533] dark:border-indigo-400/25 dark:text-white"
                >
                  <option value="planned">Planned</option>
                  <option value="in-progress">In Progress</option>
                  <option value="published">Completed & Showcased</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="build-project-difficulty"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Level
                </label>
                <select
                  id="build-project-difficulty"
                  value={newForm.difficulty}
                  onChange={(e) =>
                    setNewForm((prev) => ({
                      ...prev,
                      difficulty: e.target.value as 'Beginner' | 'Intermediate',
                    }))
                  }
                  className="w-full h-10 px-3 text-sm rounded-xl bg-white/90 border border-indigo-200/90 text-[#0B132B] focus:outline-none focus:border-indigo-500 dark:bg-[#0D1533] dark:border-indigo-400/25 dark:text-white"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="build-project-skills"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Skills Used (comma-separated)
                </label>
                <input
                  id="build-project-skills"
                  type="text"
                  value={newForm.skillsCsv}
                  onChange={(e) =>
                    setNewForm((prev) => ({ ...prev, skillsCsv: e.target.value }))
                  }
                  placeholder="e.g., Research, Data Analysis, Figma, Python, Presentation"
                  className="w-full h-10 px-3.5 text-sm rounded-xl bg-white/90 border border-indigo-200/90 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 dark:bg-[#0D1533] dark:border-indigo-400/25 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="build-project-repo"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Repository or Document Link (optional)
                </label>
                <input
                  id="build-project-repo"
                  type="url"
                  value={newForm.repositoryUrl}
                  onChange={(e) =>
                    setNewForm((prev) => ({
                      ...prev,
                      repositoryUrl: e.target.value,
                    }))
                  }
                  placeholder="https://github.com/..."
                  className="w-full h-10 px-3.5 text-sm rounded-xl bg-white/90 border border-indigo-200/90 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 dark:bg-[#0D1533] dark:border-indigo-400/25 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="build-project-live"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Live Demo or Portfolio Link (optional)
                </label>
                <input
                  id="build-project-live"
                  type="url"
                  value={newForm.liveUrl}
                  onChange={(e) =>
                    setNewForm((prev) => ({ ...prev, liveUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  className="w-full h-10 px-3.5 text-sm rounded-xl bg-white/90 border border-indigo-200/90 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 dark:bg-[#0D1533] dark:border-indigo-400/25 dark:text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <ActionButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  setShowAddForm(false);
                  setNewForm(EMPTY_FORM);
                }}
              >
                Cancel
              </ActionButton>
              <ActionButton type="submit" variant="primary" size="sm">
                <Plus className="w-4 h-4" />
                <span>Save Project</span>
              </ActionButton>
            </div>
          </form>
        </Panel>
      ) : null}

      {/* My Projects List */}
      <Panel className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-indigo-100/80 dark:border-indigo-500/15">
          <div>
            <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
              Your Projects
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              Update status, attach project links, and mark finished work as showcased.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                { id: 'all', label: `All (${counts.total})` },
                { id: 'in-progress', label: `In Progress (${counts.inProgress})` },
                { id: 'published', label: `Completed (${counts.published})` },
                { id: 'planned', label: `Planned (${counts.planned})` },
              ] as Array<{ id: StatusFilter; label: string }>
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-indigo-50/90 text-slate-700 border border-indigo-200/70 hover:text-[#0B132B] hover:border-indigo-300 dark:bg-[#111B38] dark:text-slate-300 dark:border-indigo-400/20 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredProjects.length > 0 ? (
          <div className="mt-4 divide-y divide-indigo-100/75 dark:divide-indigo-500/15">
            {filteredProjects.map((project) => {
              const statusInfo = STATUS_META[project.status];
              const isEditing = editingId === project.id;
              const safeRepo = toSafeExternalUrl(project.repositoryUrl);
              const safeLive = toSafeExternalUrl(project.liveUrl);

              return (
                <article
                  key={project.id}
                  className="py-5 first:pt-2 last:pb-1 space-y-3"
                >
                  {isEditing ? (
                    <form
                      onSubmit={(e) => handleSaveEdit(e, project.id)}
                      className="space-y-3 rounded-xl p-4 bg-indigo-50/55 dark:bg-[#0D1533]/80 border border-indigo-200/80 dark:border-indigo-400/20"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={120}
                            value={editForm.title}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                title: e.target.value,
                              }))
                            }
                            className="w-full h-9 px-3 text-sm rounded-lg bg-white dark:bg-[#080E24] border border-indigo-200/80 dark:border-indigo-400/25 text-[#0B132B] dark:text-white"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                            Summary
                          </label>
                          <textarea
                            rows={2}
                            maxLength={400}
                            value={editForm.summary}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                summary: e.target.value,
                              }))
                            }
                            className="w-full p-2.5 text-sm rounded-lg bg-white dark:bg-[#080E24] border border-indigo-200/80 dark:border-indigo-400/25 text-[#0B132B] dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                            Repository / Doc URL
                          </label>
                          <input
                            type="url"
                            value={editForm.repositoryUrl}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                repositoryUrl: e.target.value,
                              }))
                            }
                            placeholder="https://github.com/..."
                            className="w-full h-9 px-3 text-sm rounded-lg bg-white dark:bg-[#080E24] border border-indigo-200/80 dark:border-indigo-400/25 text-[#0B132B] dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                            Live Demo / Showcase URL
                          </label>
                          <input
                            type="url"
                            value={editForm.liveUrl}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                liveUrl: e.target.value,
                              }))
                            }
                            placeholder="https://..."
                            className="w-full h-9 px-3 text-sm rounded-lg bg-white dark:bg-[#080E24] border border-indigo-200/80 dark:border-indigo-400/25 text-[#0B132B] dark:text-white"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <ActionButton
                          variant="secondary"
                          size="sm"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </ActionButton>
                        <ActionButton type="submit" variant="primary" size="sm">
                          Save Changes
                        </ActionButton>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm sm:text-base font-semibold text-[#0B132B] dark:text-white font-display">
                              {project.title}
                            </h3>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${statusInfo.badgeClass}`}
                            >
                              {statusInfo.label}
                            </span>
                            {project.difficulty ? (
                              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                · {project.difficulty}
                              </span>
                            ) : null}
                          </div>
                          {project.summary ? (
                            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {project.summary}
                            </p>
                          ) : null}
                          {project.expectedOutcome ? (
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              <strong className="font-medium text-slate-700 dark:text-slate-200">
                                Outcome:
                              </strong>{' '}
                              {project.expectedOutcome}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => beginEdit(project)}
                            aria-label={`Edit ${project.title}`}
                            className="p-2 rounded-lg text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 dark:text-slate-400 dark:hover:text-cyan-300 dark:hover:bg-indigo-500/15 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProject(project.id)}
                            aria-label={`Delete ${project.title}`}
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 dark:text-slate-400 dark:hover:text-rose-300 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Skills & Links */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(project.skillsUsed ?? []).map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-indigo-50/90 text-indigo-800 border border-indigo-100 dark:bg-[#131F44] dark:text-indigo-200 dark:border-indigo-400/20"
                            >
                              {skill}
                            </span>
                          ))}

                          {safeRepo ? (
                            <a
                              href={safeRepo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-indigo-700 dark:text-cyan-300 hover:underline"
                            >
                              <FolderGit2 className="w-3.5 h-3.5" />
                              <span>Repository / Doc</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : null}

                          {safeLive ? (
                            <a
                              href={safeLive}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:underline"
                            >
                              <Globe className="w-3.5 h-3.5" />
                              <span>Live Showcase</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : null}
                        </div>

                        {/* Quick Status Switcher */}
                        <div className="flex items-center gap-1.5">
                          {(
                            ['planned', 'in-progress', 'published'] as Project['status'][]
                          ).map((st) => {
                            const isCurrent = project.status === st;
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  updateProject(project.id, { status: st })
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                                  isCurrent
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-indigo-50/80 text-slate-700 border border-indigo-200/70 hover:bg-indigo-100/80 hover:text-indigo-800 dark:bg-[#101A3B] dark:text-slate-300 dark:border-indigo-400/20 dark:hover:text-white'
                                }`}
                              >
                                {STATUS_META[st].shortLabel}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title={
              statusFilter === 'all'
                ? 'No projects added yet'
                : `No ${STATUS_META[statusFilter].shortLabel.toLowerCase()} projects yet`
            }
            description={
              statusFilter === 'all'
                ? 'Start a career-matched beginner project below or add your own school, college, creative, or technical project.'
                : 'Switch filter tabs or update one of your existing projects.'
            }
            actionLabel={statusFilter === 'all' ? 'Add Your First Project' : 'Show All Projects'}
            onAction={() => {
              if (statusFilter === 'all') {
                setShowAddForm(true);
              } else {
                setStatusFilter('all');
              }
            }}
          />
        )}
      </Panel>

      {/* Recommended Beginner Projects for Primary Career */}
      {primaryCareer ? (
        <Panel className="p-6">
          <div className="flex items-start gap-3 pb-4 border-b border-indigo-100/80 dark:border-indigo-500/15">
            <span className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-cyan-300 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#0B132B] dark:text-white font-display">
                Starter Project Ideas for {primaryCareer.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Pick one beginner-friendly project to build real proof of skill — you can customize details and add links anytime.
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {primaryCareer.suggestedBeginnerProjects.map((idea) => {
              const alreadyAdded = existingTitlesLower.has(
                idea.title.trim().toLowerCase()
              );
              return (
                <div
                  key={idea.title}
                  className="rounded-xl p-4 bg-indigo-50/45 dark:bg-[#0E1736]/80 border border-indigo-200/75 dark:border-indigo-400/20 flex flex-col justify-between gap-3"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                      {idea.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {idea.scope}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {idea.skillsPracticed.map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/85 text-indigo-700 border border-indigo-100 dark:bg-[#131F44] dark:text-cyan-200 dark:border-indigo-400/20"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-1">
                    {alreadyAdded ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Added to Your Projects</span>
                      </span>
                    ) : (
                      <ActionButton
                        variant="secondary"
                        size="sm"
                        onClick={() => handleStartIdea(idea)}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Start This Project</span>
                      </ActionButton>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      ) : (
        <Panel className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Compass className="w-5 h-5 text-indigo-600 dark:text-cyan-300 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                Want starter project ideas tailored to your career?
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Choose a career goal in Discover to unlock beginner-friendly project prompts across science, medicine, arts, commerce, design, engineering, or tech.
              </p>
            </div>
          </div>
          <ActionButton
            variant="primary"
            size="sm"
            onClick={() => setActiveModule('discover')}
            className="shrink-0"
          >
            <span>Explore Careers</span>
            <ArrowRight className="w-4 h-4" />
          </ActionButton>
        </Panel>
      )}
    </motion.div>
  );
}
