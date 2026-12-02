import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Check,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCareerOS } from '../../context/CareerOSContext';
import {
  ACADEMIC_YEARS,
  CAREER_DOMAINS,
  LEARNING_STYLES,
  normalizeTagList,
  validateStudentProfileInput,
} from '../../domain/careerEngine';
import type {
  AcademicYear,
  LearningStyle,
  ProfileValidationErrors,
  StudentProfileInput,
} from '../../types/domain';
import {
  ActionButton,
  Panel,
  SectionHeader,
  UserAvatar,
} from '../ui/Primitives';

const SUGGESTED_SKILLS = [
  'Biology',
  'Chemistry',
  'Physics',
  'Mathematics',
  'Accounting',
  'Excel / Spreadsheets',
  'Writing & Research',
  'Public Speaking',
  'Sketching & Design',
  'CAD / Technical Drawing',
  'Python',
  'JavaScript',
  'SQL',
  'Figma',
  'Video Editing',
];

const SUGGESTED_INTERESTS = [
  'Healthcare & Medicine',
  'Scientific Research',
  'Finance & Business',
  'Law & Public Policy',
  'Architecture & Design',
  'Robotics & Engineering',
  'Software & AI',
  'Climate & Environment',
  'Journalism & Storytelling',
  'Teaching & Mentoring',
];

const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;

export function ProfileOnboardingView() {
  const {
    authUser,
    workspace,
    saveStudentProfile,
    uploadProfileAvatar,
    removeProfileAvatar,
    closeOnboarding,
    isSaving,
  } = useCareerOS();
  const { studentProfile } = workspace;

  const isEditing = studentProfile.onboardingCompleted;

  // Profile picture upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const [form, setForm] = useState<StudentProfileInput>({
    name: studentProfile.name || authUser?.name || '',
    college: studentProfile.college,
    degree: studentProfile.degree,
    academicYear: studentProfile.academicYear,
    currentSkills: [...studentProfile.currentSkills],
    interests: [...studentProfile.interests],
    preferredCareerDomains: [...studentProfile.preferredCareerDomains],
    careerGoals: studentProfile.careerGoals,
    preferredLearningStyle: studentProfile.preferredLearningStyle,
    availableStudyHoursPerWeek: studentProfile.availableStudyHoursPerWeek || 10,
    location: studentProfile.location,
  });

  const [skillDraft, setSkillDraft] = useState('');
  const [interestDraft, setInterestDraft] = useState('');
  const [errors, setErrors] = useState<ProfileValidationErrors>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const handleAvatarFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setAvatarError('Please choose a PNG, JPEG, or WebP image file.');
      return;
    }
    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      setAvatarError('Image must be 2 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarPreviewUrl(reader.result);
      }
    };
    reader.onerror = () => {
      setAvatarError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmAvatarUpload = async () => {
    if (!avatarPreviewUrl) return;
    setAvatarError(null);
    const ok = await uploadProfileAvatar(avatarPreviewUrl);
    if (ok) {
      setAvatarPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarError(null);
    setAvatarPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    await removeProfileAvatar();
  };

  const updateField = <K extends keyof StudentProfileInput>(
    key: K,
    value: StudentProfileInput[K]
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (submitAttempted) {
        setErrors(validateStudentProfileInput(next));
      }
      return next;
    });
  };

  const addSkill = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    updateField('currentSkills', normalizeTagList([...form.currentSkills, cleaned]));
    setSkillDraft('');
  };

  const removeSkill = (skill: string) => {
    updateField(
      'currentSkills',
      form.currentSkills.filter((item) => item !== skill)
    );
  };

  const addInterest = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    updateField('interests', normalizeTagList([...form.interests, cleaned]));
    setInterestDraft('');
  };

  const removeInterest = (interest: string) => {
    updateField(
      'interests',
      form.interests.filter((item) => item !== interest)
    );
  };

  const toggleDomain = (domain: string) => {
    const exists = form.preferredCareerDomains.includes(domain);
    const next = exists
      ? form.preferredCareerDomains.filter((d) => d !== domain)
      : [...form.preferredCareerDomains, domain];
    updateField('preferredCareerDomains', next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const finalInput: StudentProfileInput = {
      ...form,
      currentSkills: skillDraft.trim()
        ? normalizeTagList([...form.currentSkills, skillDraft])
        : form.currentSkills,
      interests: interestDraft.trim()
        ? normalizeTagList([...form.interests, interestDraft])
        : form.interests,
    };

    const validationErrors = validateStudentProfileInput(finalInput);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // If user selected a new avatar preview but didn't press Save Photo yet, save it automatically too
    if (avatarPreviewUrl) {
      await uploadProfileAvatar(avatarPreviewUrl);
      setAvatarPreviewUrl(null);
    }

    await saveStudentProfile(finalInput);
  };

  const errorCount = Object.keys(errors).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={closeOnboarding}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B132B] dark:text-slate-300 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Overview</span>
        </button>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {authUser?.email || (isEditing ? 'Editing your profile' : 'Profile Setup')}
        </span>
      </div>

      {/* Profile Picture Upload Card */}
      <Panel className="p-6 sm:p-7">
        <SectionHeader
          meta="Student Photo"
          title="Profile Picture"
          subtitle="Upload a PNG, JPEG, or WebP photo (up to 2 MB). Preview it before saving, or replace/remove it anytime."
        />

        <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative shrink-0">
            <UserAvatar
              name={form.name || authUser?.name || 'Student'}
              avatarUrl={avatarPreviewUrl || studentProfile.avatarUrl}
              size="xl"
            />
            {avatarPreviewUrl ? (
              <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500 text-white shadow">
                Preview
              </span>
            ) : null}
          </div>

          <div className="flex-1 space-y-3">
            <input
              ref={fileInputRef}
              id="profile-avatar-upload"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarFileSelected}
              className="sr-only"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <ActionButton
                variant="secondary"
                size="sm"
                disabled={isSaving}
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera className="w-4 h-4" />
                <span>
                  {studentProfile.avatarUrl ? 'Replace Photo' : 'Choose Photo'}
                </span>
              </ActionButton>

              {avatarPreviewUrl ? (
                <>
                  <ActionButton
                    variant="primary"
                    size="sm"
                    disabled={isSaving}
                    onClick={() => void handleConfirmAvatarUpload()}
                  >
                    <Upload className="w-4 h-4" />
                    <span>{isSaving ? 'Saving Photo...' : 'Save Photo'}</span>
                  </ActionButton>
                  <ActionButton
                    variant="ghost"
                    size="sm"
                    disabled={isSaving}
                    onClick={() => {
                      setAvatarPreviewUrl(null);
                      setAvatarError(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                  >
                    <span>Cancel Preview</span>
                  </ActionButton>
                </>
              ) : null}

              {studentProfile.avatarUrl && !avatarPreviewUrl ? (
                <ActionButton
                  variant="danger"
                  size="sm"
                  disabled={isSaving}
                  onClick={() => void handleRemoveAvatar()}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Remove Photo</span>
                </ActionButton>
              ) : null}
            </div>

            {avatarError ? (
              <div
                role="alert"
                className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{avatarError}</span>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {avatarPreviewUrl
                  ? 'Looks great! Click "Save Photo" to apply this profile picture across CareerOS.'
                  : studentProfile.avatarUrl
                  ? 'Your profile picture is saved and shown across your header, sidebar, and settings.'
                  : 'Optional — a clean initials avatar is shown until you upload a photo.'}
              </p>
            )}
          </div>
        </div>
      </Panel>

      {/* Main Profile Form */}
      <Panel className="p-6 sm:p-8">
        <SectionHeader
          meta="My Profile"
          title={isEditing ? 'Update Your Profile' : 'Tell Us About Yourself'}
          subtitle="Share your school or college, interests, and skills so CareerOS can personalize career suggestions and your learning plan."
        />

        {submitAttempted && errorCount > 0 ? (
          <div
            role="alert"
            className="mt-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-900/70 dark:text-rose-200 text-sm"
          >
            Please resolve the{' '}
            <span className="font-mono font-semibold">{errorCount}</span>{' '}
            highlighted field{errorCount > 1 ? 's' : ''} below before saving.
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-8">
          {/* Section 1: Academic & Identity */}
          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-[#0B132B] dark:text-slate-100 font-display pb-2 border-b border-indigo-100 dark:border-indigo-400/15 w-full">
              01. Academic Background & Location
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1.5"
                >
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g., Maya Lin"
                  aria-invalid={Boolean(errors.name)}
                  className="w-full h-10 px-3.5 text-sm rounded-xl bg-white border border-indigo-200/80 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
                />
                {errors.name ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="profile-location"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1.5"
                >
                  Location <span className="text-rose-600">*</span>
                </label>
                <input
                  id="profile-location"
                  name="location"
                  type="text"
                  value={form.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="e.g., Hyderabad, India"
                  aria-invalid={Boolean(errors.location)}
                  className="w-full h-10 px-3.5 text-sm rounded-xl bg-white border border-indigo-200/80 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
                />
                {errors.location ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.location}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="profile-college"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1.5"
                >
                  School or College <span className="text-rose-600">*</span>
                </label>
                <input
                  id="profile-college"
                  name="college"
                  type="text"
                  value={form.college}
                  onChange={(e) => updateField('college', e.target.value)}
                  placeholder="e.g., National Public School or State University"
                  aria-invalid={Boolean(errors.college)}
                  className="w-full h-10 px-3.5 text-sm rounded-xl bg-white border border-indigo-200/80 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
                />
                {errors.college ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.college}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="profile-degree"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1.5"
                >
                  Class, Grade, or Degree <span className="text-rose-600">*</span>
                </label>
                <input
                  id="profile-degree"
                  name="degree"
                  type="text"
                  value={form.degree}
                  onChange={(e) => updateField('degree', e.target.value)}
                  placeholder="e.g., Class 10, Class 12 (PCB / Commerce / Arts), B.Tech, B.Com"
                  aria-invalid={Boolean(errors.degree)}
                  className="w-full h-10 px-3.5 text-sm rounded-xl bg-white border border-indigo-200/80 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
                />
                {errors.degree ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.degree}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="profile-year"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1.5"
                >
                  Academic Level <span className="text-rose-600">*</span>
                </label>
                <select
                  id="profile-year"
                  name="academicYear"
                  value={form.academicYear}
                  onChange={(e) =>
                    updateField('academicYear', e.target.value as AcademicYear | '')
                  }
                  aria-invalid={Boolean(errors.academicYear)}
                  className="w-full h-10 px-3.5 text-sm rounded-xl bg-white border border-indigo-200/80 text-[#0B132B] focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
                >
                  <option value="">Select your class or year...</option>
                  {ACADEMIC_YEARS.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                {errors.academicYear ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.academicYear}
                  </p>
                ) : null}
              </div>
            </div>
          </fieldset>

          {/* Section 2: Skills & Interests */}
          <fieldset className="space-y-5">
            <legend className="text-sm font-semibold text-[#0B132B] dark:text-slate-100 font-display pb-2 border-b border-indigo-100 dark:border-indigo-400/15 w-full">
              02. Skills & Intellectual Interests
            </legend>

            <div>
              <label
                htmlFor="profile-skill-input"
                className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1.5"
              >
                Current Skills <span className="text-rose-600">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="profile-skill-input"
                  type="text"
                  value={skillDraft}
                  onChange={(e) => setSkillDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill(skillDraft);
                    }
                  }}
                  placeholder="Type a skill (e.g., Biology, Accounting, Writing, Sketching, Python)"
                  className="flex-1 h-10 px-3.5 text-sm rounded-xl bg-white border border-indigo-200/80 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
                />
                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() => addSkill(skillDraft)}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Skill</span>
                </ActionButton>
              </div>

              {form.currentSkills.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {form.currentSkills.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove skill ${skill}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-cyan-200 dark:hover:bg-indigo-500/30 transition-colors cursor-pointer"
                    >
                      <span>{skill}</span>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="mt-3">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                  Quick add common skills:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_SKILLS.filter(
                    (s) =>
                      !form.currentSkills.some(
                        (existing) => existing.toLowerCase() === s.toLowerCase()
                      )
                  ).map((suggested) => (
                    <button
                      key={suggested}
                      type="button"
                      onClick={() => addSkill(suggested)}
                      className="px-2.5 py-1 text-xs rounded-lg border border-indigo-200/70 text-slate-600 hover:border-indigo-400 hover:text-indigo-700 dark:border-indigo-400/20 dark:text-slate-300 dark:hover:border-cyan-400 transition-colors cursor-pointer"
                    >
                      + {suggested}
                    </button>
                  ))}
                </div>
              </div>
              {errors.currentSkills ? (
                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                  {errors.currentSkills}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="profile-interest-input"
                className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1.5"
              >
                Interests <span className="text-rose-600">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="profile-interest-input"
                  type="text"
                  value={interestDraft}
                  onChange={(e) => setInterestDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addInterest(interestDraft);
                    }
                  }}
                  placeholder="Type an interest (e.g., Medicine, Finance, Architecture, AI)"
                  className="flex-1 h-10 px-3.5 text-sm rounded-xl bg-white border border-indigo-200/80 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
                />
                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() => addInterest(interestDraft)}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Interest</span>
                </ActionButton>
              </div>

              {form.interests.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {form.interests.map((interest) => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => removeInterest(interest)}
                      aria-label={`Remove interest ${interest}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-violet-50 text-violet-800 hover:bg-violet-100 dark:bg-violet-500/20 dark:text-violet-200 dark:hover:bg-violet-500/30 transition-colors cursor-pointer"
                    >
                      <span>{interest}</span>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="mt-3 flex flex-wrap gap-1.5">
                {SUGGESTED_INTERESTS.filter(
                  (i) =>
                    !form.interests.some(
                      (existing) => existing.toLowerCase() === i.toLowerCase()
                    )
                ).map((suggested) => (
                  <button
                    key={suggested}
                    type="button"
                    onClick={() => addInterest(suggested)}
                    className="px-2.5 py-1 text-xs rounded-lg border border-indigo-200/70 text-slate-600 hover:border-violet-400 hover:text-violet-700 dark:border-indigo-400/20 dark:text-slate-300 dark:hover:border-violet-400 transition-colors cursor-pointer"
                  >
                    + {suggested}
                  </button>
                ))}
              </div>
              {errors.interests ? (
                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                  {errors.interests}
                </p>
              ) : null}
            </div>
          </fieldset>

          {/* Section 3: Target Domains & Career Goals */}
          <fieldset className="space-y-5">
            <legend className="text-sm font-semibold text-[#0B132B] dark:text-slate-100 font-display pb-2 border-b border-indigo-100 dark:border-indigo-400/15 w-full">
              03. Target Career Direction & Study Rhythm
            </legend>

            <div>
              <p className="text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-2">
                Preferred Career Domains <span className="text-rose-600">*</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {CAREER_DOMAINS.map((domain) => {
                  const selected = form.preferredCareerDomains.includes(domain);
                  return (
                    <button
                      key={domain}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleDomain(domain)}
                      className={`px-3.5 py-2.5 text-left text-xs font-medium rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-cyan-400 dark:bg-indigo-500/20 dark:text-cyan-200'
                          : 'border-indigo-100 text-slate-700 hover:border-indigo-300 dark:border-indigo-400/20 dark:text-slate-300 dark:hover:border-indigo-400/40'
                      }`}
                    >
                      {domain}
                    </button>
                  );
                })}
              </div>
              {errors.preferredCareerDomains ? (
                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                  {errors.preferredCareerDomains}
                </p>
              ) : null}
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label
                  htmlFor="profile-goals"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200"
                >
                  Career Goals <span className="text-rose-600">*</span>
                </label>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {form.careerGoals.length}/360
                </span>
              </div>
              <textarea
                id="profile-goals"
                name="careerGoals"
                rows={3}
                value={form.careerGoals}
                onChange={(e) => updateField('careerGoals', e.target.value)}
                placeholder="e.g., Explore careers in healthcare or science, or build skills for my first engineering or design internship."
                aria-invalid={Boolean(errors.careerGoals)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-indigo-200/80 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
              />
              {errors.careerGoals ? (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.careerGoals}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="profile-learning-style"
                  className="block text-sm font-medium text-[#0B132B] dark:text-slate-200 mb-1.5"
                >
                  Preferred Learning Style <span className="text-rose-600">*</span>
                </label>
                <select
                  id="profile-learning-style"
                  name="preferredLearningStyle"
                  value={form.preferredLearningStyle}
                  onChange={(e) =>
                    updateField(
                      'preferredLearningStyle',
                      e.target.value as LearningStyle | ''
                    )
                  }
                  aria-invalid={Boolean(errors.preferredLearningStyle)}
                  className="w-full h-10 px-3.5 text-sm rounded-xl bg-white border border-indigo-200/80 text-[#0B132B] focus:outline-none focus:border-indigo-500 dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
                >
                  <option value="">Select learning style...</option>
                  {LEARNING_STYLES.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
                {errors.preferredLearningStyle ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.preferredLearningStyle}
                  </p>
                ) : null}
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <label
                    htmlFor="profile-study-hours"
                    className="block text-sm font-medium text-[#0B132B] dark:text-slate-200"
                  >
                    Available Study Hours / Week{' '}
                    <span className="text-rose-600">*</span>
                  </label>
                  <span className="font-mono tabular-nums text-sm font-semibold text-indigo-700 dark:text-cyan-300">
                    {form.availableStudyHoursPerWeek} hrs
                  </span>
                </div>
                <input
                  id="profile-study-hours"
                  name="availableStudyHoursPerWeek"
                  type="number"
                  min={1}
                  max={60}
                  value={form.availableStudyHoursPerWeek}
                  onChange={(e) =>
                    updateField(
                      'availableStudyHoursPerWeek',
                      e.target.value === '' ? 0 : Number(e.target.value)
                    )
                  }
                  aria-invalid={Boolean(errors.availableStudyHoursPerWeek)}
                  className="w-full h-10 px-3.5 text-sm font-mono tabular-nums rounded-xl bg-white border border-indigo-200/80 text-[#0B132B] focus:outline-none focus:border-indigo-500 dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
                />
                {errors.availableStudyHoursPerWeek ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.availableStudyHoursPerWeek}
                  </p>
                ) : null}
              </div>
            </div>
          </fieldset>

          <div className="pt-4 border-t border-indigo-100/80 dark:border-indigo-400/15 flex flex-wrap items-center justify-end gap-3">
            <ActionButton
              variant="secondary"
              onClick={closeOnboarding}
              disabled={isSaving}
            >
              Cancel
            </ActionButton>
            <ActionButton type="submit" variant="primary" disabled={isSaving}>
              <Check className="w-4 h-4" />
              <span>
                {isSaving
                  ? 'Saving Profile...'
                  : isEditing
                  ? 'Save Profile Changes'
                  : 'Save My Profile'}
              </span>
            </ActionButton>
          </div>
        </form>
      </Panel>
    </motion.div>
  );
}
