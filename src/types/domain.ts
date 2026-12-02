export type NavigationModuleId =
  | 'overview'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'build'
  | 'launchpad'
  | 'saved'
  | 'settings';

export type AcademicYear =
  | 'High School (Class 9–10)'
  | 'High School (Class 11–12)'
  | 'Freshman (Year 1)'
  | 'Sophomore (Year 2)'
  | 'Junior (Year 3)'
  | 'Senior (Year 4)'
  | 'Graduate / Masters'
  | 'Final Year / Recent Grad';

export type LearningStyle =
  | 'Project-Based Building'
  | 'Structured Video & Courses'
  | 'Interactive Reading & Docs'
  | 'Mentorship & Peer Study';

export type SkillCategory =
  | 'Technical'
  | 'Engineering'
  | 'Data & AI'
  | 'Product & Design'
  | 'Foundations';

export type ProficiencyLevel = 'Beginner' | 'Developing' | 'Proficient' | 'Advanced';

export interface StudentProfile {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  college: string;
  degree: string;
  academicYear: AcademicYear | '';
  currentSkills: string[];
  interests: string[];
  preferredCareerDomains: string[];
  careerGoals: string;
  preferredLearningStyle: LearningStyle | '';
  availableStudyHoursPerWeek: number;
  location: string;
  onboardingCompleted: boolean;
  profileReminderDismissed?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUserAccount {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface StudentProfileInput {
  name: string;
  college: string;
  degree: string;
  academicYear: AcademicYear | '';
  currentSkills: string[];
  interests: string[];
  preferredCareerDomains: string[];
  careerGoals: string;
  preferredLearningStyle: LearningStyle | '';
  availableStudyHoursPerWeek: number;
  location: string;
}

export interface ProfileValidationErrors {
  name?: string;
  college?: string;
  degree?: string;
  academicYear?: string;
  currentSkills?: string;
  interests?: string;
  preferredCareerDomains?: string;
  careerGoals?: string;
  preferredLearningStyle?: string;
  availableStudyHoursPerWeek?: string;
  location?: string;
}

export interface CareerGoal {
  id: string;
  studentId: string;
  title: string;
  targetDomain: string;
  targetCareerId?: string;
  targetCareerTitle?: string;
  targetTimelineMonths: number;
  status: 'draft' | 'active' | 'achieved';
  priority: 'primary' | 'secondary';
  createdAt: string;
  updatedAt: string;
}

export interface Skill {
  id: string;
  studentId: string;
  name: string;
  category: SkillCategory;
  proficiency: number; // 0-100
  level: ProficiencyLevel;
  source:
    | 'onboarding'
    | 'learning-module'
    | 'project-verified'
    | 'illustrative'
    | 'discover-gap';
  targetProficiency?: number;
  targetCareerId?: string;
  lastUpdatedAt: string;
}

export interface LearningResource {
  id: string;
  title: string;
  platform: string;
  url: string;
  summary: string;
  skillTags: string[];
  free: boolean;
}

export interface RoadmapTask {
  id: string;
  title: string;
  completed: boolean;
  linkedSkillName?: string;
}

export interface RoadmapMilestone {
  id: string;
  roadmapId: string;
  order: number;
  title: string;
  phaseLabel: string;
  summary: string;
  estimatedWeeks: number;
  status: 'upcoming' | 'in-progress' | 'completed';
  linkedSkillNames: string[];
  tasks?: RoadmapTask[];
  resources?: LearningResource[];
}

export interface CareerRoadmap {
  id: string;
  studentId: string;
  goalId: string;
  targetCareerId?: string;
  targetCareerTitle?: string;
  title: string;
  isPersonalized: boolean;
  generationState: 'awaiting-generation' | 'generated';
  completionPercent: number;
  milestones: RoadmapMilestone[];
  updatedAt: string;
}

export interface LearningProgress {
  id: string;
  studentId: string;
  skillId: string;
  skillName?: string;
  moduleTitle: string;
  platform?: string;
  resourceUrl?: string;
  hoursLogged: number;
  targetHours: number;
  completionPercent: number;
  completed?: boolean;
  lastStudiedAt: string;
}

export interface Project {
  id: string;
  studentId: string;
  title: string;
  summary: string;
  expectedOutcome?: string;
  status: 'planned' | 'in-progress' | 'published';
  difficulty?: 'Beginner' | 'Intermediate';
  careerId?: string;
  linkedSkillIds: string[];
  skillsUsed?: string[];
  repositoryUrl?: string;
  liveUrl?: string;
  updatedAt: string;
}

export interface Opportunity {
  id: string;
  studentId: string;
  title: string;
  organization: string;
  type: 'Hackathon' | 'Fellowship' | 'Research' | 'Competition' | 'Internship';
  deadline: string;
  saved: boolean;
  domain: string;
}

export interface ProfessionalProfile {
  id: string;
  studentId: string;
  headline: string;
  summary?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  resumeReadyPercent: number;
  portfolioPublished: boolean;
  linkedinConnected: boolean;
  githubConnected: boolean;
  updatedAt: string;
}

export interface JobApplication {
  id: string;
  studentId: string;
  opportunityId?: string;
  company: string;
  roleTitle: string;
  type?: 'Internship' | 'Job' | 'Competition' | 'Scholarship';
  stage: 'saved' | 'applied' | 'interview' | 'offer' | 'archived';
  url?: string;
  notes?: string;
  appliedAt?: string;
  updatedAt: string;
}

export interface CareerRecommendation {
  id: string;
  studentId: string;
  title: string;
  rationale: string;
  impactLabel: string;
  actionLabel: string;
  actionType: 'open-onboarding' | 'edit-profile' | 'navigate-module';
  targetModule?: NavigationModuleId;
  priority: 'high' | 'medium' | 'low';
  source: 'system-rule' | 'ai-agent';
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  studentId: string;
  category:
    | 'profile'
    | 'skill'
    | 'roadmap'
    | 'project'
    | 'opportunity'
    | 'discover';
  title: string;
  detail: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  actionModule?: NavigationModuleId;
  openOnboarding?: boolean;
}

export interface ReadinessFactor {
  id: string;
  label: string;
  score: number; // 0-100
  weightPercent: number;
  detail: string;
}

export interface CareerReadinessBreakdown {
  overallScore: number;
  isIllustrativeBaseline: boolean;
  statusLabel: string;
  summary: string;
  factors: ReadinessFactor[];
}

export interface CareerTwinSkillMatch {
  skillName: string;
  requiredLevel: number;
  currentLevel: number;
  status: 'matched' | 'developing' | 'gap';
}

export interface CareerTwinComparison {
  targetCareerId?: string;
  targetRoleTitle: string;
  targetDomain: string;
  alignmentPercent: number;
  isIllustrativeBaseline: boolean;
  currentSkillsCount: number;
  matchedSkills: CareerTwinSkillMatch[];
  skillGaps: CareerTwinSkillMatch[];
  readinessNote: string;
}

export interface WeeklyTrajectoryPoint {
  week: string;
  plannedHours: number;
  benchmarkHours: number;
}

export type BroadCareerCategoryId =
  | 'science'
  | 'healthcare'
  | 'commerce'
  | 'arts'
  | 'design'
  | 'engineering'
  | 'technology'
  | 'vocational';

export type EducationStage = 'class10' | 'intermediate' | 'college' | 'graduate';

export type CareerDomainName =
  | 'Software Engineering'
  | 'AI & Machine Learning'
  | 'Data Science & Analytics'
  | 'Product Management'
  | 'Cloud & DevOps'
  | 'Cybersecurity'
  | 'UX & Product Design'
  | 'FinTech & Quantitative'
  | 'Science & Research'
  | 'Medicine & Healthcare'
  | 'Commerce, Finance & Business'
  | 'Arts, Humanities & Law'
  | 'Civil & Core Engineering'
  | 'Design & Creative Fields'
  | 'Media, Education & Vocational';

export type EntryBarrierLevel = 'Accessible' | 'Moderate' | 'Competitive' | 'High';

export type SkillGapSeverity =
  | 'Critical'
  | 'High priority'
  | 'Moderate'
  | 'Already aligned';

export interface CareerSkillRequirement {
  name: string;
  aliases: string[];
  targetProficiency: number;
  importance: 'critical' | 'high' | 'supporting';
  whyItMatters: string;
  suggestedLearningActivity: string;
  suggestedPortfolioProject: string;
}

export interface CareerProgressionStep {
  level: string;
  title: string;
  typicalExperience: string;
  focus: string;
}

export interface CareerMarketContext {
  demandLevel: 'Very High' | 'High' | 'Steady-High' | 'Selective-High';
  demandSummary: string;
  entryBarrier: EntryBarrierLevel;
  typicalBeginnerBarriers: string[];
  commonEntryRequirements: string[];
  emergingTechnologies: string[];
  datasetLabel: 'Curated CareerOS Reference Dataset (Non-Live Estimate)';
}

export interface CareerCatalogEntry {
  id: string;
  title: string;
  domain: CareerDomainName;
  broadCategory?: BroadCareerCategoryId;
  subArea?: string;
  usefulSubjects?: string[];
  relatedCareerIds?: string[];
  shortDescription: string;
  roleDescription: string;
  dayToDayResponsibilities: string[];
  requiredTechnicalSkills: CareerSkillRequirement[];
  requiredSoftSkills: string[];
  beginnerEntryRequirements: string[];
  suggestedBeginnerProjects: Array<{
    title: string;
    scope: string;
    skillsPracticed: string[];
  }>;
  careerProgression: CareerProgressionStep[];
  relevantDegrees: string[];
  adjacentDegrees: string[];
  interestKeywords: string[];
  goalKeywords: string[];
  recommendedWeeklyHours: number;
  estimatedRampWeeks: number;
  bestLearningStyles: LearningStyle[];
  marketContext: CareerMarketContext;
}

export interface CareerScoreDimensions {
  skillAlignment: number; // weight 35%
  interestAlignment: number; // weight 25%
  academicAlignment: number; // weight 15%
  careerGoalAlignment: number; // weight 15%
  learningCapacityAlignment: number; // weight 10%
}

export interface CareerGapItem {
  skillName: string;
  severity: SkillGapSeverity;
  currentProficiency: number;
  targetProficiency: number;
  whyItMatters: string;
  suggestedLearningActivity: string;
  suggestedPortfolioProject: string;
}

export interface CareerCompatibilityEvaluation {
  career: CareerCatalogEntry;
  overallScore: number; // 0-100
  dimensions: CareerScoreDimensions;
  matchingStrengths: string[];
  missingRequirements: string[];
  gapAnalysis: CareerGapItem[];
  criticalGapCount: number;
  missingSkillCount: number;
  explanation: string;
  confidenceLevel: 'Low' | 'Medium' | 'High';
  dataCompletenessPercent: number;
  isIllustrativeBaseline: boolean;
  estimatedLearningWeeks: number;
}

export interface DiscoverState {
  primaryCareerId: string | null;
  savedCareerIds: string[];
  comparedCareerIds: string[];
  viewedCareerIds: string[];
  transferredGapCareerId: string | null;
  transferredGapSkills: string[];
  lastUpdatedAt: string;
}

export type ResumeTemplateId = 'classic' | 'modern' | 'minimal';

export type ResumeSectionId =
  | 'summary'
  | 'education'
  | 'skills'
  | 'projects'
  | 'achievements'
  | 'certifications'
  | 'extracurriculars'
  | 'experience';

export interface ResumeEducationItem {
  id: string;
  institution: string;
  qualification: string;
  year: string;
  details?: string;
}

export interface ResumeProjectItem {
  id: string;
  title: string;
  category: 'Academic' | 'Personal';
  description: string;
  skills?: string;
  link?: string;
}

export interface ResumeExperienceItem {
  id: string;
  role: string;
  organization: string;
  duration: string;
  description: string;
}

export interface ResumeData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  education: ResumeEducationItem[];
  skills: string[];
  projects: ResumeProjectItem[];
  achievements: string[];
  certifications: string[];
  extracurriculars: string[];
  experience: ResumeExperienceItem[];
  templateId: ResumeTemplateId;
  sectionOrder: ResumeSectionId[];
  updatedAt: string;
}

export type InterviewQuestionType = 'open-ended' | 'multiple-choice';

export type InterviewFocusType =
  | 'Conceptual & Basics'
  | 'Scenario & Problem Solving'
  | 'Behavioral & Communication'
  | 'Quick Multiple-Choice Check';

export type InterviewDifficulty = 'Beginner' | 'Intermediate';

export interface InterviewPracticeQuestion {
  id: string;
  careerTitle: string;
  domain: string;
  educationLevel: string;
  focusType: InterviewFocusType;
  difficulty: InterviewDifficulty;
  questionType: InterviewQuestionType;
  prompt: string;
  hint?: string;
  options?: string[];
  correctOptionIndex?: number;
  keyPointsExpected?: string[];
}

export interface InterviewAnswerFeedback {
  isObjective: boolean;
  isCorrect?: boolean;
  scoreLabel: string;
  scoreValue?: number;
  scoreMax?: number;
  summary: string;
  whatWentWell: string[];
  whatToImprove: string[];
  modelAnswer: string;
  disclaimer?: string;
}

export interface WorkspaceState {
  schemaVersion: number;
  studentProfile: StudentProfile;
  careerGoals: CareerGoal[];
  skills: Skill[];
  roadmap: CareerRoadmap;
  archivedRoadmaps?: Record<string, CareerRoadmap>;
  learningProgress: LearningProgress[];
  projects: Project[];
  opportunities: Opportunity[];
  professionalProfile: ProfessionalProfile;
  resumeData?: ResumeData;
  jobApplications: JobApplication[];
  recommendations: CareerRecommendation[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  discoveryState: DiscoverState;
  storageProvider: 'local-api' | 'local-browser' | 'firestore';
  lastSyncedAt: string;
}

export interface SystemReadinessStatus {
  backendConnected: boolean;
  storageMode: 'local-development' | 'firestore';
  firebaseConfigured: boolean;
  geminiConfigured: boolean;
  phase: string;
}
