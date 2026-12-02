export type NavigationModuleId =
  | 'overview'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'build'
  | 'opportunities'
  | 'identity'
  | 'jobs'
  | 'agent'
  | 'settings';

export type AcademicYear =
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
  createdAt: string;
  updatedAt: string;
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
  source: 'onboarding' | 'learning-module' | 'project-verified' | 'illustrative';
  lastUpdatedAt: string;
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
}

export interface CareerRoadmap {
  id: string;
  studentId: string;
  goalId: string;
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
  moduleTitle: string;
  hoursLogged: number;
  targetHours: number;
  completionPercent: number;
  lastStudiedAt: string;
}

export interface Project {
  id: string;
  studentId: string;
  title: string;
  summary: string;
  status: 'planned' | 'in-progress' | 'published';
  linkedSkillIds: string[];
  repositoryUrl?: string;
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
  stage: 'saved' | 'applied' | 'interview' | 'offer' | 'archived';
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
  category: 'profile' | 'skill' | 'roadmap' | 'project' | 'opportunity';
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

export interface WorkspaceState {
  schemaVersion: number;
  studentProfile: StudentProfile;
  careerGoals: CareerGoal[];
  skills: Skill[];
  roadmap: CareerRoadmap;
  learningProgress: LearningProgress[];
  projects: Project[];
  opportunities: Opportunity[];
  professionalProfile: ProfessionalProfile;
  jobApplications: JobApplication[];
  recommendations: CareerRecommendation[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  storageProvider: 'local-api' | 'local-browser' | 'firestore';
  lastSyncedAt: string;
}

export interface SystemReadinessStatus {
  backendConnected: boolean;
  storageMode: 'local-development' | 'firestore';
  firebaseConfigured: boolean;
  geminiConfigured: boolean;
  phase: 'Phase 1 — Foundation';
}
