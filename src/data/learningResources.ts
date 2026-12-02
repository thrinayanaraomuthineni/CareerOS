import type { CareerDomainName, LearningResource } from '../types/domain';

/**
 * Curated directory of genuine, well-known free learning platforms.
 * Links point strictly to real top-level or canonical platform pages—never invented course URLs.
 */
export const FREE_LEARNING_PLATFORMS: readonly LearningResource[] = [
  {
    id: 'res_freecodecamp',
    title: 'Interactive Coding & Web Development Curriculum',
    platform: 'freeCodeCamp',
    url: 'https://www.freecodecamp.org/',
    summary: 'Free hands-on lessons for HTML, CSS, JavaScript, React, Python, SQL, and APIs.',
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
  },
  {
    id: 'res_mdn',
    title: 'Web Development Guides & References',
    platform: 'MDN Web Docs',
    url: 'https://developer.mozilla.org/',
    summary: 'Clear guides for HTML, CSS, JavaScript, accessibility, and web APIs.',
    skillTags: ['css', 'accessibility', 'javascript', 'typescript', 'react', 'frontend', 'web'],
    free: true,
  },
  {
    id: 'res_odin',
    title: 'Full-Stack Project-Based Track',
    platform: 'The Odin Project',
    url: 'https://www.theodinproject.com/',
    summary: 'Beginner-friendly step-by-step lessons and projects for building real websites and apps.',
    skillTags: ['git', 'javascript', 'react', 'backend', 'node', 'css', 'full-stack'],
    free: true,
  },
  {
    id: 'res_cs50',
    title: 'CS50: Introduction to Computer Science & Python',
    platform: 'Harvard CS50',
    url: 'https://cs50.harvard.edu/',
    summary: 'World-famous beginner courses covering programming, problem solving, Python, SQL, and AI.',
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
  },
  {
    id: 'res_kaggle',
    title: 'Short Hands-On Data, Python & ML Micro-Lessons',
    platform: 'Kaggle Learn',
    url: 'https://www.kaggle.com/learn',
    summary: 'Free interactive notebooks for Python, Pandas, SQL, Data Visualization, and Machine Learning.',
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
  },
  {
    id: 'res_sqlbolt',
    title: 'Interactive SQL Lessons in the Browser',
    platform: 'SQLBolt',
    url: 'https://sqlbolt.com/',
    summary: 'Learn SQL step by step with short interactive queries and exercises.',
    skillTags: ['sql', 'database', 'relational', 'data modeling', 'analytics'],
    free: true,
  },
  {
    id: 'res_khan',
    title: 'Math, Statistics, Economics & Computing Basics',
    platform: 'Khan Academy',
    url: 'https://www.khanacademy.org/',
    summary: 'Simple, beginner-friendly lessons for probability, statistics, finance, and computer science.',
    skillTags: [
      'statistics',
      'probability',
      'math',
      'finance',
      'financial',
      'quantitative',
      'economics',
      'experimentation',
    ],
    free: true,
  },
  {
    id: 'res_figma',
    title: 'UI/UX Design & Prototyping Guides',
    platform: 'Figma Learn',
    url: 'https://help.figma.com/',
    summary: 'Official beginner guides for wireframing, Auto Layout, components, and prototypes.',
    skillTags: [
      'figma',
      'design',
      'ux',
      'ui',
      'wireframing',
      'prototyping',
      'interaction',
      'design systems',
    ],
    free: true,
  },
  {
    id: 'res_tryhackme',
    title: 'Beginner Cybersecurity Labs & Learning Paths',
    platform: 'TryHackMe',
    url: 'https://tryhackme.com/',
    summary: 'Guided hands-on security exercises covering Linux, networking, and web safety basics.',
    skillTags: ['security', 'cybersecurity', 'linux', 'networking', 'owasp', 'siem', 'cloud security'],
    free: true,
  },
  {
    id: 'res_mslearn',
    title: 'Cloud, DevOps, Data & Security Learning Paths',
    platform: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/',
    summary: 'Free structured modules on cloud computing, Linux, containers, Git, and data tools.',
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
    ],
    free: true,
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
      'research',
    ],
    free: true,
  },
  {
    id: 'res_github_skills',
    title: 'Interactive Git & GitHub Basics',
    platform: 'GitHub Skills',
    url: 'https://skills.github.com/',
    summary: 'Learn how to save code, track changes, and publish your first portfolio repository.',
    skillTags: ['git', 'github', 'version control', 'workflows', 'testing', 'ci/cd'],
    free: true,
  },
];

export function getResourcesForSkill(
  skillName: string,
  domain?: CareerDomainName
): LearningResource[] {
  const lower = skillName.toLowerCase();
  const domainLower = (domain ?? '').toLowerCase();

  const scored = FREE_LEARNING_PLATFORMS.map((res) => {
    let score = 0;
    for (const tag of res.skillTags) {
      if (lower.includes(tag) || tag.includes(lower)) {
        score += 3;
      } else if (
        lower
          .split(/[\s,&/()-]+/)
          .filter((w) => w.length >= 3)
          .some((word) => tag.includes(word) || word.includes(tag))
      ) {
        score += 1;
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

  return [FREE_LEARNING_PLATFORMS[0], FREE_LEARNING_PLATFORMS[10]];
}

export interface OpportunitySearchPortal {
  id: string;
  name: string;
  category: 'Internships & Jobs' | 'Competitions & Practice' | 'Student Perks & Programs';
  url: string;
  description: string;
  domains: Array<CareerDomainName | 'All'>;
}

/**
 * Genuine public platforms where students can search for real internships, competitions, and student programs.
 * Never fabricates individual company openings, salaries, or fake deadlines.
 */
export const REAL_OPPORTUNITY_PORTALS: readonly OpportunitySearchPortal[] = [
  {
    id: 'portal_linkedin',
    name: 'LinkedIn Jobs & Internships',
    category: 'Internships & Jobs',
    url: 'https://www.linkedin.com/jobs/',
    description: 'Search entry-level roles, student internships, and filter by location or remote work.',
    domains: ['All'],
  },
  {
    id: 'portal_internshala',
    name: 'Internshala',
    category: 'Internships & Jobs',
    url: 'https://internshala.com/',
    description: 'Popular student platform for beginner internships in tech, design, analytics, and business.',
    domains: ['All'],
  },
  {
    id: 'portal_github_edu',
    name: 'GitHub Student Developer Pack',
    category: 'Student Perks & Programs',
    url: 'https://education.github.com/pack',
    description: 'Free developer tools, cloud credits, and learning access for verified students.',
    domains: ['Software Engineering', 'AI & Machine Learning', 'Cloud & DevOps', 'Cybersecurity', 'Data Science & Analytics'],
  },
  {
    id: 'portal_mlh',
    name: 'Major League Hacking (MLH)',
    category: 'Competitions & Practice',
    url: 'https://mlh.io/',
    description: 'Beginner-friendly student hackathons where you can build a project in a weekend.',
    domains: ['Software Engineering', 'AI & Machine Learning', 'UX & Product Design', 'Product Management'],
  },
  {
    id: 'portal_kaggle_comp',
    name: 'Kaggle Competitions',
    category: 'Competitions & Practice',
    url: 'https://www.kaggle.com/competitions',
    description: 'Practice solving real data science, analytics, and machine learning challenges.',
    domains: ['AI & Machine Learning', 'Data Science & Analytics', 'FinTech & Quantitative'],
  },
  {
    id: 'portal_gsoc',
    name: 'Google Summer of Code',
    category: 'Student Perks & Programs',
    url: 'https://summerofcode.withgoogle.com/',
    description: 'Global open-source program connecting students and beginners with real mentors.',
    domains: ['Software Engineering', 'AI & Machine Learning', 'Cloud & DevOps', 'Cybersecurity'],
  },
];

export function getPortalsForDomain(domain?: CareerDomainName): OpportunitySearchPortal[] {
  if (!domain) return [...REAL_OPPORTUNITY_PORTALS];
  return REAL_OPPORTUNITY_PORTALS.filter(
    (p) => p.domains.includes('All') || p.domains.includes(domain)
  );
}
