import {
  BROAD_CAREER_CATEGORIES,
  CAREER_CATALOG,
  getCareersByBroadCategory,
} from '../data/careerCatalog';
import type { BroadCareerCategoryId, CareerCatalogEntry } from '../types/domain';

export interface CareerSpecialisationNode {
  id: string;
  label: string;
  description: string;
  linkedCareerId?: string;
}

export interface ConstellationHubNode {
  id: BroadCareerCategoryId;
  label: string;
  shortLabel: string;
  tagline: string;
  careerCount: number;
  x: number; // 0..1000 SVG canvas space
  y: number; // 0..640 SVG canvas space
  radius: number;
  colorHex: string;
  glowHex: string;
  connectedHubIds: BroadCareerCategoryId[];
}

export interface ConstellationPlanetNode {
  career: CareerCatalogEntry;
  x: number;
  y: number;
  orbitRing: 1 | 2;
  specialisations: CareerSpecialisationNode[];
}

/**
 * Curated specialisations orbiting specific career planets in Career Constellation.
 * Includes Surgeon -> General Surgery, Neurosurgery, Cardiothoracic Surgery,
 * Orthopedic Surgery, Vascular Surgery, plus specialisations across all major realms.
 */
const CAREER_SPECIALISATIONS_BY_KEYWORD: Array<{
  match: (career: CareerCatalogEntry) => boolean;
  specialisations: CareerSpecialisationNode[];
}> = [
  {
    match: (c) => /surgeon|physician|doctor|medical/i.test(c.title),
    specialisations: [
      {
        id: 'spec-general-surgery',
        label: 'General Surgery',
        description: 'Broad surgical procedures across abdominal and soft-tissue care.',
      },
      {
        id: 'spec-neurosurgery',
        label: 'Neurosurgery',
        description: 'Precision surgical treatment of the brain, spine, and nervous system.',
      },
      {
        id: 'spec-cardiothoracic',
        label: 'Cardiothoracic Surgery',
        description: 'Specialized operations involving the heart, lungs, and chest.',
      },
      {
        id: 'spec-orthopedic',
        label: 'Orthopedic Surgery',
        description: 'Restoring mobility across bones, joints, ligaments, and sports injuries.',
      },
      {
        id: 'spec-vascular',
        label: 'Vascular Surgery',
        description: 'Diagnosis and surgical care of arteries and the circulatory system.',
      },
    ],
  },
  {
    match: (c) => /psycholog|psychiatr/i.test(c.title),
    specialisations: [
      {
        id: 'spec-clinical-psych',
        label: 'Clinical Psychology',
        description: 'Assessment and evidence-based therapy for mental health challenges.',
      },
      {
        id: 'spec-counseling',
        label: 'Counseling Psychology',
        description: 'Guiding students and adults through life transitions and well-being.',
      },
      {
        id: 'spec-neuropsych',
        label: 'Neuropsychology',
        description: 'Studying how brain structure shapes memory, focus, and behavior.',
      },
      {
        id: 'spec-org-psych',
        label: 'Organizational Psychology',
        description: 'Improving workplace culture, leadership, and team motivation.',
      },
    ],
  },
  {
    match: (c) => /ai|machine learning|generative/i.test(c.title),
    specialisations: [
      {
        id: 'spec-nlp',
        label: 'Natural Language Processing',
        description: 'Building systems that understand, translate, and reason with text.',
      },
      {
        id: 'spec-cv',
        label: 'Computer Vision',
        description: 'Enabling machines to interpret medical scans, video, and 3D scenes.',
      },
      {
        id: 'spec-genai',
        label: 'Generative AI & Agents',
        description: 'Designing multimodal assistants, retrieval pipelines, and evaluations.',
      },
      {
        id: 'spec-mlops',
        label: 'MLOps & Model Infrastructure',
        description: 'Deploying, monitoring, and scaling AI systems reliably in production.',
      },
    ],
  },
  {
    match: (c) => /software|full-stack|frontend|backend|mobile/i.test(c.title),
    specialisations: [
      {
        id: 'spec-web-systems',
        label: 'Web Platforms & UI Engineering',
        description: 'Crafting fast, accessible interactive browser applications.',
      },
      {
        id: 'spec-distributed',
        label: 'Distributed Backend Systems',
        description: 'Architecting scalable APIs, databases, and low-latency services.',
      },
      {
        id: 'spec-mobile-apps',
        label: 'iOS & Android Engineering',
        description: 'Building responsive native and cross-platform mobile apps.',
      },
      {
        id: 'spec-devtools',
        label: 'Developer Tools & Compilers',
        description: 'Creating frameworks, testing systems, and productivity platforms.',
      },
    ],
  },
  {
    match: (c) => /data|analytics/i.test(c.title),
    specialisations: [
      {
        id: 'spec-product-analytics',
        label: 'Product Analytics',
        description: 'Measuring user behavior, funnels, and feature impact with experiments.',
      },
      {
        id: 'spec-data-eng',
        label: 'Data Engineering',
        description: 'Designing reliable ETL pipelines, warehouses, and real-time streams.',
      },
      {
        id: 'spec-bi',
        label: 'Business Intelligence',
        description: 'Turning raw operational metrics into executive dashboards and strategy.',
      },
    ],
  },
  {
    match: (c) => /civil|architect|structural/i.test(c.title),
    specialisations: [
      {
        id: 'spec-structural',
        label: 'Structural Engineering',
        description: 'Designing safe bridges, skyscrapers, and earthquake-resilient frames.',
      },
      {
        id: 'spec-urban',
        label: 'Urban & Transport Planning',
        description: 'Shaping sustainable transit networks, water systems, and smart cities.',
      },
      {
        id: 'spec-green-building',
        label: 'Sustainable Construction',
        description: 'Applying energy-efficient materials and low-carbon building methods.',
      },
    ],
  },
  {
    match: (c) => /mechanical|electrical|electronics|robotics|aerospace/i.test(c.title),
    specialisations: [
      {
        id: 'spec-mechatronics',
        label: 'Mechatronics & Robotics',
        description: 'Combining sensors, actuators, and control algorithms for autonomous systems.',
      },
      {
        id: 'spec-ev',
        label: 'EV & Power Electronics',
        description: 'Developing electric drivetrains, battery management, and clean grids.',
      },
      {
        id: 'spec-embedded',
        label: 'Embedded & VLSI Systems',
        description: 'Designing microcontrollers, firmware, and custom silicon chips.',
      },
    ],
  },
  {
    match: (c) => /account|finance|bank|econom|business|market|product/i.test(c.title),
    specialisations: [
      {
        id: 'spec-corp-finance',
        label: 'Corporate Finance & Valuation',
        description: 'Evaluating investments, capital budgets, and company growth plans.',
      },
      {
        id: 'spec-fintech',
        label: 'FinTech & Digital Payments',
        description: 'Modernizing banking, lending, and personal finance with technology.',
      },
      {
        id: 'spec-strategy',
        label: 'Product & Growth Strategy',
        description: 'Aligning customer research, pricing, and go-to-market execution.',
      },
    ],
  },
  {
    match: (c) => /law|legal|civil service|policy|journal/i.test(c.title),
    specialisations: [
      {
        id: 'spec-corp-law',
        label: 'Corporate & Technology Law',
        description: 'Advising startups and enterprises on contracts, IP, and privacy.',
      },
      {
        id: 'spec-public-policy',
        label: 'Public Policy & Governance',
        description: 'Researching and shaping education, climate, and civic initiatives.',
      },
      {
        id: 'spec-litigation',
        label: 'Constitutional & Civil Advocacy',
        description: 'Representing citizens and institutions in courts and tribunals.',
      },
    ],
  },
  {
    match: (c) => /biolog|chemist|physic|biotech|research|environment|astrophys/i.test(c.title),
    specialisations: [
      {
        id: 'spec-genetics',
        label: 'Genetics & Molecular Biology',
        description: 'Exploring DNA sequencing, gene therapy, and cellular breakthroughs.',
      },
      {
        id: 'spec-climate',
        label: 'Climate & Environmental Research',
        description: 'Analyzing ecosystems, renewable materials, and environmental conservation.',
      },
      {
        id: 'spec-applied-physics',
        label: 'Applied Physics & Space Science',
        description: 'Investigating optics, quantum materials, and astrophysical phenomena.',
      },
    ],
  },
  {
    match: (c) => /design|ux|ui|graphic|animation|fashion/i.test(c.title),
    specialisations: [
      {
        id: 'spec-interaction',
        label: 'Interaction & UX Systems',
        description: 'Designing intuitive digital journeys, prototypes, and accessibility flows.',
      },
      {
        id: 'spec-brand',
        label: 'Brand & Visual Identity',
        description: 'Building cohesive typography, illustration systems, and visual language.',
      },
      {
        id: 'spec-motion',
        label: '3D & Motion Design',
        description: 'Creating spatial visuals, product stories, and interactive animations.',
      },
    ],
  },
];

export function getSpecialisationsForCareer(
  career: CareerCatalogEntry
): CareerSpecialisationNode[] {
  for (const rule of CAREER_SPECIALISATIONS_BY_KEYWORD) {
    if (rule.match(career)) {
      return rule.specialisations;
    }
  }
  return [
    {
      id: `spec-${career.id}-core`,
      label: `Core ${career.title}`,
      description: `Foundational path focused on ${career.domain} fundamentals.`,
    },
    {
      id: `spec-${career.id}-applied`,
      label: 'Applied Practice & Projects',
      description: 'Hands-on portfolio and real-world problem solving in this field.',
    },
    {
      id: `spec-${career.id}-leadership`,
      label: 'Research & Interdisciplinary Track',
      description: 'Combining this career with emerging tools, communication, and strategy.',
    },
  ];
}

const HUB_LAYOUT: Record<
  BroadCareerCategoryId,
  {
    shortLabel: string;
    x: number;
    y: number;
    radius: number;
    colorHex: string;
    glowHex: string;
    connectedHubIds: BroadCareerCategoryId[];
  }
> = {
  science: {
    shortLabel: 'Science',
    x: 205,
    y: 165,
    radius: 44,
    colorHex: '#10B981',
    glowHex: 'rgba(16, 185, 129, 0.36)',
    connectedHubIds: ['healthcare', 'engineering', 'technology'],
  },
  healthcare: {
    shortLabel: 'Medicine',
    x: 475,
    y: 118,
    radius: 46,
    colorHex: '#F43F5E',
    glowHex: 'rgba(244, 63, 94, 0.34)',
    connectedHubIds: ['science', 'arts'],
  },
  technology: {
    shortLabel: 'Technology',
    x: 765,
    y: 165,
    radius: 48,
    colorHex: '#3B82F6',
    glowHex: 'rgba(59, 130, 246, 0.42)',
    connectedHubIds: ['engineering', 'design', 'commerce', 'science'],
  },
  engineering: {
    shortLabel: 'Engineering',
    x: 325,
    y: 350,
    radius: 44,
    colorHex: '#06B6D4',
    glowHex: 'rgba(6, 182, 212, 0.36)',
    connectedHubIds: ['science', 'technology', 'design'],
  },
  commerce: {
    shortLabel: 'Commerce',
    x: 680,
    y: 360,
    radius: 44,
    colorHex: '#F59E0B',
    glowHex: 'rgba(245, 158, 11, 0.34)',
    connectedHubIds: ['technology', 'arts', 'vocational'],
  },
  design: {
    shortLabel: 'Design',
    x: 505,
    y: 485,
    radius: 42,
    colorHex: '#8B5CF6',
    glowHex: 'rgba(139, 92, 246, 0.38)',
    connectedHubIds: ['technology', 'arts', 'engineering', 'vocational'],
  },
  arts: {
    shortLabel: 'Arts & Law',
    x: 195,
    y: 505,
    radius: 42,
    colorHex: '#A855F7',
    glowHex: 'rgba(168, 85, 247, 0.36)',
    connectedHubIds: ['healthcare', 'design', 'commerce'],
  },
  vocational: {
    shortLabel: 'Media & Skills',
    x: 825,
    y: 500,
    radius: 40,
    colorHex: '#14B8A6',
    glowHex: 'rgba(20, 184, 166, 0.34)',
    connectedHubIds: ['design', 'commerce'],
  },
};

export function buildConstellationHubs(): ConstellationHubNode[] {
  return BROAD_CAREER_CATEGORIES.map((cat) => {
    const layout = HUB_LAYOUT[cat.id];
    const count = getCareersByBroadCategory(cat.id).length;
    return {
      id: cat.id,
      label: cat.label,
      shortLabel: layout.shortLabel,
      tagline: cat.shortTagline,
      careerCount: count,
      x: layout.x,
      y: layout.y,
      radius: layout.radius,
      colorHex: layout.colorHex,
      glowHex: layout.glowHex,
      connectedHubIds: layout.connectedHubIds,
    };
  });
}

export function buildCategoryOrbitPlanets(
  categoryId: BroadCareerCategoryId,
  centerX = 500,
  centerY = 320
): ConstellationPlanetNode[] {
  const careers = getCareersByBroadCategory(categoryId);
  const innerMax = Math.min(6, careers.length);
  const innerCareers = careers.slice(0, innerMax);
  const outerCareers = careers.slice(innerMax);

  const nodes: ConstellationPlanetNode[] = [];

  innerCareers.forEach((career, idx) => {
    const angle = (idx / Math.max(1, innerCareers.length)) * Math.PI * 2 - Math.PI / 2;
    const rx = 210;
    const ry = 148;
    nodes.push({
      career,
      x: Math.round(centerX + Math.cos(angle) * rx),
      y: Math.round(centerY + Math.sin(angle) * ry),
      orbitRing: 1,
      specialisations: getSpecialisationsForCareer(career),
    });
  });

  outerCareers.forEach((career, idx) => {
    const angle =
      (idx / Math.max(1, outerCareers.length)) * Math.PI * 2 -
      Math.PI / 2 +
      Math.PI / Math.max(2, outerCareers.length);
    const rx = 365;
    const ry = 238;
    nodes.push({
      career,
      x: Math.round(centerX + Math.cos(angle) * rx),
      y: Math.round(centerY + Math.sin(angle) * ry),
      orbitRing: 2,
      specialisations: getSpecialisationsForCareer(career),
    });
  });

  return nodes;
}

export function findCategoryForCareerId(
  careerId: string | null | undefined
): BroadCareerCategoryId | null {
  if (!careerId) return null;
  const entry = CAREER_CATALOG.find((c) => c.id === careerId);
  return entry?.broadCategory ?? null;
}
