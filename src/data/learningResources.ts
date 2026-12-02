import type {
  BroadCareerCategoryId,
  CareerDomainName,
  EducationStage,
  LearningResource,
} from '../types/domain';
import { inferBroadCategoryFromDomain } from './multiStreamCareers';

export interface MultiStreamLearningResource extends LearningResource {
  accessNote: string;
  broadCategories: Array<BroadCareerCategoryId | 'all'>;
}

/**
 * Curated directory of genuine, well-known public learning platforms across ALL career streams.
 * Links point strictly to canonical platform pages — never invented course URLs or fake pricing claims.
 */
export const FREE_LEARNING_PLATFORMS: readonly MultiStreamLearningResource[] = [
  {
    id: 'res_khan',
    title: 'Science, Biology, Math, Economics & Finance Foundations',
    platform: 'Khan Academy',
    url: 'https://www.khanacademy.org/',
    summary: 'Step-by-step lessons in biology, chemistry, physics, economics, finance, statistics, and computing.',
    skillTags: [
      'biology',
      'chemistry',
      'physics',
      'anatomy',
      'genetics',
      'medicine',
      'science',
      'statistics',
      'probability',
      'math',
      'finance',
      'financial',
      'accounting',
      'economics',
      'microeconomics',
      'macroeconomics',
      'quantitative',
      'experimentation',
      'environmental',
    ],
    free: true,
    accessNote: 'Open nonprofit learning platform',
    broadCategories: ['science', 'healthcare', 'commerce', 'engineering', 'technology'],
  },
  {
    id: 'res_openstax',
    title: 'Peer-Reviewed Open Textbooks (Science, Medicine, Business & Humanities)',
    platform: 'OpenStax (Rice University)',
    url: 'https://openstax.org/',
    summary: 'Open digital textbooks covering biology, psychology, anatomy, accounting, economics, sociology, and physics.',
    skillTags: [
      'biology',
      'anatomy',
      'physiology',
      'psychology',
      'chemistry',
      'physics',
      'accounting',
      'finance',
      'business',
      'economics',
      'marketing',
      'history',
      'civics',
      'law',
      'sociology',
      'research',
      'pharmacology',
    ],
    free: true,
    accessNote: 'Open educational textbooks',
    broadCategories: ['science', 'healthcare', 'commerce', 'arts', 'engineering'],
  },
  {
    id: 'res_mit_ocw',
    title: 'University Lectures & Study Materials Across Science, Engineering & Policy',
    platform: 'MIT OpenCourseWare',
    url: 'https://ocw.mit.edu/',
    summary: 'Open university lecture notes and problem sets in mechanical, civil, electrical engineering, biology, economics, and media.',
    skillTags: [
      'civil',
      'structural',
      'mechanical',
      'thermodynamics',
      'electrical',
      'circuits',
      'electronics',
      'robotics',
      'physics',
      'biology',
      'biotechnology',
      'economics',
      'policy',
      'architecture',
      'urban',
      'energy',
      'solar',
      'engineering',
      'research',
    ],
    free: true,
    accessNote: 'Open university courseware',
    broadCategories: ['science', 'engineering', 'commerce', 'arts', 'design', 'technology'],
  },
  {
    id: 'res_nptel',
    title: 'Engineering, Science, Management & Humanities Video Lectures',
    platform: 'NPTEL (IIT / IISc)',
    url: 'https://nptel.ac.in/',
    summary: 'Structured academic lectures covering civil, mechanical, electrical engineering, biotechnology, law, and management.',
    skillTags: [
      'civil',
      'mechanical',
      'electrical',
      'electronics',
      'cad',
      'structural',
      'biotechnology',
      'pharmacy',
      'pharmacology',
      'management',
      'law',
      'public administration',
      'architecture',
      'renewable',
      'engineering',
    ],
    free: true,
    accessNote: 'Open academic lecture library',
    broadCategories: ['engineering', 'science', 'healthcare', 'commerce', 'arts'],
  },
  {
    id: 'res_crashcourse',
    title: 'Visual Intro Series: Anatomy, Psychology, Economics, History & Film',
    platform: 'CrashCourse',
    url: 'https://thecrashcourse.com/',
    summary: 'Clear, beginner-friendly video series explaining anatomy, psychology, economics, government, literature, and film.',
    skillTags: [
      'anatomy',
      'psychology',
      'biology',
      'chemistry',
      'economics',
      'history',
      'government',
      'civics',
      'law',
      'journalism',
      'media',
      'film',
      'storytelling',
      'writing',
      'teaching',
      'education',
      'climate',
      'ecology',
    ],
    free: true,
    accessNote: 'Open educational video series',
    broadCategories: ['healthcare', 'science', 'arts', 'commerce', 'vocational'],
  },
  {
    id: 'res_tinkercad',
    title: '3D Design, Circuits & Electronics Interactive Playground',
    platform: 'Autodesk Tinkercad',
    url: 'https://www.tinkercad.com/',
    summary: 'Browser-based 3D CAD modeling and virtual electronics/Arduino circuit simulation for beginners.',
    skillTags: [
      'cad',
      '3d',
      'mechanical',
      'civil',
      'architecture',
      'circuits',
      'electronics',
      'robotics',
      'microcontroller',
      'arduino',
      'electrical',
      'prototyping',
      'structural',
    ],
    free: true,
    accessNote: 'Browser-based learning tool',
    broadCategories: ['engineering', 'design'],
  },
  {
    id: 'res_canva_school',
    title: 'Graphic Design, Visual Storytelling & Presentation Guides',
    platform: 'Canva Design School',
    url: 'https://www.canva.com/designschool/',
    summary: 'Practical visual tutorials covering typography, color theory, layout, branding, and video storytelling.',
    skillTags: [
      'graphic',
      'branding',
      'typography',
      'color',
      'layout',
      'poster',
      'visual',
      'marketing',
      'social media',
      'content',
      'storytelling',
      'video',
      'design',
      'communication',
    ],
    free: false,
    accessNote: 'Public design tutorials (platform offers free & paid tiers)',
    broadCategories: ['design', 'vocational', 'commerce', 'arts'],
  },
  {
    id: 'res_figma',
    title: 'UI/UX Design, Wireframing & Prototyping Guides',
    platform: 'Figma Learn',
    url: 'https://help.figma.com/',
    summary: 'Official beginner guides for wireframing, layouts, components, and interactive prototypes.',
    skillTags: [
      'figma',
      'design',
      'ux',
      'ui',
      'wireframing',
      'prototyping',
      'interaction',
      'design systems',
      'graphic',
      'portfolio',
    ],
    free: true,
    accessNote: 'Official public documentation',
    broadCategories: ['design', 'technology'],
  },
  {
    id: 'res_freecodecamp',
    title: 'Interactive Coding & Web Development Curriculum',
    platform: 'freeCodeCamp',
    url: 'https://www.freecodecamp.org/',
    summary: 'Hands-on interactive lessons for HTML, CSS, JavaScript, React, Python, SQL, and APIs.',
    skillTags: [
      'typescript',
      'javascript',
      'react',
      'css',
      'html',
      'backend',
      'api',
      'python',
      'sql',
      'algorithms',
      'data structures',
    ],
    free: true,
    accessNote: 'Open nonprofit coding curriculum',
    broadCategories: ['technology'],
  },
  {
    id: 'res_mdn',
    title: 'Web Development Guides & References',
    platform: 'MDN Web Docs',
    url: 'https://developer.mozilla.org/',
    summary: 'Clear guides for HTML, CSS, JavaScript, accessibility, and web APIs.',
    skillTags: ['css', 'accessibility', 'javascript', 'typescript', 'react', 'frontend', 'web'],
    free: true,
    accessNote: 'Open web reference',
    broadCategories: ['technology', 'design'],
  },
  {
    id: 'res_odin',
    title: 'Full-Stack Project-Based Track',
    platform: 'The Odin Project',
    url: 'https://www.theodinproject.com/',
    summary: 'Beginner-friendly step-by-step lessons and projects for building real websites and apps.',
    skillTags: ['git', 'javascript', 'react', 'backend', 'node', 'css', 'full-stack'],
    free: true,
    accessNote: 'Open community curriculum',
    broadCategories: ['technology'],
  },
  {
    id: 'res_cs50',
    title: 'CS50: Introduction to Computer Science, Python & AI',
    platform: 'Harvard CS50',
    url: 'https://cs50.harvard.edu/',
    summary: 'Accessible beginner lectures covering problem solving, Python, SQL, web apps, and AI basics.',
    skillTags: [
      'python',
      'algorithms',
      'data structures',
      'computer science',
      'ai',
      'sql',
      'programming',
      'software',
    ],
    free: true,
    accessNote: 'Open university course materials',
    broadCategories: ['technology'],
  },
  {
    id: 'res_kaggle',
    title: 'Short Hands-On Data, Python & ML Micro-Lessons',
    platform: 'Kaggle Learn',
    url: 'https://www.kaggle.com/learn',
    summary: 'Interactive notebooks for Python, Pandas, SQL, Data Visualization, and Machine Learning.',
    skillTags: [
      'python',
      'sql',
      'machine learning',
      'data',
      'statistics',
      'visualization',
      'pytorch',
      'nlp',
      'analytics',
    ],
    free: true,
    accessNote: 'Open interactive notebooks',
    broadCategories: ['technology', 'science', 'commerce'],
  },
  {
    id: 'res_sqlbolt',
    title: 'Interactive SQL Lessons in the Browser',
    platform: 'SQLBolt',
    url: 'https://sqlbolt.com/',
    summary: 'Learn SQL step by step with short interactive queries and exercises.',
    skillTags: ['sql', 'database', 'relational', 'data modeling', 'analytics'],
    free: true,
    accessNote: 'Open browser exercises',
    broadCategories: ['technology', 'commerce'],
  },
  {
    id: 'res_tryhackme',
    title: 'Beginner Cybersecurity Labs & Learning Paths',
    platform: 'TryHackMe',
    url: 'https://tryhackme.com/',
    summary: 'Guided hands-on security exercises covering Linux, networking, and web safety basics.',
    skillTags: ['security', 'cybersecurity', 'linux', 'networking', 'owasp', 'siem', 'cloud security'],
    free: false,
    accessNote: 'Public lab platform (has free & paid rooms)',
    broadCategories: ['technology'],
  },
  {
    id: 'res_mslearn',
    title: 'Cloud, DevOps, Data & Office Productivity Paths',
    platform: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/',
    summary: 'Structured learning modules on spreadsheets, data tools, cloud computing, Linux, and security.',
    skillTags: [
      'cloud',
      'devops',
      'docker',
      'kubernetes',
      'ci/cd',
      'terraform',
      'infrastructure',
      'linux',
      'security',
      'bi',
      'excel',
      'spreadsheet',
      'financial modeling',
    ],
    free: true,
    accessNote: 'Official public learning modules',
    broadCategories: ['technology', 'commerce'],
  },
  {
    id: 'res_roadmapsh',
    title: 'Visual Career & Skill Study Guides',
    platform: 'roadmap.sh',
    url: 'https://roadmap.sh/',
    summary: 'Community-maintained topic guides for software, data, AI, product, design, and security.',
    skillTags: [
      'product',
      'roadmapping',
      'discovery',
      'strategy',
      'system design',
      'architecture',
      'mobile',
      'devops',
      'ux',
    ],
    free: true,
    accessNote: 'Open community guides',
    broadCategories: ['technology', 'design'],
  },
  {
    id: 'res_github_skills',
    title: 'Interactive Git & GitHub Basics',
    platform: 'GitHub Skills',
    url: 'https://skills.github.com/',
    summary: 'Learn how to save work, track changes, and publish a beginner portfolio repository.',
    skillTags: ['git', 'github', 'version control', 'workflows', 'testing', 'ci/cd'],
    free: true,
    accessNote: 'Official interactive guides',
    broadCategories: ['technology'],
  },
  {
    id: 'res_purdue_owl',
    title: 'Writing, Research, Citation & Communication Guides',
    platform: 'Purdue OWL',
    url: 'https://owl.purdue.edu/',
    summary: 'Trusted writing guides for essays, research reports, journalism, legal writing, and resumes.',
    skillTags: [
      'writing',
      'research',
      'journalism',
      'editing',
      'legal',
      'law',
      'communication',
      'reporting',
      'resume',
      'policy',
      'teaching',
      'essay',
      'public speaking',
      'interviewing',
    ],
    free: true,
    accessNote: 'Open university writing lab',
    broadCategories: ['arts', 'vocational', 'science', 'commerce', 'healthcare'],
  },
  {
    id: 'res_who_open',
    title: 'Public Health, Nutrition & Global Healthcare Courses',
    platform: 'OpenWHO',
    url: 'https://openwho.org/',
    summary: 'Introductory public health, clinical safety, and community healthcare courses from the World Health Organization.',
    skillTags: [
      'health',
      'healthcare',
      'patient',
      'clinical',
      'medicine',
      'pharmacy',
      'physiotherapy',
      'public health',
      'nutrition',
      'fitness',
      'mental health',
      'counseling',
    ],
    free: true,
    accessNote: 'WHO public learning platform',
    broadCategories: ['healthcare', 'vocational'],
  },
];

export function getResourcesForSkill(
  skillName: string,
  domain?: CareerDomainName,
  broadCategory?: BroadCareerCategoryId
): MultiStreamLearningResource[] {
  const lower = skillName.toLowerCase();
  const domainLower = (domain ?? '').toLowerCase();
  const resolvedCategory =
    broadCategory ?? (domain ? inferBroadCategoryFromDomain(domain).broadCategory : undefined);

  const scored = FREE_LEARNING_PLATFORMS.map((res) => {
    let score = 0;
    if (resolvedCategory && res.broadCategories.includes(resolvedCategory)) {
      score += 2;
    }
    for (const tag of res.skillTags) {
      if (lower.includes(tag) || tag.includes(lower)) {
        score += 4;
      } else if (
        lower
          .split(/[\s,&/()-]+/)
          .filter((w) => w.length >= 3)
          .some((word) => tag.includes(word) || word.includes(tag))
      ) {
        score += 1.5;
      }
      if (domainLower && domainLower.includes(tag)) {
        score += 1;
      }
    }
    return { res, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    return scored.slice(0, 2).map((s) => s.res);
  }

  // Stream-aware fallback
  const categoryFallbacks = resolvedCategory
    ? FREE_LEARNING_PLATFORMS.filter((r) => r.broadCategories.includes(resolvedCategory))
    : [];
  if (categoryFallbacks.length > 0) {
    return categoryFallbacks.slice(0, 2);
  }
  return [FREE_LEARNING_PLATFORMS[0], FREE_LEARNING_PLATFORMS[1]];
}

export type OpportunityCategoryId =
  | 'Internships'
  | 'Scholarships'
  | 'Competitions'
  | 'Student Programs'
  | 'Entry-Level Jobs';

export interface OpportunityCategoryMeta {
  id: OpportunityCategoryId;
  label: string;
  tagline: string;
}

export const OPPORTUNITY_CATEGORIES: readonly OpportunityCategoryMeta[] = [
  {
    id: 'Internships',
    label: 'Internships',
    tagline: 'Short-term workplace & research experience across streams',
  },
  {
    id: 'Scholarships',
    label: 'Scholarships',
    tagline: 'Verified portals to search education grants & fellowships',
  },
  {
    id: 'Competitions',
    label: 'Competitions',
    tagline: 'Science fairs, design challenges, case contests & hackathons',
  },
  {
    id: 'Student Programs',
    label: 'Student Programs',
    tagline: 'Mentorship programs, summer schools & student benefits',
  },
  {
    id: 'Entry-Level Jobs',
    label: 'Entry-Level Jobs',
    tagline: 'Public job boards for graduates and first-time applicants',
  },
];

export interface OpportunitySearchPortal {
  id: string;
  name: string;
  category: OpportunityCategoryId;
  url: string;
  description: string;
  whatItOffers: string;
  whoCanApply: string;
  broadCategories: Array<BroadCareerCategoryId | 'all'>;
  educationStages: Array<EducationStage | 'all'>;
  workMode: 'Remote' | 'In-Person' | 'Both';
  listingType: 'Public Opportunity Platform';
  domains: Array<CareerDomainName | 'All'>;
}

/**
 * Genuine public platforms where students can search for real internships, scholarships,
 * competitions, student programs, and entry-level roles.
 * Never fabricates individual company openings, salaries, or fake deadlines.
 */
export const REAL_OPPORTUNITY_PORTALS: readonly OpportunitySearchPortal[] = [
  // 1. Internships
  {
    id: 'portal_internshala',
    name: 'Internshala',
    category: 'Internships',
    url: 'https://internshala.com/',
    description: 'Search student internships across business, design, media, science, engineering, and technology.',
    whatItOffers: 'Student internships with remote and in-office filters across many fields.',
    whoCanApply: 'College students, recent graduates, and motivated high school learners.',
    broadCategories: ['all'],
    educationStages: ['intermediate', 'college', 'graduate'],
    workMode: 'Both',
    listingType: 'Public Opportunity Platform',
    domains: ['All'],
  },
  {
    id: 'portal_linkedin_internships',
    name: 'LinkedIn Student Internships',
    category: 'Internships',
    url: 'https://www.linkedin.com/jobs/',
    description: 'Filter real internship listings by field, city, remote availability, and entry level.',
    whatItOffers: 'Company internships in healthcare, finance, law, architecture, engineering, and tech.',
    whoCanApply: 'College students and early-career graduates.',
    broadCategories: ['all'],
    educationStages: ['college', 'graduate'],
    workMode: 'Both',
    listingType: 'Public Opportunity Platform',
    domains: ['All'],
  },
  {
    id: 'portal_forage',
    name: 'The Forage Virtual Experience Programs',
    category: 'Internships',
    url: 'https://www.theforage.com/',
    description: 'Short, self-paced virtual job simulations created by real law, finance, consulting, healthcare, and tech organizations.',
    whatItOffers: 'Realistic workplace practice tasks in law, accounting, marketing, engineering, and software.',
    whoCanApply: 'High school, college, and graduate students exploring careers.',
    broadCategories: ['commerce', 'arts', 'engineering', 'technology', 'healthcare'],
    educationStages: ['class10', 'intermediate', 'college', 'graduate'],
    workMode: 'Remote',
    listingType: 'Public Opportunity Platform',
    domains: ['All'],
  },
  // 2. Scholarships
  {
    id: 'portal_nsp',
    name: 'National Scholarship Portal (India)',
    category: 'Scholarships',
    url: 'https://scholarships.gov.in/',
    description: 'Official government portal for school, intermediate, college, and postgraduate scholarship schemes.',
    whatItOffers: 'Central and state education scholarship search and official application links.',
    whoCanApply: 'Class 9–12, undergraduate, and postgraduate students (eligibility varies by scheme).',
    broadCategories: ['all'],
    educationStages: ['class10', 'intermediate', 'college', 'graduate'],
    workMode: 'Remote',
    listingType: 'Public Opportunity Platform',
    domains: ['All'],
  },
  {
    id: 'portal_scholarships_com',
    name: 'Scholarships.com Directory',
    category: 'Scholarships',
    url: 'https://www.scholarships.com/',
    description: 'Public searchable directory of academic, arts, science, and community scholarships.',
    whatItOffers: 'Category-based scholarship discovery by major, grade level, and interests.',
    whoCanApply: 'High school, college, and graduate students.',
    broadCategories: ['all'],
    educationStages: ['class10', 'intermediate', 'college', 'graduate'],
    workMode: 'Remote',
    listingType: 'Public Opportunity Platform',
    domains: ['All'],
  },
  {
    id: 'portal_buddy4study',
    name: 'Buddy4Study Scholarship Finder',
    category: 'Scholarships',
    url: 'https://www.buddy4study.com/',
    description: 'Search merit and need-based scholarships for school students, medical, commerce, arts, and engineering learners.',
    whatItOffers: 'Curated scholarship listings with official eligibility summaries.',
    whoCanApply: 'Class 9–12, college, and graduate students.',
    broadCategories: ['all'],
    educationStages: ['class10', 'intermediate', 'college', 'graduate'],
    workMode: 'Remote',
    listingType: 'Public Opportunity Platform',
    domains: ['All'],
  },
  // 3. Competitions
  {
    id: 'portal_unstop',
    name: 'Unstop Competitions & Case Challenges',
    category: 'Competitions',
    url: 'https://unstop.com/',
    description: 'Discover business case studies, quizzes, design challenges, engineering contests, and hackathons.',
    whatItOffers: 'Student competitions across business, finance, design, arts, core engineering, and tech.',
    whoCanApply: 'High school, undergraduate, and postgraduate students.',
    broadCategories: ['commerce', 'design', 'engineering', 'technology', 'arts'],
    educationStages: ['intermediate', 'college', 'graduate'],
    workMode: 'Both',
    listingType: 'Public Opportunity Platform',
    domains: ['All'],
  },
  {
    id: 'portal_society_for_science',
    name: 'Society for Science (ISEF & STEM Fairs)',
    category: 'Competitions',
    url: 'https://www.societyforscience.org/',
    description: 'Explore regional and international science and engineering research fairs for students.',
    whatItOffers: 'Science project guidelines, research fairs, and student STEM competitions.',
    whoCanApply: 'Middle school and high school students (Class 9–12).',
    broadCategories: ['science', 'healthcare', 'engineering'],
    educationStages: ['class10', 'intermediate'],
    workMode: 'In-Person',
    listingType: 'Public Opportunity Platform',
    domains: ['Science & Research', 'Medicine & Healthcare', 'Civil & Core Engineering'],
  },
  {
    id: 'portal_mlh',
    name: 'Major League Hacking (MLH)',
    category: 'Competitions',
    url: 'https://mlh.io/',
    description: 'Beginner-friendly student hackathons where you build and present a project over a weekend.',
    whatItOffers: 'Weekend team build events with mentors and beginner tracks.',
    whoCanApply: 'High school and college students.',
    broadCategories: ['technology', 'design'],
    educationStages: ['intermediate', 'college'],
    workMode: 'Both',
    listingType: 'Public Opportunity Platform',
    domains: ['Software Engineering', 'AI & Machine Learning', 'UX & Product Design', 'Product Management'],
  },
  {
    id: 'portal_kaggle_comp',
    name: 'Kaggle Competitions',
    category: 'Competitions',
    url: 'https://www.kaggle.com/competitions',
    description: 'Practice solving real data science, science research, and analytics challenges.',
    whatItOffers: 'Public datasets and graded practice competitions for beginners and advanced learners.',
    whoCanApply: 'Any student learning data analysis, science, finance, or machine learning.',
    broadCategories: ['technology', 'science', 'commerce'],
    educationStages: ['intermediate', 'college', 'graduate'],
    workMode: 'Remote',
    listingType: 'Public Opportunity Platform',
    domains: ['AI & Machine Learning', 'Data Science & Analytics', 'FinTech & Quantitative', 'Science & Research'],
  },
  // 4. Student Programs
  {
    id: 'portal_github_edu',
    name: 'GitHub Student Developer Pack',
    category: 'Student Programs',
    url: 'https://education.github.com/pack',
    description: 'Student access to design tools, cloud learning resources, domains, and portfolio hosting.',
    whatItOffers: 'Verified student benefits for building websites, designs, and coding projects.',
    whoCanApply: 'Students aged 13+ enrolled in a school or college.',
    broadCategories: ['technology', 'design', 'engineering'],
    educationStages: ['class10', 'intermediate', 'college', 'graduate'],
    workMode: 'Remote',
    listingType: 'Public Opportunity Platform',
    domains: ['Software Engineering', 'AI & Machine Learning', 'Cloud & DevOps', 'Cybersecurity', 'Data Science & Analytics', 'UX & Product Design'],
  },
  {
    id: 'portal_gsoc',
    name: 'Google Summer of Code',
    category: 'Student Programs',
    url: 'https://summerofcode.withgoogle.com/',
    description: 'Global mentorship program connecting beginners with open-source science, research, and software organizations.',
    whatItOffers: 'Mentored remote project experience with real-world organizations.',
    whoCanApply: 'College students and new open-source contributors (18+).',
    broadCategories: ['technology', 'science'],
    educationStages: ['college', 'graduate'],
    workMode: 'Remote',
    listingType: 'Public Opportunity Platform',
    domains: ['Software Engineering', 'AI & Machine Learning', 'Cloud & DevOps', 'Cybersecurity', 'Science & Research'],
  },
  {
    id: 'portal_unesco_youth',
    name: 'UN Volunteers & Youth Opportunities',
    category: 'Student Programs',
    url: 'https://www.unv.org/',
    description: 'Explore community, policy, education, climate, and public-service volunteering programs.',
    whatItOffers: 'Online and onsite volunteering across education, health awareness, law, media, and climate.',
    whoCanApply: 'Youth, college students, and young graduates.',
    broadCategories: ['arts', 'healthcare', 'science', 'vocational'],
    educationStages: ['college', 'graduate'],
    workMode: 'Both',
    listingType: 'Public Opportunity Platform',
    domains: ['Arts, Humanities & Law', 'Medicine & Healthcare', 'Science & Research', 'Media, Education & Vocational'],
  },
  // 5. Entry-Level Jobs
  {
    id: 'portal_indeed',
    name: 'Indeed Entry-Level Search',
    category: 'Entry-Level Jobs',
    url: 'https://www.indeed.com/',
    description: 'Search real entry-level jobs across healthcare, finance, civil engineering, design, education, and tech.',
    whatItOffers: 'Broad public job search with location, remote, and fresher filters.',
    whoCanApply: 'Graduates, diploma holders, and skill-certified beginners.',
    broadCategories: ['all'],
    educationStages: ['college', 'graduate'],
    workMode: 'Both',
    listingType: 'Public Opportunity Platform',
    domains: ['All'],
  },
  {
    id: 'portal_ncs',
    name: 'National Career Service (NCS)',
    category: 'Entry-Level Jobs',
    url: 'https://www.ncs.gov.in/',
    description: 'Public career and employment portal listing government, vocational, and private-sector opportunities.',
    whatItOffers: 'Job search, vocational skill programs, and career counseling directories.',
    whoCanApply: 'School pass-outs, diploma learners, college graduates, and job seekers.',
    broadCategories: ['all'],
    educationStages: ['intermediate', 'college', 'graduate'],
    workMode: 'Both',
    listingType: 'Public Opportunity Platform',
    domains: ['All'],
  },
  {
    id: 'portal_behance_jobs',
    name: 'Behance Creative & Design Jobs',
    category: 'Entry-Level Jobs',
    url: 'https://www.behance.net/joblist',
    description: 'Explore junior creative roles in graphic design, architecture, UX, film, and brand media.',
    whatItOffers: 'Portfolio-first creative and media job listings worldwide.',
    whoCanApply: 'Design students, creative graduates, and self-taught portfolio builders.',
    broadCategories: ['design', 'vocational'],
    educationStages: ['college', 'graduate'],
    workMode: 'Both',
    listingType: 'Public Opportunity Platform',
    domains: ['UX & Product Design', 'Design & Creative Fields', 'Media, Education & Vocational'],
  },
];

export interface OpportunityPortalFilters {
  category?: OpportunityCategoryId | 'All';
  broadCategory?: BroadCareerCategoryId | 'all';
  educationStage?: EducationStage | 'all';
  workMode?: 'All' | 'Remote' | 'In-Person';
}

export function filterOpportunityPortals(
  filters: OpportunityPortalFilters
): OpportunitySearchPortal[] {
  return REAL_OPPORTUNITY_PORTALS.filter((portal) => {
    if (filters.category && filters.category !== 'All' && portal.category !== filters.category) {
      return false;
    }
    if (
      filters.broadCategory &&
      filters.broadCategory !== 'all' &&
      !portal.broadCategories.includes('all') &&
      !portal.broadCategories.includes(filters.broadCategory)
    ) {
      return false;
    }
    if (
      filters.educationStage &&
      filters.educationStage !== 'all' &&
      !portal.educationStages.includes('all') &&
      !portal.educationStages.includes(filters.educationStage)
    ) {
      return false;
    }
    if (filters.workMode && filters.workMode !== 'All') {
      if (portal.workMode !== 'Both' && portal.workMode !== filters.workMode) {
        return false;
      }
    }
    return true;
  });
}

export function getPortalsForDomain(domain?: CareerDomainName): OpportunitySearchPortal[] {
  if (!domain) return [...REAL_OPPORTUNITY_PORTALS];
  const { broadCategory } = inferBroadCategoryFromDomain(domain);
  return REAL_OPPORTUNITY_PORTALS.filter(
    (p) =>
      p.domains.includes('All') ||
      p.domains.includes(domain) ||
      p.broadCategories.includes('all') ||
      p.broadCategories.includes(broadCategory)
  );
}
