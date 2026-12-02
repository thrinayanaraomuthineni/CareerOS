import type {
  BroadCareerCategoryId,
  CareerCatalogEntry,
  CareerDomainName,
  CareerProgressionStep,
  CareerSkillRequirement,
  EntryBarrierLevel,
} from '../types/domain';

export interface BroadCareerCategoryMeta {
  id: BroadCareerCategoryId;
  label: string;
  shortTagline: string;
  accent: 'blue' | 'emerald' | 'amber' | 'violet' | 'rose' | 'cyan' | 'indigo' | 'teal';
  subAreas: string[];
}

export const BROAD_CAREER_CATEGORIES: readonly BroadCareerCategoryMeta[] = [
  {
    id: 'science',
    label: 'Science & Research',
    shortTagline: 'Biology, chemistry, physics, climate & discovery',
    accent: 'emerald',
    subAreas: [],
  },
  {
    id: 'healthcare',
    label: 'Medicine & Healthcare',
    shortTagline: 'Doctors, pharmacy, psychology & patient care',
    accent: 'rose',
    subAreas: [],
  },
  {
    id: 'commerce',
    label: 'Commerce & Finance',
    shortTagline: 'Accounting, business, economics & financial analysis',
    accent: 'amber',
    subAreas: [],
  },
  {
    id: 'arts',
    label: 'Arts, Humanities & Law',
    shortTagline: 'Law, civil services, journalism, writing & teaching',
    accent: 'violet',
    subAreas: [],
  },
  {
    id: 'design',
    label: 'Design & Creative',
    shortTagline: 'Architecture, graphic design, UX & visual storytelling',
    accent: 'indigo',
    subAreas: [],
  },
  {
    id: 'engineering',
    label: 'Core Engineering',
    shortTagline: 'Civil, mechanical, electrical & robotics engineering',
    accent: 'cyan',
    subAreas: [
      'Civil Engineering',
      'Mechanical Engineering',
      'Electrical Engineering',
      'Electronics & Robotics',
    ],
  },
  {
    id: 'technology',
    label: 'Technology & CS',
    shortTagline: 'Software, AI, data science, cloud & cybersecurity',
    accent: 'blue',
    subAreas: [
      'Software Development',
      'Artificial Intelligence',
      'Data Science',
      'Cybersecurity',
      'Cloud Computing',
      'Product Management',
    ],
  },
  {
    id: 'vocational',
    label: 'Media & Skill Careers',
    shortTagline: 'Media, culinary arts, aviation, sports & green energy',
    accent: 'teal',
    subAreas: [],
  },
];

export function getBroadCategoryMeta(
  id: BroadCareerCategoryId
): BroadCareerCategoryMeta {
  return (
    BROAD_CAREER_CATEGORIES.find((c) => c.id === id) ??
    BROAD_CAREER_CATEGORIES[0]
  );
}

/**
 * Maps existing legacy domain names cleanly to our expandable Step-1 Broad Categories
 * and Step-2 sub-areas without breaking any existing career IDs.
 */
export function inferBroadCategoryFromDomain(domain: CareerDomainName): {
  broadCategory: BroadCareerCategoryId;
  subArea?: string;
} {
  switch (domain) {
    case 'Science & Research':
      return { broadCategory: 'science' };
    case 'Medicine & Healthcare':
      return { broadCategory: 'healthcare' };
    case 'Commerce, Finance & Business':
    case 'FinTech & Quantitative':
      return { broadCategory: 'commerce' };
    case 'Arts, Humanities & Law':
      return { broadCategory: 'arts' };
    case 'UX & Product Design':
    case 'Design & Creative Fields':
      return { broadCategory: 'design' };
    case 'Civil & Core Engineering':
      return { broadCategory: 'engineering' };
    case 'Media, Education & Vocational':
      return { broadCategory: 'vocational' };
    case 'Software Engineering':
      return { broadCategory: 'technology', subArea: 'Software Development' };
    case 'AI & Machine Learning':
      return { broadCategory: 'technology', subArea: 'Artificial Intelligence' };
    case 'Data Science & Analytics':
      return { broadCategory: 'technology', subArea: 'Data Science' };
    case 'Cybersecurity':
      return { broadCategory: 'technology', subArea: 'Cybersecurity' };
    case 'Cloud & DevOps':
      return { broadCategory: 'technology', subArea: 'Cloud Computing' };
    case 'Product Management':
      return { broadCategory: 'technology', subArea: 'Product Management' };
    default:
      return { broadCategory: 'technology' };
  }
}

function makeSkill(
  name: string,
  aliases: string[],
  whyItMatters: string,
  suggestedLearningActivity: string,
  suggestedPortfolioProject: string,
  importance: 'critical' | 'high' | 'supporting' = 'high'
): CareerSkillRequirement {
  return {
    name,
    aliases,
    targetProficiency: importance === 'critical' ? 75 : 65,
    importance,
    whyItMatters,
    suggestedLearningActivity,
    suggestedPortfolioProject,
  };
}

function makeProgression(
  steps: Array<[string, string, string, string]>
): CareerProgressionStep[] {
  return steps.map(([level, title, typicalExperience, focus]) => ({
    level,
    title,
    typicalExperience,
    focus,
  }));
}

function makeCareer(config: {
  id: string;
  title: string;
  domain: CareerDomainName;
  broadCategory: BroadCareerCategoryId;
  subArea?: string;
  usefulSubjects: string[];
  relatedCareerIds: string[];
  shortDescription: string;
  roleDescription: string;
  dayToDayResponsibilities: string[];
  skills: CareerSkillRequirement[];
  softSkills: string[];
  beginnerEntryRequirements: string[];
  projects: Array<{ title: string; scope: string; skillsPracticed: string[] }>;
  progression: CareerProgressionStep[];
  relevantDegrees: string[];
  adjacentDegrees: string[];
  interestKeywords: string[];
  goalKeywords: string[];
  demandSummary: string;
  entryBarrier?: EntryBarrierLevel;
}): CareerCatalogEntry {
  return {
    id: config.id,
    title: config.title,
    domain: config.domain,
    broadCategory: config.broadCategory,
    subArea: config.subArea,
    usefulSubjects: config.usefulSubjects,
    relatedCareerIds: config.relatedCareerIds,
    shortDescription: config.shortDescription,
    roleDescription: config.roleDescription,
    dayToDayResponsibilities: config.dayToDayResponsibilities,
    requiredTechnicalSkills: config.skills,
    requiredSoftSkills: config.softSkills,
    beginnerEntryRequirements: config.beginnerEntryRequirements,
    suggestedBeginnerProjects: config.projects,
    careerProgression: config.progression,
    relevantDegrees: config.relevantDegrees,
    adjacentDegrees: config.adjacentDegrees,
    interestKeywords: config.interestKeywords,
    goalKeywords: config.goalKeywords,
    recommendedWeeklyHours: 8,
    estimatedRampWeeks: 12,
    bestLearningStyles: [
      'Interactive Reading & Docs',
      'Project-Based Building',
      'Structured Video & Courses',
    ],
    marketContext: {
      demandLevel: 'High',
      demandSummary: config.demandSummary,
      entryBarrier: config.entryBarrier ?? 'Moderate',
      typicalBeginnerBarriers: [
        'Building steady subject fundamentals early',
        'Finding hands-on practice activities or mentors',
      ],
      commonEntryRequirements: config.beginnerEntryRequirements,
      emergingTechnologies: [],
      datasetLabel: 'Curated CareerOS Reference Dataset (Non-Live Estimate)',
    },
  };
}

/**
 * Multi-stream careers covering Science, Healthcare, Commerce, Arts & Law,
 * Design & Architecture, Core Engineering (Civil/Mechanical/Electrical/Robotics),
 * and Media, Education & Vocational fields — written in clear Class-10-friendly prose.
 */
export const MULTI_STREAM_CAREERS: readonly CareerCatalogEntry[] = [
  // =========================================================================
  // 1. SCIENCE & RESEARCH
  // =========================================================================
  makeCareer({
    id: 'sci_research_scientist',
    title: 'Research Scientist',
    domain: 'Science & Research',
    broadCategory: 'science',
    usefulSubjects: ['Physics, Chemistry, or Biology', 'Mathematics', 'Scientific Writing'],
    relatedCareerIds: ['sci_biotechnologist', 'sci_environmental_scientist', 'health_doctor'],
    shortDescription: 'Ask big questions about nature and run experiments to discover new knowledge.',
    roleDescription:
      'Research scientists study how the natural world works — from medicines and clean energy to space and new materials. They plan careful experiments, measure results, and share findings that help society solve real problems.',
    dayToDayResponsibilities: [
      'Read science studies and design simple, fair experiments to test ideas.',
      'Observe results carefully, record measurements, and check for patterns.',
      'Work with other scientists in labs or universities to verify discoveries.',
      'Write clear reports and present what was learned to students or organizations.',
    ],
    skills: [
      makeSkill(
        'Scientific Method & Lab Basics',
        ['science', 'research', 'experiments', 'physics', 'chemistry', 'biology'],
        'Helps you design fair tests and draw accurate conclusions from evidence.',
        'Pick one everyday question (like how light affects plant growth) and write a 1-page hypothesis and observation log.',
        'Simple Home or School Science Experiment Journal',
        'critical'
      ),
      makeSkill(
        'Mathematics & Data Recording',
        ['math', 'mathematics', 'statistics', 'excel', 'data'],
        'Scientists use tables, averages, and simple graphs to understand what their experiments show.',
        'Create a neat chart comparing measurements from 5 days of weather or temperature readings.',
        'Local Weather or Water Quality Observation Chart',
        'critical'
      ),
      makeSkill(
        'Biology, Chemistry & Physics Foundations',
        ['biology', 'chemistry', 'physics', 'pcm', 'pcb'],
        'Strong school science basics open doors to specialized college labs later.',
        'Review one core concept each week using visual lessons on Khan Academy or OpenStax.',
        'Visual Concept Guide for Class 10–12 Science',
        'high'
      ),
      makeSkill(
        'Clear Scientific Writing',
        ['writing', 'documentation', 'reports', 'communication'],
        'Great discoveries only help people when explained clearly and honestly.',
        'Summarize a recent science news article in 5 simple sentences anyone can understand.',
        'Mini Science Explainer Poster or Article',
        'high'
      ),
      makeSkill(
        'Critical Observation & Safety',
        ['observation', 'lab safety', 'analysis'],
        'Keeps lab experiments safe, repeatable, and trustworthy.',
        'Learn standard school laboratory safety rules and measurement tools.',
        'Lab Safety & Measurement Checklist Guide',
        'supporting'
      ),
    ],
    softSkills: ['Curiosity', 'Patience', 'Honest observation', 'Teamwork'],
    beginnerEntryRequirements: [
      'Science subjects (Physics, Chemistry, Biology, or Maths) in Class 11–12',
      'Bachelor of Science (B.Sc.) followed by Masters (M.Sc.) or Ph.D. for research roles',
      'Curiosity shown through school science fairs or simple research journals',
    ],
    projects: [
      {
        title: 'Local Environment Observation Journal',
        scope: 'Observe local air, water, or plant health over two weeks, record simple measurements, and present your findings in a clean report.',
        skillsPracticed: ['Scientific Method & Lab Basics', 'Mathematics & Data Recording', 'Clear Scientific Writing'],
      },
      {
        title: 'Everyday Science Explainer Booklet',
        scope: 'Explain 3 real-world science concepts (like solar cells, vaccines, or water filtration) with hand-drawn or digital diagrams.',
        skillsPracticed: ['Biology, Chemistry & Physics Foundations', 'Clear Scientific Writing'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Student Researcher / Lab Intern', 'College', 'Assist university labs and learn experiment methods'],
      ['Entry', 'Junior Research Fellow', 'Early career', 'Run guided experiments and co-author reports'],
      ['Mid', 'Research Scientist', 'Experienced', 'Lead studies and design new scientific investigations'],
      ['Senior', 'Principal Scientist / Lab Director', 'Leadership', 'Guide teams solving major health, climate, or space challenges'],
    ]),
    relevantDegrees: ['b.sc. physics', 'b.sc. chemistry', 'b.sc. biology', 'integrated m.sc.', 'science', 'class 10 science', 'class 11-12 science'],
    adjacentDegrees: ['biotechnology', 'engineering', 'environmental science', 'mathematics'],
    interestKeywords: ['science', 'research', 'experiments', 'physics', 'chemistry', 'biology', 'space', 'nature', 'discovery'],
    goalKeywords: ['scientist', 'research', 'lab', 'discover', 'science', 'physics', 'chemistry', 'biology'],
    demandSummary: 'Research scientists work in universities, hospitals, clean-energy institutes, space agencies, and industry laboratories.',
  }),

  makeCareer({
    id: 'sci_biotechnologist',
    title: 'Biotechnologist',
    domain: 'Science & Research',
    broadCategory: 'science',
    usefulSubjects: ['Biology', 'Chemistry', 'Basic Mathematics'],
    relatedCareerIds: ['sci_research_scientist', 'health_pharmacist', 'health_doctor'],
    shortDescription: 'Use biology and lab science to improve medicines, crops, and eco-friendly materials.',
    roleDescription:
      'Biotechnologists combine biology with modern lab tools to develop better vaccines, test kits, nutritious crops, and biodegradable materials that protect human health and the planet.',
    dayToDayResponsibilities: [
      'Study cells, bacteria, and DNA concepts to solve health or agriculture problems.',
      'Follow careful lab procedures to test samples and verify quality.',
      'Keep clear notes on every experiment so other team members can repeat it.',
      'Work alongside doctors, farmers, or environmental experts.',
    ],
    skills: [
      makeSkill(
        'Cell Biology & Genetics Basics',
        ['biology', 'genetics', 'dna', 'cells', 'biotech', 'biotechnology'],
        'Understanding how living cells work is the heart of biotechnology.',
        'Study how DNA, cells, and enzymes work using beginner lessons on Khan Academy Biology.',
        'Illustrated Guide to How Vaccines or Fermentation Work',
        'critical'
      ),
      makeSkill(
        'Chemistry Fundamentals',
        ['chemistry', 'biochemistry', 'organic chemistry'],
        'Helps you understand how biological molecules interact in medicines and food.',
        'Practice balancing simple reactions and learning acids, bases, and proteins.',
        'Everyday Kitchen Chemistry Observation Log',
        'critical'
      ),
      makeSkill(
        'Lab Record Keeping & Analysis',
        ['lab', 'research', 'analysis', 'data', 'spreadsheets'],
        'Accurate notes ensure experiments are safe and reliable.',
        'Practice recording test steps and outcomes cleanly in a notebook or spreadsheet.',
        'Yeast Fermentation Growth Comparison Chart',
        'high'
      ),
      makeSkill(
        'Health & Bioethics Awareness',
        ['ethics', 'healthcare', 'sustainability'],
        'Teaches responsible and safe ways to apply biology in real life.',
        'Read about how medicines are tested safely before reaching patients.',
        'Short Essay on Responsible Science in Healthcare',
        'high'
      ),
      makeSkill(
        'Science Communication',
        ['writing', 'presentation', 'communication'],
        'Helps explain biotech ideas clearly to non-scientists.',
        'Prepare a 5-slide presentation explaining one modern biotech breakthrough.',
        'Biotech Breakthrough Mini Presentation',
        'supporting'
      ),
    ],
    softSkills: ['Attention to detail', 'Curiosity', 'Patience', 'Ethical thinking'],
    beginnerEntryRequirements: [
      'Biology and Chemistry in Class 11–12',
      'B.Sc. or B.Tech in Biotechnology, Microbiology, or Life Sciences',
      'Interest in hands-on lab practicals and biology projects',
    ],
    projects: [
      {
        title: 'Natural Fermentation Mini Study',
        scope: 'Observe how temperature affects safe kitchen fermentation (like dough rising) and document the results with charts.',
        skillsPracticed: ['Cell Biology & Genetics Basics', 'Lab Record Keeping & Analysis'],
      },
      {
        title: 'Biotech in Daily Life Case Study',
        scope: 'Research and create a clear visual poster on one real biotech innovation such as insulin production or bio-plastics.',
        skillsPracticed: ['Chemistry Fundamentals', 'Science Communication'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Biotech Student Intern', 'College', 'Learn standard lab techniques and sample testing'],
      ['Entry', 'Junior Lab Associate', 'Early career', 'Support vaccine, food, or agricultural testing'],
      ['Mid', 'Biotechnology Scientist', 'Experienced', 'Design and improve biological processes or products'],
      ['Senior', 'Biotech Research Lead', 'Leadership', 'Lead healthcare or sustainable biotech programs'],
    ]),
    relevantDegrees: ['b.sc. biotechnology', 'b.tech biotechnology', 'microbiology', 'life sciences', 'biology'],
    adjacentDegrees: ['chemistry', 'pharmacy', 'biomedical science'],
    interestKeywords: ['biology', 'biotech', 'genetics', 'medicine', 'chemistry', 'nature', 'science'],
    goalKeywords: ['biotechnologist', 'biotech', 'genetics', 'biology', 'vaccines', 'lab'],
    demandSummary: 'Biotechnologists work in healthcare labs, agricultural research, food safety, and green-materials companies.',
  }),

  makeCareer({
    id: 'sci_environmental_scientist',
    title: 'Environmental Scientist',
    domain: 'Science & Research',
    broadCategory: 'science',
    usefulSubjects: ['Biology & Geography', 'Chemistry', 'Environmental Studies'],
    relatedCareerIds: ['sci_research_scientist', 'eng_civil', 'arts_civil_services'],
    shortDescription: 'Protect nature, clean water, air quality, and sustainable communities.',
    roleDescription:
      'Environmental scientists study climate, forests, rivers, air quality, and waste management. They collect field samples and suggest practical ways for cities and companies to protect the environment.',
    dayToDayResponsibilities: [
      'Measure air, soil, or water conditions in neighborhoods, parks, or rivers.',
      'Study how pollution or weather changes affect people and wildlife.',
      'Suggest practical ways to save energy, recycle waste, or plant trees.',
      'Share easy-to-understand environmental reports with schools, cities, or organizations.',
    ],
    skills: [
      makeSkill(
        'Ecology & Earth Science Basics',
        ['environment', 'ecology', 'geography', 'biology', 'climate'],
        'Explains how water cycles, ecosystems, and climate stay balanced.',
        'Explore free lessons on ecosystems and climate on Khan Academy or OpenStax.',
        'Neighborhood Biodiversity Photo & Notes Log',
        'critical'
      ),
      makeSkill(
        'Field Observation & Sampling',
        ['observation', 'fieldwork', 'research', 'chemistry'],
        'Helps you gather trustworthy evidence about local surroundings.',
        'Track household or school waste categories for 1 week and spot ways to reduce plastic.',
        'School or Home Waste Reduction Audit',
        'critical'
      ),
      makeSkill(
        'Data Charts & Mapping Basics',
        ['data', 'spreadsheets', 'maps', 'geography'],
        'Turns raw observations into clear charts that persuade people to take action.',
        'Plot local monthly rainfall or temperature trends in a simple spreadsheet chart.',
        'Local Climate Trend Summary Sheet',
        'high'
      ),
      makeSkill(
        'Sustainability Planning',
        ['sustainability', 'renewable energy', 'conservation'],
        'Connects science with practical everyday habits and city planning.',
        'Design a simple rainwater harvesting or tree-planting plan for a school campus.',
        'Green Campus Action Plan',
        'high'
      ),
      makeSkill(
        'Public Awareness & Writing',
        ['writing', 'communication', 'presentation'],
        'Inspires communities and leaders to act on environmental evidence.',
        'Write a friendly 1-page guide on saving water and electricity at home.',
        'Community Eco-Guide Pamphlet',
        'supporting'
      ),
    ],
    softSkills: ['Empathy for nature', 'Teamwork', 'Problem solving', 'Clear communication'],
    beginnerEntryRequirements: [
      'Science or Geography subjects in Class 11–12',
      'B.Sc. in Environmental Science, Earth Science, or Ecology',
      'Participation in school eco-clubs or local conservation projects',
    ],
    projects: [
      {
        title: 'Home & School Waste Audit Report',
        scope: 'Track recyclable vs. non-recyclable waste for one week and propose 3 simple, realistic improvements.',
        skillsPracticed: ['Field Observation & Sampling', 'Data Charts & Mapping Basics', 'Public Awareness & Writing'],
      },
      {
        title: 'Local Water & Tree Health Map',
        scope: 'Survey trees or water bodies in your neighborhood and create a simple summary of what helps them thrive.',
        skillsPracticed: ['Ecology & Earth Science Basics', 'Sustainability Planning'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Eco-Club / Field Volunteer', 'School / College', 'Join cleanups, audits, and nature surveys'],
      ['Entry', 'Environmental Analyst', 'Early career', 'Collect water, soil, and air data for reports'],
      ['Mid', 'Environmental Consultant', 'Experienced', 'Advise cities and builders on eco-friendly practices'],
      ['Senior', 'Sustainability Director', 'Leadership', 'Shape climate and conservation strategies'],
    ]),
    relevantDegrees: ['environmental science', 'ecology', 'geography', 'biology', 'earth science'],
    adjacentDegrees: ['civil engineering', 'chemistry', 'public policy'],
    interestKeywords: ['environment', 'climate', 'nature', 'sustainability', 'earth', 'biology', 'geography'],
    goalKeywords: ['environment', 'climate', 'nature', 'conservation', 'sustainability'],
    demandSummary: 'Environmental scientists work with governments, NGOs, clean-energy groups, and urban planning teams.',
  }),

  // =========================================================================
  // 2. MEDICINE & HEALTHCARE
  // =========================================================================
  makeCareer({
    id: 'health_doctor',
    title: 'Doctor / Physician',
    domain: 'Medicine & Healthcare',
    broadCategory: 'healthcare',
    usefulSubjects: ['Biology', 'Chemistry', 'Physics (PCB stream in Class 11–12)'],
    relatedCareerIds: ['health_pharmacist', 'health_physiotherapist', 'health_psychologist'],
    shortDescription: 'Care for patients, diagnose illnesses, and help people stay healthy.',
    roleDescription:
      'Doctors listen to patients, understand symptoms, figure out what is causing an illness, and guide safe treatment and recovery. They work in clinics, hospitals, and community health centers to save lives and prevent disease.',
    dayToDayResponsibilities: [
      'Talk kindly with patients to understand their symptoms and health history.',
      'Examine patients and review basic health tests to find the right diagnosis.',
      'Explain treatments, medicines, and healthy habits clearly to families.',
      'Work together with nurses, pharmacists, and specialists to care for people.',
    ],
    skills: [
      makeSkill(
        'Human Biology & Anatomy Basics',
        ['biology', 'anatomy', 'human body', 'health', 'medicine', 'pcb'],
        'Understanding how organs and body systems work is the foundation of medicine.',
        'Learn the major human body systems (heart, lungs, nervous system) on Khan Academy Biology.',
        'Illustrated Human Body Systems Study Cards',
        'critical'
      ),
      makeSkill(
        'Chemistry & How Medicines Work',
        ['chemistry', 'biochemistry', 'science'],
        'Explains nutrition, blood chemistry, and how treatments help the body heal.',
        'Study basic organic molecules, vitamins, and acids/bases using OpenStax Chemistry.',
        'Nutrition & Balanced Diet Science Guide',
        'critical'
      ),
      makeSkill(
        'First Aid & Public Health Basics',
        ['first aid', 'healthcare', 'public health', 'hygiene'],
        'Every future healthcare helper benefits from knowing basic safety and prevention.',
        'Read beginner first-aid and disease-prevention guides from trusted public health websites.',
        'School Health & First-Aid Awareness Poster',
        'high'
      ),
      makeSkill(
        'Empathetic Listening & Communication',
        ['communication', 'empathy', 'listening', 'helping people'],
        'Patients feel calmer and share clearer details when a doctor listens patiently.',
        'Practice explaining a health topic (like sleep hygiene or hydration) in friendly, simple words.',
        'Simple Family Health Awareness Pamphlet',
        'high'
      ),
      makeSkill(
        'Calm Decision Making',
        ['problem solving', 'decision making', 'focus'],
        'Helps doctors stay steady and think clearly during busy clinic days.',
        'Practice breaking complex problems into calm, step-by-step checklists.',
        'Daily Study & Focus Habit Tracker',
        'supporting'
      ),
    ],
    softSkills: ['Compassion', 'Patience', 'Calm under pressure', 'Lifelong learning'],
    beginnerEntryRequirements: [
      'Physics, Chemistry, and Biology (PCB) in Class 11–12',
      'Medical entrance preparation and a medical degree (MBBS / MD)',
      'Volunteering or school health awareness activities help build empathy early',
    ],
    projects: [
      {
        title: 'Teen Health & Sleep Awareness Guide',
        scope: 'Research healthy sleep, hydration, and posture habits for students using trusted public health sources and create a clean 2-page guide.',
        skillsPracticed: ['Human Biology & Anatomy Basics', 'First Aid & Public Health Basics', 'Empathetic Listening & Communication'],
      },
      {
        title: 'How the Human Heart & Lungs Work — Visual Model',
        scope: 'Build a simple labeled diagram or physical craft model explaining blood circulation and breathing.',
        skillsPracticed: ['Human Biology & Anatomy Basics', 'Chemistry & How Medicines Work'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Pre-Medical / Class 11–12 PCB', 'School', 'Build strong Biology, Chemistry, and Physics basics'],
      ['Study', 'Medical Student (MBBS / MD)', 'College', 'Learn medical sciences and supervised hospital training'],
      ['Entry', 'Resident / Junior Doctor', 'Hospital training', 'Treat patients under senior specialists and choose a specialty'],
      ['Senior', 'Specialist Doctor / Surgeon', 'Established', 'Lead patient care, clinics, or medical research'],
    ]),
    relevantDegrees: ['mbbs', 'md', 'medicine', 'pre-med', 'biology', 'pcb', 'class 10 science', 'class 11-12 biology'],
    adjacentDegrees: ['biomedical science', 'pharmacy', 'nursing', 'public health'],
    interestKeywords: ['medicine', 'doctor', 'healthcare', 'biology', 'helping people', 'hospital', 'health', 'science'],
    goalKeywords: ['doctor', 'physician', 'medicine', 'surgeon', 'mbbs', 'hospital', 'healthcare', 'patient'],
    demandSummary: 'Doctors are needed in every community, hospital, and public health organization around the world.',
    entryBarrier: 'High',
  }),

  makeCareer({
    id: 'health_surgeon',
    title: 'Surgeon',
    domain: 'Medicine & Healthcare',
    broadCategory: 'healthcare',
    subArea: 'Surgical Medicine',
    usefulSubjects: ['Biology', 'Chemistry', 'Physics (PCB stream in Class 11–12)'],
    relatedCareerIds: ['health_doctor', 'health_physiotherapist', 'health_pharmacist'],
    shortDescription: 'Perform specialized medical operations to repair injuries, treat complex conditions, and save lives.',
    roleDescription:
      'Surgeons combine deep anatomical knowledge, calm decision-making, and fine precision to treat injuries and diseases through surgical procedures. After completing medical school, surgeons train in specialized tracks such as General Surgery, Neurosurgery, Cardiothoracic Surgery, Orthopedic Surgery, or Vascular Surgery.',
    dayToDayResponsibilities: [
      'Review patient histories, scans, and lab results to plan safe surgical care.',
      'Collaborate closely with anesthesiologists, surgical nurses, and physicians.',
      'Perform careful procedures and guide patients through post-operative recovery.',
      'Explain treatment plans and recovery milestones clearly to patients and families.',
    ],
    skills: [
      makeSkill(
        'Human Anatomy & Physiology',
        ['anatomy', 'biology', 'physiology', 'medicine', 'pcb', 'surgery'],
        'Detailed mastery of organs, muscles, nerves, and blood vessels underpins every surgical specialty.',
        'Explore human organ systems and anatomical diagrams on Khan Academy Biology and OpenStax Anatomy.',
        'Labeled Organ Systems & Surgical Anatomy Atlas',
        'critical'
      ),
      makeSkill(
        'Chemistry & Biological Foundations',
        ['chemistry', 'biochemistry', 'science', 'biology'],
        'Explains tissue healing, infection prevention, and how surgical medications work.',
        'Build a steady grasp of cell biology and introductory biochemistry using OpenStax.',
        'How Tissue Healing & Sterile Science Work — Study Brief',
        'critical'
      ),
      makeSkill(
        'Steady Focus & Fine Precision',
        ['precision', 'focus', 'dexterity', 'patience'],
        'Long procedures require steady concentration, calm posture, and careful attention to detail.',
        'Develop calm focus habits through structured lab work, model building, or methodical checklists.',
        'Structured Focus & Checklist Practice Log',
        'high'
      ),
      makeSkill(
        'Medical Ethics & Patient Communication',
        ['communication', 'empathy', 'ethics', 'teamwork'],
        'Surgeons lead multi-person teams and support anxious families with clarity and compassion.',
        'Practice explaining complex science topics in clear, reassuring everyday language.',
        'Plain-Language Patient Preparation Guide',
        'high'
      ),
      makeSkill(
        'Calm Decision Making Under Pressure',
        ['decision making', 'problem solving', 'leadership'],
        'Helps surgical teams respond smoothly and methodically when plans change.',
        'Practice structured scenario reasoning and step-by-step troubleshooting exercises.',
        'Team Checklist & Safety Protocol Reflection',
        'supporting'
      ),
    ],
    softSkills: ['Steadiness', 'Empathy', 'Precision', 'Team Leadership'],
    beginnerEntryRequirements: [
      'Physics, Chemistry, and Biology (PCB) in Class 11–12',
      'Medical degree (MBBS / MD) followed by postgraduate surgical residency (MS / MCh)',
      'Choosing a specialty track such as General, Neuro, Cardiothoracic, Orthopedic, or Vascular Surgery',
    ],
    projects: [
      {
        title: 'Human Organ Systems & Anatomy Study Atlas',
        scope: 'Create a clearly labeled study notebook or digital visual map covering skeletal, nervous, and circulatory systems.',
        skillsPracticed: ['Human Anatomy & Physiology', 'Chemistry & Biological Foundations'],
      },
      {
        title: 'How Surgical Teams Use Safety Checklists',
        scope: 'Research the WHO Surgical Safety Checklist and write a student-friendly summary explaining why teamwork and checklists prevent errors.',
        skillsPracticed: ['Medical Ethics & Patient Communication', 'Calm Decision Making Under Pressure'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Class 11–12 PCB Foundation', 'School', 'Master Biology, Chemistry, Physics, and study discipline'],
      ['Study', 'Medical School (MBBS / MD)', 'College', 'Complete core medical sciences and supervised hospital rotations'],
      ['Residency', 'Surgical Resident (MS / General Surgery)', 'Hospital training', 'Train in operative care, emergency procedures, and recovery'],
      ['Specialist', 'Consultant / Super-Specialist Surgeon', 'Established', 'Practice in General, Neuro, Cardiothoracic, Orthopedic, or Vascular Surgery'],
    ]),
    relevantDegrees: ['mbbs', 'ms', 'md', 'medicine', 'surgery', 'biology', 'pcb', 'class 10 science', 'class 11-12 biology'],
    adjacentDegrees: ['biomedical science', 'pre-med', 'physiotherapy', 'healthcare'],
    interestKeywords: ['surgeon', 'surgery', 'neurosurgery', 'medicine', 'doctor', 'anatomy', 'biology', 'hospital', 'healthcare'],
    goalKeywords: ['surgeon', 'surgery', 'neurosurgeon', 'orthopedic', 'cardiothoracic', 'doctor', 'mbbs', 'medicine'],
    demandSummary: 'Skilled surgeons across general and specialized disciplines remain essential in hospitals worldwide.',
    entryBarrier: 'High',
  }),

  makeCareer({
    id: 'health_pharmacist',
    title: 'Pharmacist',
    domain: 'Medicine & Healthcare',
    broadCategory: 'healthcare',
    usefulSubjects: ['Chemistry', 'Biology', 'Basic Mathematics'],
    relatedCareerIds: ['health_doctor', 'sci_biotechnologist', 'health_physiotherapist'],
    shortDescription: 'Understand how medicines work and ensure patients use them safely.',
    roleDescription:
      'Pharmacists are medicine experts who check prescriptions, prevent harmful drug interactions, explain safe dosages to families, and help research new treatments in hospitals and healthcare labs.',
    dayToDayResponsibilities: [
      'Check prescriptions carefully to confirm the right medicine and dose.',
      'Explain to patients when and how to take medicines safely.',
      'Collaborate with doctors on safe treatment plans.',
      'Keep healthcare inventory organized and properly stored.',
    ],
    skills: [
      makeSkill(
        'Chemistry & Dosage Basics',
        ['chemistry', 'pharmacy', 'pharmacology', 'math'],
        'Chemistry explains how ingredients work together inside the body.',
        'Review solutions, concentrations, and organic chemistry basics on Khan Academy.',
        'Safe Medicine Storage & Label Reading Guide',
        'critical'
      ),
      makeSkill(
        'Human Biology & Health',
        ['biology', 'health', 'anatomy', 'medicine'],
        'Helps pharmacists understand how treatments support recovery.',
        'Study basic body systems and immunity using OpenStax Biology.',
        'How Immunity & Vaccines Protect Us Poster',
        'critical'
      ),
      makeSkill(
        'Accuracy & Quality Checking',
        ['attention to detail', 'accuracy', 'safety'],
        'Careful double-checking keeps every patient safe.',
        'Practice creating and checking structured safety checklists.',
        'Home First-Aid Kit Checklist & Expiry Tracker',
        'high'
      ),
      makeSkill(
        'Patient Communication',
        ['communication', 'helping people', 'counseling'],
        'Clear, friendly instructions help people follow treatments properly.',
        'Practice summarizing complex label instructions into 3 easy bullet points.',
        'Clear Patient Instruction Card Template',
        'high'
      ),
      makeSkill(
        'Healthcare Ethics & Record Keeping',
        ['ethics', 'organization', 'healthcare'],
        'Protects patient privacy and builds community trust.',
        'Learn why patient privacy and accurate records matter in clinics.',
        'Short Note on Safe Health Record Practices',
        'supporting'
      ),
    ],
    softSkills: ['Precision', 'Kindness', 'Trustworthiness', 'Clear explanation'],
    beginnerEntryRequirements: [
      'Chemistry and Biology (or Maths) in Class 11–12',
      'Bachelor of Pharmacy (B.Pharm) or Pharm.D degree',
      'Attention to detail and interest in chemistry and healthcare',
    ],
    projects: [
      {
        title: 'Family First-Aid & Medicine Safety Guide',
        scope: 'Create a simple educational checklist explaining safe medicine storage, reading expiry dates, and never self-medicating.',
        skillsPracticed: ['Accuracy & Quality Checking', 'Patient Communication'],
      },
      {
        title: 'Everyday Vitamins & Minerals Reference Chart',
        scope: 'Summarize key vitamins, food sources, and their role in the human body in a clean visual table.',
        skillsPracticed: ['Chemistry & Dosage Basics', 'Human Biology & Health'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Pharmacy Student', 'College', 'Study chemistry, pharmacology, and clinical basics'],
      ['Entry', 'Community or Hospital Pharmacist', 'Early career', 'Guide patients and check prescriptions'],
      ['Mid', 'Clinical Pharmacist / QA Specialist', 'Experienced', 'Work in hospital wards or pharmaceutical quality labs'],
      ['Senior', 'Pharmacy Director / Drug Safety Lead', 'Leadership', 'Lead hospital pharmacy services or medicine safety'],
    ]),
    relevantDegrees: ['b.pharm', 'pharm.d', 'pharmacy', 'chemistry', 'biology'],
    adjacentDegrees: ['biotechnology', 'biochemistry', 'medicine'],
    interestKeywords: ['pharmacy', 'medicine', 'chemistry', 'healthcare', 'biology', 'helping people'],
    goalKeywords: ['pharmacist', 'pharmacy', 'medicine', 'drugs', 'healthcare'],
    demandSummary: 'Pharmacists work in hospitals, community clinics, pharmaceutical research, and public health safety.',
  }),

  makeCareer({
    id: 'health_psychologist',
    title: 'Clinical Psychologist',
    domain: 'Medicine & Healthcare',
    broadCategory: 'healthcare',
    usefulSubjects: ['Psychology', 'Biology', 'English & Communication'],
    relatedCareerIds: ['health_doctor', 'arts_teacher', 'ux_researcher'],
    shortDescription: 'Support mental well-being, understand human behavior, and guide healthy coping.',
    roleDescription:
      'Psychologists study how people think, feel, and handle stress. Clinical and school psychologists listen without judgment and teach practical, evidence-based ways to manage anxiety, study stress, and life challenges.',
    dayToDayResponsibilities: [
      'Listen empathetically to students, families, or adults facing stress or emotional challenges.',
      'Use proven psychological methods to help people build healthy habits and confidence.',
      'Conduct observations or simple questionnaires to understand behavioral patterns.',
      'Work with schools, hospitals, or counselors to promote mental well-being.',
    ],
    skills: [
      makeSkill(
        'Psychology Fundamentals',
        ['psychology', 'behavior', 'mental health', 'human behavior'],
        'Explains memory, emotions, habits, and how the mind grows.',
        'Read introductory chapters on memory, motivation, and stress in OpenStax Psychology.',
        'Student Stress & Healthy Study Habits Guide',
        'critical'
      ),
      makeSkill(
        'Active Listening & Empathy',
        ['empathy', 'listening', 'communication', 'counseling'],
        'Helps people feel safe, understood, and respected.',
        'Practice summarizing what a friend says before offering any advice.',
        'Peer Support & Kind Communication Handbook',
        'critical'
      ),
      makeSkill(
        'Research & Survey Basics',
        ['research', 'surveys', 'statistics', 'data'],
        'Psychologists rely on careful studies to know which methods truly help.',
        'Design a short anonymous 5-question survey about study habits among classmates.',
        'Class Study-Habits Mini Survey & Summary',
        'high'
      ),
      makeSkill(
        'Human Biology & Brain Basics',
        ['biology', 'neuroscience', 'brain', 'health'],
        'Shows how sleep, exercise, and brain chemistry affect mood and focus.',
        'Learn basic brain regions and sleep science on Khan Academy.',
        'How Sleep Helps Memory — 1-Page Visual',
        'high'
      ),
      makeSkill(
        'Ethics & Confidentiality',
        ['ethics', 'privacy', 'trust'],
        'Respecting privacy is the first rule of supporting mental health.',
        'Read about why confidentiality and kind boundaries matter in counseling.',
        'Reflection Note on Digital Well-Being & Privacy',
        'supporting'
      ),
    ],
    softSkills: ['Deep empathy', 'Patience', 'Non-judgmental listening', 'Emotional balance'],
    beginnerEntryRequirements: [
      'Any stream in Class 11–12 (Psychology or Biology is a helpful bonus)',
      'B.A. or B.Sc. in Psychology followed by M.A./M.Sc. and clinical licensing',
      'Strong listening skills and interest in helping others',
    ],
    projects: [
      {
        title: 'Exam Stress Relief Toolkit for Students',
        scope: 'Research 5 simple, science-backed breathing, time-planning, and study break habits and organize them into a student booklet.',
        skillsPracticed: ['Psychology Fundamentals', 'Active Listening & Empathy'],
      },
      {
        title: 'Screen Time & Focus Reflection Study',
        scope: 'Track your own screen time vs. study focus for 7 days and write a short reflection on what improved concentration.',
        skillsPracticed: ['Research & Survey Basics', 'Human Biology & Brain Basics'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Psychology Student', 'College', 'Study human behavior, development, and research methods'],
      ['Study', 'Masters & Supervised Practice', 'Postgraduate', 'Complete supervised counseling and clinical hours'],
      ['Entry', 'School / Counseling Psychologist', 'Early career', 'Support students, families, and mental health programs'],
      ['Senior', 'Clinical Psychologist / Lead', 'Established', 'Run specialized therapy, hospital care, or research'],
    ]),
    relevantDegrees: ['b.a. psychology', 'b.sc. psychology', 'psychology', 'counseling', 'arts', 'humanities'],
    adjacentDegrees: ['biology', 'sociology', 'education', 'medicine'],
    interestKeywords: ['psychology', 'mental health', 'people', 'counseling', 'helping', 'behavior', 'brain'],
    goalKeywords: ['psychologist', 'counselor', 'mental health', 'therapy', 'psychology'],
    demandSummary: 'Psychologists are increasingly needed across schools, hospitals, workplaces, and community well-being centers.',
  }),

  makeCareer({
    id: 'health_physiotherapist',
    title: 'Physiotherapist',
    domain: 'Medicine & Healthcare',
    broadCategory: 'healthcare',
    usefulSubjects: ['Biology', 'Physics', 'Physical Education'],
    relatedCareerIds: ['health_doctor', 'voc_sports_coach', 'health_pharmacist'],
    shortDescription: 'Help people recover strength, balance, and pain-free movement after injury.',
    roleDescription:
      'Physiotherapists use guided exercises, posture coaching, and hands-on therapy to help athletes, accident survivors, and older adults move comfortably without relying only on surgery.',
    dayToDayResponsibilities: [
      'Check how joints, muscles, and posture move and spot causes of pain.',
      'Design safe step-by-step stretching and strengthening plans.',
      'Coach patients patiently through exercises and track recovery.',
      'Teach students, office workers, and athletes how to prevent injuries.',
    ],
    skills: [
      makeSkill(
        'Muscles, Bones & Movement Basics',
        ['biology', 'anatomy', 'sports', 'fitness', 'movement'],
        'Understanding joints and muscles lets you guide safe recovery.',
        'Learn major muscle groups and joints using Khan Academy Biology.',
        'Good Posture & Desk Stretch Visual Guide',
        'critical'
      ),
      makeSkill(
        'Exercise & Injury Prevention',
        ['exercise', 'sports', 'fitness', 'stretching', 'rehab'],
        'Right warm-ups and gentle strength exercises prevent common injuries.',
        'Create a simple 5-minute warm-up routine for school sports.',
        'Beginner Sports Warm-Up & Cool-Down Routine',
        'critical'
      ),
      makeSkill(
        'Patient Coaching & Encouragement',
        ['communication', 'coaching', 'empathy', 'helping'],
        'Recovery takes time — encouraging coaching helps patients stay motivated.',
        'Practice demonstrating an exercise step-by-step clearly to a family member.',
        'Illustrated Daily Mobility Checklist',
        'high'
      ),
      makeSkill(
        'Basic Physics of Motion',
        ['physics', 'biomechanics', 'balance'],
        'Explains posture, balance, and how force travels through knees and back.',
        'Study simple levers and center of gravity in school physics.',
        'Backpack Weight & Back Posture Mini Study',
        'high'
      ),
      makeSkill(
        'Progress Tracking',
        ['tracking', 'notes', 'organization'],
        'Recording small weekly improvements keeps recovery plans effective.',
        'Design a neat 4-week flexibility or step-count progress log.',
        '4-Week Movement & Energy Log',
        'supporting'
      ),
    ],
    softSkills: ['Encouragement', 'Patience', 'Observation', 'Physical energy'],
    beginnerEntryRequirements: [
      'Biology, Physics, and Chemistry in Class 11–12',
      'Bachelor of Physiotherapy (BPT) degree',
      'Interest in human health, sports, and active care',
    ],
    projects: [
      {
        title: 'Student Posture & Back-Care Guide',
        scope: 'Research healthy sitting posture and backpack habits for students and design an easy 1-page visual poster.',
        skillsPracticed: ['Muscles, Bones & Movement Basics', 'Patient Coaching & Encouragement'],
      },
      {
        title: '5-Minute Daily Stretch Plan',
        scope: 'Create a beginner-friendly warm-up and stretch guide for school runners or desk learners.',
        skillsPracticed: ['Exercise & Injury Prevention', 'Progress Tracking'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Physiotherapy Student (BPT)', 'College', 'Learn anatomy, movement science, and clinic care'],
      ['Entry', 'Junior Physiotherapist', 'Early career', 'Guide exercises in hospitals or wellness clinics'],
      ['Mid', 'Sports / Orthopedic Physiotherapist', 'Experienced', 'Work with sports teams or specialized rehab'],
      ['Senior', 'Rehab Clinic Director', 'Leadership', 'Run a clinic or lead sports medicine recovery'],
    ]),
    relevantDegrees: ['bpt', 'physiotherapy', 'physical therapy', 'biology', 'sports science'],
    adjacentDegrees: ['medicine', 'kinesiology', 'nursing'],
    interestKeywords: ['sports', 'fitness', 'healthcare', 'biology', 'helping people', 'movement', 'medicine'],
    goalKeywords: ['physiotherapist', 'physical therapy', 'sports rehab', 'healthcare'],
    demandSummary: 'Physiotherapists work in hospitals, sports academies, rehabilitation clinics, and wellness centers.',
  }),

  // =========================================================================
  // 3. COMMERCE, FINANCE & BUSINESS
  // =========================================================================
  makeCareer({
    id: 'com_chartered_accountant',
    title: 'Chartered Accountant (CA)',
    domain: 'Commerce, Finance & Business',
    broadCategory: 'commerce',
    usefulSubjects: ['Accountancy', 'Business Studies', 'Economics', 'Mathematics'],
    relatedCareerIds: ['com_financial_analyst', 'com_business_manager', 'com_economist'],
    shortDescription: 'Help businesses and people manage money, taxes, budgets, and honest financial records.',
    roleDescription:
      'Chartered Accountants keep financial records accurate, guide businesses on taxes and savings, check accounts fairly (auditing), and help leaders make smart money decisions.',
    dayToDayResponsibilities: [
      'Prepare and check financial statements so businesses know their profit and expenses.',
      'Help companies and families understand tax rules and save responsibly.',
      'Review budgets and spot ways to reduce waste or financial risk.',
      'Advise business owners before they launch new products or expand.',
    ],
    skills: [
      makeSkill(
        'Accounting & Bookkeeping Basics',
        ['accounting', 'accountancy', 'commerce', 'bookkeeping', 'finance'],
        'Shows how money enters, moves through, and grows in any organization.',
        'Learn income, expenses, assets, and balance sheets using Khan Academy Finance & Accounting.',
        'Personal or School Club Monthly Budget Sheet',
        'critical'
      ),
      makeSkill(
        'Spreadsheets & Financial Math',
        ['excel', 'spreadsheets', 'math', 'percentages', 'budgeting'],
        'Spreadsheets make calculating totals, budgets, and profits fast and error-free.',
        'Build a simple spreadsheet using SUM, AVERAGE, and percentage formulas.',
        'Pocket Money or School Event Budget Calculator',
        'critical'
      ),
      makeSkill(
        'Economics & Business Fundamentals',
        ['economics', 'business', 'commerce', 'markets'],
        'Helps you understand prices, demand, inflation, and how companies succeed.',
        'Study supply, demand, and business basics on OpenStax Economics.',
        'Local Small Shop Profit & Cost Case Study',
        'high'
      ),
      makeSkill(
        'Tax & Financial Ethics Basics',
        ['tax', 'audit', 'ethics', 'law'],
        'Honesty and clear rules protect businesses and the public.',
        'Learn the basics of how taxes fund roads, schools, and hospitals.',
        'Simple Infographic on How Taxes & Budgets Work',
        'high'
      ),
      makeSkill(
        'Clear Financial Reporting',
        ['communication', 'writing', 'presentations', 'reporting'],
        'Turns numbers into clear advice that business owners can easily follow.',
        'Summarize a simple monthly budget in 3 clear recommendations.',
        'One-Page Business Budget Summary',
        'supporting'
      ),
    ],
    softSkills: ['Integrity', 'Accuracy', 'Analytical thinking', 'Clear advice'],
    beginnerEntryRequirements: [
      'Commerce stream (Accountancy, Economics, Business Studies) in Class 11–12 (open to other streams too)',
      'B.Com degree and/or professional accounting pathway (CA / CPA / ACCA)',
      'Comfort with numbers, spreadsheets, and organized thinking',
    ],
    projects: [
      {
        title: 'School Event Budget & Profit Case Study',
        scope: 'Plan a realistic budget for a school fair or bake sale — list costs, ticket prices, expected savings, and a clean summary sheet.',
        skillsPracticed: ['Accounting & Bookkeeping Basics', 'Spreadsheets & Financial Math', 'Clear Financial Reporting'],
      },
      {
        title: 'Small Business Cost Breakdown',
        scope: 'Pick a neighborhood café or bookstore idea and map out its monthly expenses, pricing, and break-even point.',
        skillsPracticed: ['Economics & Business Fundamentals', 'Spreadsheets & Financial Math'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Commerce Student / Foundation', 'School / College', 'Learn accountancy, economics, and spreadsheet skills'],
      ['Train', 'Articleship / Accounting Intern', 'Training', 'Assist real audits, tax filings, and financial reports'],
      ['Entry', 'Chartered Accountant / Financial Auditor', 'Qualified', 'Advise businesses on accounts, taxes, and compliance'],
      ['Senior', 'Partner / Chief Financial Officer (CFO)', 'Leadership', 'Guide major company finances and strategy'],
    ]),
    relevantDegrees: ['b.com', 'commerce', 'accounting', 'ca', 'cpa', 'finance', 'economics', 'class 11-12 commerce'],
    adjacentDegrees: ['bba', 'mathematics', 'business administration'],
    interestKeywords: ['commerce', 'accounting', 'finance', 'business', 'money', 'numbers', 'economics', 'tax'],
    goalKeywords: ['chartered accountant', 'ca', 'accountant', 'commerce', 'audit', 'tax', 'finance'],
    demandSummary: 'Every business, bank, startup, and non-profit relies on trusted accountants and financial advisors.',
  }),

  makeCareer({
    id: 'com_financial_analyst',
    title: 'Financial Analyst',
    domain: 'Commerce, Finance & Business',
    broadCategory: 'commerce',
    usefulSubjects: ['Economics', 'Mathematics', 'Accountancy', 'Business Studies'],
    relatedCareerIds: ['com_chartered_accountant', 'com_economist', 'fintech_analyst'],
    shortDescription: 'Study business trends and numbers to help organizations invest and grow wisely.',
    roleDescription:
      'Financial analysts look at how companies earn money, compare industry trends, and build clear forecasts so leaders and investors can make smart long-term decisions.',
    dayToDayResponsibilities: [
      'Review company earnings and compare costs against growth.',
      'Build clean spreadsheet charts showing trends over time.',
      'Research industries like renewable energy, retail, or technology.',
      'Write simple summaries recommending wise financial choices.',
    ],
    skills: [
      makeSkill(
        'Budgeting & Financial Literacy',
        ['finance', 'budgeting', 'investing', 'savings', 'commerce'],
        'Explains compound interest, savings, risk, and how businesses create value.',
        'Explore personal finance and capital markets basics on Khan Academy.',
        'Compound Savings vs. Inflation Comparison Sheet',
        'critical'
      ),
      makeSkill(
        'Spreadsheet Modeling',
        ['excel', 'spreadsheets', 'google sheets', 'modeling', 'data'],
        'The everyday tool for comparing numbers, trends, and what-if scenarios.',
        'Build a 12-month savings and expense chart in Google Sheets or Excel.',
        '12-Month Goal & Savings Planner Spreadsheet',
        'critical'
      ),
      makeSkill(
        'Reading Business & Economic News',
        ['economics', 'business', 'markets', 'research'],
        'Connects classroom economics to what happens in real companies.',
        'Pick one well-known brand and list 3 reasons customers choose it.',
        'One-Page Company Business Model Breakdown',
        'high'
      ),
      makeSkill(
        'Statistics & Percentages',
        ['math', 'statistics', 'percentages', 'ratios'],
        'Helps compare small and large companies fairly using ratios.',
        'Practice calculating growth rates, averages, and profit margins.',
        'Simple Profit Margin Comparison Table',
        'high'
      ),
      makeSkill(
        'Presentation & Storytelling',
        ['presentation', 'writing', 'communication'],
        'Helps teams quickly understand what the numbers mean.',
        'Create a 4-slide summary explaining your business case study.',
        'Mini Business Case Presentation',
        'supporting'
      ),
    ],
    softSkills: ['Curiosity', 'Logical thinking', 'Clear writing', 'Calm judgment'],
    beginnerEntryRequirements: [
      'Commerce, Economics, or Mathematics in Class 11–12',
      'B.Com, BBA, B.A. Economics, or Finance degree',
      'Strong spreadsheet skills and interest in how businesses work',
    ],
    projects: [
      {
        title: 'Favorite Brand Business Case Study',
        scope: 'Pick a brand you know (like a sports shoe or food company) and write a 1-page analysis of how it makes money and who its competitors are.',
        skillsPracticed: ['Reading Business & Economic News', 'Presentation & Storytelling'],
      },
      {
        title: 'Personal Goal & Budgeting Tracker',
        scope: 'Design a simple spreadsheet showing how saving a small monthly amount grows over 5 years.',
        skillsPracticed: ['Budgeting & Financial Literacy', 'Spreadsheet Modeling'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Finance / Commerce Student', 'College', 'Build spreadsheet, economics, and case study skills'],
      ['Entry', 'Junior Financial Analyst', 'Early career', 'Prepare reports and track company budgets'],
      ['Mid', 'Senior Financial Analyst', 'Experienced', 'Forecast growth and guide business investments'],
      ['Senior', 'Finance Manager / Portfolio Director', 'Leadership', 'Lead financial strategy for teams or funds'],
    ]),
    relevantDegrees: ['b.com', 'bba', 'economics', 'finance', 'commerce', 'mathematics'],
    adjacentDegrees: ['business administration', 'statistics', 'engineering'],
    interestKeywords: ['finance', 'investing', 'business', 'economics', 'commerce', 'markets', 'numbers'],
    goalKeywords: ['financial analyst', 'finance', 'investing', 'banking', 'business', 'analyst'],
    demandSummary: 'Financial analysts work across banks, startups, global companies, and investment teams.',
  }),

  makeCareer({
    id: 'com_business_manager',
    title: 'Business & Marketing Manager',
    domain: 'Commerce, Finance & Business',
    broadCategory: 'commerce',
    usefulSubjects: ['Business Studies', 'Economics', 'English & Communication'],
    relatedCareerIds: ['com_financial_analyst', 'pm_product_manager', 'com_chartered_accountant'],
    shortDescription: 'Lead teams, understand customers, and help products or ideas reach people.',
    roleDescription:
      'Business and marketing managers figure out what customers need, plan creative campaigns, organize projects on budget, and bring different people together to grow an organization or startup.',
    dayToDayResponsibilities: [
      'Listen to customer feedback to understand what makes a product helpful.',
      'Plan clear marketing messages, events, or social media campaigns.',
      'Coordinate teams, timelines, and budgets so projects stay on track.',
      'Look at simple results to see which ideas worked best.',
    ],
    skills: [
      makeSkill(
        'Business & Marketing Basics',
        ['business', 'marketing', 'commerce', 'management', 'entrepreneurship'],
        'Explains how products are priced, promoted, and matched to the right audience.',
        'Study the 4 Ps of marketing (Product, Price, Place, Promotion) using OpenStax Introduction to Business.',
        'Launch Plan for a Student Eco-Friendly Product Idea',
        'critical'
      ),
      makeSkill(
        'Customer Research & Communication',
        ['communication', 'writing', 'research', 'storytelling'],
        'Great businesses start by understanding real customer needs.',
        'Interview 5 classmates about a school service they wish were easier to use.',
        'Customer Feedback & Improvement Pitch Deck',
        'critical'
      ),
      makeSkill(
        'Budgeting & Basic Accounting',
        ['budgeting', 'accounting', 'excel', 'spreadsheets'],
        'Helps managers spend wisely and measure whether an idea is sustainable.',
        'Estimate simple costs and pricing for a school club event.',
        'Simple Startup Budget & Pricing Sheet',
        'high'
      ),
      makeSkill(
        'Teamwork & Project Planning',
        ['leadership', 'planning', 'organization', 'teamwork'],
        'Turns big ideas into small, achievable tasks everyone understands.',
        'Organize a group school project with clear tasks and friendly check-ins.',
        'Event or Club Action Checklist',
        'high'
      ),
      makeSkill(
        'Digital Communication Basics',
        ['social media', 'digital marketing', 'content', 'design'],
        'Modern brands connect with people through helpful websites and posts.',
        'Design a clean announcement poster or short campaign message for a school event.',
        'Mini Digital Campaign Mockup',
        'supporting'
      ),
    ],
    softSkills: ['Leadership', 'Creativity', 'Empathy', 'Confidence'],
    beginnerEntryRequirements: [
      'Open to Commerce, Arts, or Science students in Class 11–12',
      'BBA, B.Com, Economics, or any undergraduate degree + MBA optional',
      'Great fit for students who enjoy organizing events, clubs, or creative pitches',
    ],
    projects: [
      {
        title: 'Mini Student Startup Plan',
        scope: 'Invent a helpful campus or neighborhood service, explain who it helps, set a fair price, and design a 1-page promotion plan.',
        skillsPracticed: ['Business & Marketing Basics', 'Budgeting & Basic Accounting', 'Customer Research & Communication'],
      },
      {
        title: 'School Club Campaign Case Study',
        scope: 'Plan a simple campaign to invite more students to a library, science, or sports club and outline how you would measure success.',
        skillsPracticed: ['Digital Communication Basics', 'Teamwork & Project Planning'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Student Club Lead / Intern', 'School / College', 'Practice organizing events and communication'],
      ['Entry', 'Management Trainee / Marketing Associate', 'Early career', 'Support campaigns and business operations'],
      ['Mid', 'Brand or Business Manager', 'Experienced', 'Own product growth, budgets, and team goals'],
      ['Senior', 'Director / Entrepreneur', 'Leadership', 'Lead a division or build your own company'],
    ]),
    relevantDegrees: ['bba', 'b.com', 'business', 'marketing', 'mba', 'management', 'commerce'],
    adjacentDegrees: ['economics', 'communication', 'psychology', 'engineering'],
    interestKeywords: ['business', 'marketing', 'entrepreneurship', 'startup', 'management', 'leadership', 'commerce'],
    goalKeywords: ['business', 'manager', 'marketing', 'entrepreneur', 'startup', 'mba', 'commerce'],
    demandSummary: 'Business and marketing managers are needed in startups, retail brands, media, healthcare, and tech companies.',
  }),

  makeCareer({
    id: 'com_economist',
    title: 'Economist & Policy Analyst',
    domain: 'Commerce, Finance & Business',
    broadCategory: 'commerce',
    usefulSubjects: ['Economics', 'Mathematics', 'Social Studies / Civics'],
    relatedCareerIds: ['com_financial_analyst', 'arts_civil_services', 'ds_data_analyst'],
    shortDescription: 'Study how money, jobs, prices, and public policies affect communities and countries.',
    roleDescription:
      'Economists examine why prices rise, how cities create jobs, and which education or healthcare policies help families most. They combine numbers with real-world social understanding.',
    dayToDayResponsibilities: [
      'Study public data on jobs, prices, education, and local trade.',
      'Compare how different policies affect families and small businesses.',
      'Write clear policy briefs and charts for leaders or organizations.',
      'Discuss economic trends in plain language.',
    ],
    skills: [
      makeSkill(
        'Micro & Macroeconomics Basics',
        ['economics', 'policy', 'markets', 'commerce'],
        'Explains prices, trade, inflation, and national growth.',
        'Explore free introductory chapters on OpenStax Principles of Economics.',
        'Everyday Prices & Inflation Mini Report',
        'critical'
      ),
      makeSkill(
        'Statistics & Data Charts',
        ['statistics', 'math', 'data', 'spreadsheets'],
        'Helps turn large public datasets into honest conclusions.',
        'Compare two public statistics (like literacy or clean energy growth) in a spreadsheet chart.',
        'Public Data Trends Visual Sheet',
        'critical'
      ),
      makeSkill(
        'Policy Reading & Writing',
        ['writing', 'policy', 'research', 'civics'],
        'Clear essays help communities understand complex trade-offs.',
        'Write a balanced 1-page summary weighing pros and cons of a local transport idea.',
        'Balanced Local Policy Brief',
        'high'
      ),
      makeSkill(
        'Critical Thinking & Debate',
        ['debate', 'logic', 'analysis'],
        'Teaches you to look at evidence from multiple viewpoints.',
        'Practice listing two strong arguments for and against a current economic topic.',
        'Two-Sided Economic Debate Notes',
        'high'
      ),
      makeSkill(
        'Public Communication',
        ['communication', 'presentation'],
        'Makes economic findings easy for everyone to understand.',
        'Present a 3-minute explainer of a local business or civic topic.',
        '3-Minute Economic Explainer Script',
        'supporting'
      ),
    ],
    softSkills: ['Curiosity about society', 'Fair reasoning', 'Clear writing', 'Analytical mindset'],
    beginnerEntryRequirements: [
      'Economics and Mathematics in Class 11–12 (Commerce or Arts stream)',
      'B.A. or B.Sc. in Economics, Public Policy, or Social Sciences',
      'Enjoyment of reading current events and exploring data',
    ],
    projects: [
      {
        title: 'Local Market Price & Demand Mini Study',
        scope: 'Track prices of 5 everyday items over two weeks and write a simple explanation of why seasonal prices change.',
        skillsPracticed: ['Micro & Macroeconomics Basics', 'Statistics & Data Charts'],
      },
      {
        title: 'Community Improvement Policy Brief',
        scope: 'Pick one local topic (like public buses or parks) and write a 1-page brief outlining benefits, costs, and suggestions.',
        skillsPracticed: ['Policy Reading & Writing', 'Critical Thinking & Debate'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Economics Student', 'College', 'Study economic theory, math, and public data'],
      ['Entry', 'Research / Policy Associate', 'Early career', 'Gather data and draft research briefs'],
      ['Mid', 'Economist', 'Experienced', 'Advise banks, governments, or global development agencies'],
      ['Senior', 'Chief Economist / Policy Advisor', 'Leadership', 'Shape national or organizational economic strategy'],
    ]),
    relevantDegrees: ['economics', 'b.a. economics', 'b.sc. economics', 'public policy', 'commerce'],
    adjacentDegrees: ['mathematics', 'statistics', 'political science', 'finance'],
    interestKeywords: ['economics', 'policy', 'society', 'markets', 'data', 'commerce', 'current affairs'],
    goalKeywords: ['economist', 'economics', 'policy', 'public policy', 'research'],
    demandSummary: 'Economists work in central banks, research institutes, governments, NGOs, and global companies.',
  }),

  // =========================================================================
  // 4. ARTS, HUMANITIES & LAW
  // =========================================================================
  makeCareer({
    id: 'arts_lawyer',
    title: 'Lawyer / Legal Advocate',
    domain: 'Arts, Humanities & Law',
    broadCategory: 'arts',
    usefulSubjects: ['Civics & Political Science', 'History', 'English & Debate'],
    relatedCareerIds: ['arts_civil_services', 'arts_journalist', 'com_economist'],
    shortDescription: 'Understand laws, protect people’s rights, and solve disputes fairly.',
    roleDescription:
      'Lawyers help individuals, families, and organizations understand their rights and responsibilities. They research rules, write clear arguments, negotiate fair agreements, and represent people in court.',
    dayToDayResponsibilities: [
      'Read laws, contracts, and past cases carefully to find fair solutions.',
      'Listen to clients and explain legal choices in plain, reassuring language.',
      'Write clear legal summaries, agreements, and structured arguments.',
      'Speak confidently and respectfully in meetings, mediations, or courtrooms.',
    ],
    skills: [
      makeSkill(
        'Reading Comprehension & Legal Logic',
        ['law', 'civics', 'reading', 'logic', 'debate', 'humanities'],
        'Helps you spot important details and build fair, step-by-step arguments.',
        'Read one short constitution or consumer-rights article and summarize it in 4 bullet points.',
        'Student Guide to Everyday Consumer & Digital Rights',
        'critical'
      ),
      makeSkill(
        'Clear Persuasive Writing',
        ['writing', 'essays', 'english', 'communication'],
        'Law relies on clear, well-organized written arguments and agreements.',
        'Write a 1-page opinion piece supporting a school policy improvement with clear reasons.',
        'Well-Structured Persuasive Essay Portfolio',
        'critical'
      ),
      makeSkill(
        'Public Speaking & Debate',
        ['speaking', 'debate', 'moot court', 'presentation'],
        'Builds confidence when answering questions and defending a viewpoint.',
        'Join a school debate club or practice speaking for 2 minutes on both sides of a topic.',
        '2-Side Debate Preparation Dossier',
        'high'
      ),
      makeSkill(
        'Civics, History & Society',
        ['history', 'political science', 'civics', 'arts'],
        'Explains how laws evolved and how courts and parliaments work.',
        'Explore introductory civics and government lessons on Khan Academy.',
        'Timeline of Landmark Rights & Laws',
        'high'
      ),
      makeSkill(
        'Negotiation & Fair Problem Solving',
        ['negotiation', 'empathy', 'ethics'],
        'Many legal cases are solved peacefully through respectful negotiation.',
        'Practice finding a win-win compromise in a mock team disagreement.',
        'Simple Conflict Resolution Guide',
        'supporting'
      ),
    ],
    softSkills: ['Fairness', 'Confidence', 'Careful reading', 'Calm speaking'],
    beginnerEntryRequirements: [
      'Open to Arts, Commerce, or Science students after Class 12',
      '5-year Integrated Law degree (BA LLB / BBA LLB) or 3-year LLB after college',
      'Strong reading, writing, and debate curiosity',
    ],
    projects: [
      {
        title: 'Digital Safety & Student Rights Explainer',
        scope: 'Research basic online privacy and copyright rules for students and turn them into a clear 2-page awareness booklet.',
        skillsPracticed: ['Reading Comprehension & Legal Logic', 'Clear Persuasive Writing'],
      },
      {
        title: 'Mock Debate Case File',
        scope: 'Pick a real-world civic topic (like plastic bans or AI copyright) and write balanced arguments for both sides.',
        skillsPracticed: ['Public Speaking & Debate', 'Civics, History & Society'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Law Student / Moot Court', 'College', 'Study constitutional, civil, and corporate law'],
      ['Entry', 'Junior Advocate / Legal Associate', 'Early career', 'Draft briefs, research cases, and assist senior lawyers'],
      ['Mid', 'Practicing Lawyer / Legal Counsel', 'Experienced', 'Represent clients or advise organizations directly'],
      ['Senior', 'Senior Advocate / Partner / Judge', 'Leadership', 'Lead landmark cases or serve in the judiciary'],
    ]),
    relevantDegrees: ['ba llb', 'llb', 'law', 'political science', 'arts', 'humanities', 'history'],
    adjacentDegrees: ['commerce', 'economics', 'journalism', 'public policy'],
    interestKeywords: ['law', 'justice', 'debate', 'writing', 'civics', 'history', 'arts', 'humanities', 'rights'],
    goalKeywords: ['lawyer', 'advocate', 'law', 'judge', 'legal', 'llb', 'justice'],
    demandSummary: 'Lawyers work in courts, corporate legal teams, human-rights groups, media, and technology policy.',
  }),

  makeCareer({
    id: 'arts_civil_services',
    title: 'Civil Services & Public Administration',
    domain: 'Arts, Humanities & Law',
    broadCategory: 'arts',
    usefulSubjects: ['History', 'Geography', 'Civics / Political Science', 'Economics'],
    relatedCareerIds: ['arts_lawyer', 'com_economist', 'sci_environmental_scientist'],
    shortDescription: 'Serve communities, manage public programs, and help cities and regions run fairly.',
    roleDescription:
      'Civil servants work in government departments to improve schools, hospitals, transport, disaster relief, and local governance. They turn public policies into real services that help millions of citizens.',
    dayToDayResponsibilities: [
      'Meet with citizens and local teams to understand community needs.',
      'Plan and oversee public programs in education, health, or infrastructure.',
      'Read policy reports, budgets, and current affairs to make fair decisions.',
      'Coordinate calmly during emergencies or large public projects.',
    ],
    skills: [
      makeSkill(
        'General Awareness & Current Affairs',
        ['current affairs', 'civics', 'politics', 'news', 'history', 'geography'],
        'Understanding how communities and governance work is essential for public service.',
        'Read one quality news summary 3 times a week and note how policies help citizens.',
        'Monthly Civic Current Affairs Digest',
        'critical'
      ),
      makeSkill(
        'Clear Analytical Writing',
        ['writing', 'essays', 'communication', 'arts'],
        'Public leaders communicate clearly through crisp summaries and action plans.',
        'Practice writing a clear 300-word summary of a community issue and possible solutions.',
        'Local Community Improvement Proposal',
        'critical'
      ),
      makeSkill(
        'History, Geography & Economics Basics',
        ['history', 'geography', 'economics', 'social studies'],
        'Builds well-rounded perspective across society, culture, and development.',
        'Review social science foundations using OpenStax or school textbooks.',
        'Regional History & Geography Fact Sheet',
        'high'
      ),
      makeSkill(
        'Ethical Leadership & Teamwork',
        ['leadership', 'ethics', 'public service', 'teamwork'],
        'Integrity and fairness earn public trust.',
        'Volunteer in a school council, community drive, or peer mentoring activity.',
        'Community Service Reflection Journal',
        'high'
      ),
      makeSkill(
        'Problem Solving & Planning',
        ['planning', 'organization', 'problem solving'],
        'Helps turn big goals into practical, step-by-step programs.',
        'Map out the steps, volunteers, and checklist needed for a neighborhood cleanliness drive.',
        'Civic Event Action Plan',
        'supporting'
      ),
    ],
    softSkills: ['Integrity', 'Service mindset', 'Calm leadership', 'Broad curiosity'],
    beginnerEntryRequirements: [
      'Open to graduates from ANY stream (Arts, Science, Commerce, or Engineering)',
      'Strong habit of reading, clear writing, and understanding society',
      'Competitive public service examinations after graduation',
    ],
    projects: [
      {
        title: 'Better Neighborhood Civic Proposal',
        scope: 'Identify one everyday local challenge (like pedestrian safety or library access) and write a practical, respectful 2-page improvement plan.',
        skillsPracticed: ['Clear Analytical Writing', 'Problem Solving & Planning'],
      },
      {
        title: 'How Local Government Works — Visual Guide',
        scope: 'Create a simple diagram explaining how city councils, schools, and public utilities are organized.',
        skillsPracticed: ['General Awareness & Current Affairs', 'History, Geography & Economics Basics'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Engaged Student / Citizen', 'School / College', 'Build wide reading habits, ethics, and civic participation'],
      ['Entry', 'Junior Officer / Public Policy Fellow', 'Early career', 'Support local administration and public programs'],
      ['Mid', 'District / Department Administrator', 'Experienced', 'Lead education, health, or municipal services'],
      ['Senior', 'Senior Policy Secretary / Diplomat', 'Leadership', 'Guide national programs or international relations'],
    ]),
    relevantDegrees: ['b.a.', 'political science', 'history', 'public administration', 'economics', 'arts', 'humanities'],
    adjacentDegrees: ['any bachelor degree', 'law', 'science', 'engineering', 'commerce'],
    interestKeywords: ['public service', 'government', 'history', 'civics', 'society', 'leadership', 'arts', 'humanities'],
    goalKeywords: ['civil services', 'ias', 'government', 'public service', 'administration', 'diplomat'],
    demandSummary: 'Public administration and civil services offer lifelong opportunities to serve society across education, health, diplomacy, and governance.',
    entryBarrier: 'High',
  }),

  makeCareer({
    id: 'arts_journalist',
    title: 'Journalist & Media Writer',
    domain: 'Arts, Humanities & Law',
    broadCategory: 'arts',
    usefulSubjects: ['English / Languages', 'History', 'Media Studies', 'Current Affairs'],
    relatedCareerIds: ['arts_lawyer', 'voc_filmmaker', 'com_business_manager'],
    shortDescription: 'Investigate real stories, interview people, and share truthful news and articles.',
    roleDescription:
      'Journalists and media writers ask thoughtful questions, double-check facts, and tell stories through articles, podcasts, and videos that keep communities informed.',
    dayToDayResponsibilities: [
      'Research interesting topics and verify facts from trustworthy sources.',
      'Interview students, experts, or community members with respectful questions.',
      'Write clear, engaging articles, scripts, or newsletters.',
      'Edit drafts carefully for accuracy, fairness, and readability.',
    ],
    skills: [
      makeSkill(
        'Clear Storytelling & Writing',
        ['writing', 'journalism', 'english', 'storytelling', 'blogging', 'arts'],
        'Good writing grabs attention while staying honest and easy to read.',
        'Write a 400-word feature article about an inspiring teacher, club, or local shop.',
        'School Newsletter or Student Feature Article',
        'critical'
      ),
      makeSkill(
        'Fact-Checking & Research',
        ['research', 'fact checking', 'reading', 'verification'],
        'Checking sources carefully separates trustworthy journalism from rumors.',
        'Practice verifying a viral social media claim using at least two trusted news or official sources.',
        'Student Guide to Spotting Reliable Information',
        'critical'
      ),
      makeSkill(
        'Interviewing & Listening',
        ['interviewing', 'communication', 'listening', 'people'],
        'Thoughtful questions help people share meaningful stories.',
        'Prepare 6 open-ended questions and interview a family member or mentor about their work.',
        'Written Q&A Profile Interview',
        'high'
      ),
      makeSkill(
        'Digital Media & Audio/Video Basics',
        ['media', 'podcast', 'video', 'editing', 'social media'],
        'Modern journalism reaches readers through articles, short videos, and audio.',
        'Record a clean 2-minute audio summary of a school or science story.',
        '2-Minute Mini Podcast or Video Explainer',
        'high'
      ),
      makeSkill(
        'Media Ethics & Fairness',
        ['ethics', 'fairness', 'civics'],
        'Keeps reporting balanced, respectful, and honest.',
        'Read about why journalists always give people a fair chance to respond.',
        'Editorial Ethics Checklist for Student Writers',
        'supporting'
      ),
    ],
    softSkills: ['Curiosity', 'Honesty', 'Empathy', 'Meeting deadlines'],
    beginnerEntryRequirements: [
      'Open to Arts, Commerce, or Science students',
      'B.A. in Journalism, Mass Communication, English, or Literature',
      'A small collection of student articles, blogs, or videos is the best start',
    ],
    projects: [
      {
        title: 'Mini Student Magazine or Blog Issue',
        scope: 'Write 3 short pieces — one interview, one explainer, and one event review — formatted neatly as a small portfolio.',
        skillsPracticed: ['Clear Storytelling & Writing', 'Interviewing & Listening', 'Fact-Checking & Research'],
      },
      {
        title: '2-Minute Local Story Audio / Video Clip',
        scope: 'Script, record, and edit a short factual story about an interesting person or place in your community.',
        skillsPracticed: ['Digital Media & Audio/Video Basics', 'Media Ethics & Fairness'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Student Writer / Campus Reporter', 'School / College', 'Write articles, newsletters, or short scripts'],
      ['Entry', 'Junior Reporter / Content Writer', 'Early career', 'Cover stories, verify facts, and publish articles'],
      ['Mid', 'Feature Journalist / Producer', 'Experienced', 'Lead in-depth stories, podcasts, or video documentaries'],
      ['Senior', 'Editor / Media Director', 'Leadership', 'Guide newsrooms, publications, or independent media'],
    ]),
    relevantDegrees: ['journalism', 'mass communication', 'english', 'literature', 'media studies', 'arts'],
    adjacentDegrees: ['political science', 'history', 'sociology', 'film'],
    interestKeywords: ['writing', 'journalism', 'stories', 'media', 'news', 'reading', 'arts', 'communication'],
    goalKeywords: ['journalist', 'writer', 'reporter', 'editor', 'media', 'author'],
    demandSummary: 'Journalists and writers work in newsrooms, digital publications, documentary studios, podcasts, and editorial teams.',
  }),

  makeCareer({
    id: 'arts_teacher',
    title: 'Teacher & Educator',
    domain: 'Arts, Humanities & Law',
    broadCategory: 'arts',
    usefulSubjects: ['Your Favorite Subject', 'English & Communication', 'Psychology'],
    relatedCareerIds: ['health_psychologist', 'sci_research_scientist', 'arts_journalist'],
    shortDescription: 'Inspire students, explain ideas clearly, and help learners grow in confidence.',
    roleDescription:
      'Teachers and educators shape the future by making subjects understandable, encouraging curious questions, creating engaging lessons, and supporting students as they discover their strengths.',
    dayToDayResponsibilities: [
      'Plan friendly, engaging lessons and activities for a subject you love.',
      'Explain tricky ideas in simple ways using examples and stories.',
      'Give kind, helpful feedback so every student feels capable of improving.',
      'Design worksheets, quizzes, or digital learning materials.',
    ],
    skills: [
      makeSkill(
        'Subject Mastery',
        ['teaching', 'education', 'math', 'science', 'english', 'history', 'arts'],
        'Knowing a subject deeply helps you explain it simply.',
        'Pick one topic you enjoy and break it into 3 crystal-clear teaching steps.',
        'Beginner Study Guide on Your Favorite Subject',
        'critical'
      ),
      makeSkill(
        'Clear Explanation & Lesson Design',
        ['communication', 'teaching', 'lesson planning', 'presentation'],
        'Great lessons connect new ideas to everyday life.',
        'Design a fun 10-minute mini lesson with one real-world example and 3 practice questions.',
        '10-Minute Interactive Mini Lesson Plan',
        'critical'
      ),
      makeSkill(
        'Empathy & Student Encouragement',
        ['empathy', 'patience', 'mentoring', 'psychology'],
        'Students learn fastest when they feel safe to ask questions and make mistakes.',
        'Tutor a younger sibling or classmate on one tricky chapter patiently.',
        'Peer Tutoring Reflection Notes',
        'high'
      ),
      makeSkill(
        'Visual & Digital Teaching Tools',
        ['slides', 'canva', 'presentations', 'edtech'],
        'Clean diagrams and slides make lessons memorable.',
        'Create a neat 6-slide visual explainer for a school topic.',
        'Visual Revision Slide Deck',
        'high'
      ),
      makeSkill(
        'Organization & Feedback',
        ['organization', 'planning', 'feedback'],
        'Keeps classes smooth and helps track every student’s growth.',
        'Build a simple weekly revision checklist for a class topic.',
        'Weekly Revision Planner Sheet',
        'supporting'
      ),
    ],
    softSkills: ['Patience', 'Warmth', 'Creativity', 'Listening'],
    beginnerEntryRequirements: [
      'Any stream based on the subject you want to teach',
      'Bachelor’s degree in your subject + Education degree (B.Ed.) or teaching certificate',
      'Peer tutoring or helping younger students is a wonderful start',
    ],
    projects: [
      {
        title: 'Beginner Revision Booklet for Younger Students',
        scope: 'Create a friendly, illustrated 3-page guide explaining a tricky Class 8–10 topic with examples and practice questions.',
        skillsPracticed: ['Subject Mastery', 'Clear Explanation & Lesson Design', 'Visual & Digital Teaching Tools'],
      },
      {
        title: '5-Minute Concept Explainer Video or Deck',
        scope: 'Teach one concept clearly in 5 minutes using simple visuals and a quick quiz at the end.',
        skillsPracticed: ['Clear Explanation & Lesson Design', 'Empathy & Student Encouragement'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Peer Tutor / Education Student', 'School / College', 'Practice explaining ideas and studying your subject'],
      ['Entry', 'School Teacher / Learning Facilitator', 'Early career', 'Teach classes and create engaging lesson activities'],
      ['Mid', 'Senior Teacher / Curriculum Designer', 'Experienced', 'Design courses, books, or digital learning programs'],
      ['Senior', 'Principal / Education Leader / Professor', 'Leadership', 'Lead schools, universities, or educational innovation'],
    ]),
    relevantDegrees: ['b.ed', 'education', 'b.a.', 'b.sc.', 'b.com', 'teaching'],
    adjacentDegrees: ['psychology', 'english', 'mathematics', 'science'],
    interestKeywords: ['teaching', 'education', 'helping', 'mentoring', 'learning', 'arts', 'communication'],
    goalKeywords: ['teacher', 'educator', 'professor', 'tutor', 'teaching', 'education'],
    demandSummary: 'Teachers and curriculum designers are valued in schools, universities, and modern online learning platforms.',
  }),

  // =========================================================================
  // 5. DESIGN & CREATIVE FIELDS (Expanding beyond UX/Product Design)
  // =========================================================================
  makeCareer({
    id: 'des_graphic_designer',
    title: 'Graphic & Brand Designer',
    domain: 'Design & Creative Fields',
    broadCategory: 'design',
    usefulSubjects: ['Art & Visual Design', 'Computer Basics', 'English'],
    relatedCareerIds: ['ux_designer', 'des_architect', 'voc_filmmaker'],
    shortDescription: 'Create logos, posters, book covers, and visual identities that communicate clearly.',
    roleDescription:
      'Graphic designers combine colors, typography, layout, and illustration to make ideas instantly recognizable — from book covers and school event posters to global brand logos and packaging.',
    dayToDayResponsibilities: [
      'Sketch visual concepts for logos, posters, social graphics, and packaging.',
      'Choose clean fonts and balanced color palettes that fit the message.',
      'Use beginner-to-pro design tools like Canva, Figma, or vector editors.',
      'Listen to feedback and refine designs until they look sharp and readable.',
    ],
    skills: [
      makeSkill(
        'Layout, Color & Typography Basics',
        ['design', 'graphic design', 'typography', 'color', 'art', 'drawing'],
        'Good spacing, readable fonts, and balanced colors make any visual look professional.',
        'Study basic layout alignment and color contrast using Canva Design School or Figma Learn.',
        '3-Poster School Event Series',
        'critical'
      ),
      makeSkill(
        'Visual Design Tools (Figma / Canva)',
        ['figma', 'canva', 'illustrator', 'photoshop', 'design tools'],
        'Digital tools turn your sketches into crisp, shareable artwork.',
        'Recreate a clean book cover or event invitation in Figma or Canva.',
        'Original Book Cover Redesign',
        'critical'
      ),
      makeSkill(
        'Logo & Brand Identity Thinking',
        ['branding', 'logo', 'identity', 'creativity'],
        'Helps a small club or business look consistent and memorable everywhere.',
        'Design a simple logo, 2 colors, and 1 font pairing for an imaginary eco-friendly café.',
        'Mini Brand Identity Kit',
        'high'
      ),
      makeSkill(
        'Visual Storytelling',
        ['storytelling', 'illustration', 'creativity', 'art'],
        'Turns dry text into engaging infographics and posters.',
        'Convert a 1-page school science or history summary into a clean visual infographic.',
        'Educational Infographic Poster',
        'high'
      ),
      makeSkill(
        'Receiving Feedback & Iterating',
        ['feedback', 'communication', 'collaboration'],
        'Design gets stronger when you test whether other people understand it quickly.',
        'Show two poster drafts to 3 friends and improve the clearer version.',
        'Before-and-After Design Improvement Showcase',
        'supporting'
      ),
    ],
    softSkills: ['Visual taste', 'Creativity', 'Openness to feedback', 'Attention to detail'],
    beginnerEntryRequirements: [
      'Open to students from ANY stream (Arts, Commerce, or Science)',
      'Bachelor of Design (B.Des), Fine Arts (BFA), or strong visual portfolio',
      'Start anytime by designing posters, logos, and infographics for school clubs',
    ],
    projects: [
      {
        title: 'Mini Brand Kit for a Local Café or Club',
        scope: 'Design a clean logo, color palette, typography guide, and 1 promotional poster for an imaginary or school club.',
        skillsPracticed: ['Layout, Color & Typography Basics', 'Visual Design Tools (Figma / Canva)', 'Logo & Brand Identity Thinking'],
      },
      {
        title: 'School Subject Visual Infographic',
        scope: 'Turn a chapter you like into a clean, easy-to-read visual poster.',
        skillsPracticed: ['Visual Storytelling', 'Layout, Color & Typography Basics'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Student Designer', 'School / College', 'Build a small portfolio of posters, logos, and layouts'],
      ['Entry', 'Junior Graphic Designer', 'Early career', 'Create visual assets for brands, publishers, or studios'],
      ['Mid', 'Brand Designer / Visual Lead', 'Experienced', 'Design complete brand identities and campaigns'],
      ['Senior', 'Creative Director', 'Leadership', 'Guide visual direction across design teams and agencies'],
    ]),
    relevantDegrees: ['b.des', 'graphic design', 'visual communication', 'fine arts', 'bfa', 'design'],
    adjacentDegrees: ['media', 'marketing', 'architecture', 'arts'],
    interestKeywords: ['design', 'art', 'drawing', 'creativity', 'posters', 'branding', 'visual', 'graphics'],
    goalKeywords: ['graphic designer', 'brand designer', 'visual design', 'design', 'creative'],
    demandSummary: 'Graphic designers work in design studios, publishing houses, media teams, startups, and as independent creators.',
  }),

  makeCareer({
    id: 'des_architect',
    title: 'Architect',
    domain: 'Design & Creative Fields',
    broadCategory: 'design',
    usefulSubjects: ['Mathematics', 'Art & Sketching', 'Physics'],
    relatedCareerIds: ['eng_civil', 'des_graphic_designer', 'sci_environmental_scientist'],
    shortDescription: 'Design safe, beautiful, and eco-friendly homes, schools, parks, and cities.',
    roleDescription:
      'Architects blend creativity with engineering basics to design spaces where people live, learn, and gather. They sketch floor plans, think about sunlight and airflow, and collaborate with engineers to bring buildings to life.',
    dayToDayResponsibilities: [
      'Sketch building layouts and simple floor plans that feel bright and practical.',
      'Think about natural light, ventilation, safety, and eco-friendly materials.',
      'Build scale models or 3D digital previews of rooms and buildings.',
      'Work alongside civil engineers and clients during construction.',
    ],
    skills: [
      makeSkill(
        'Sketching & Spatial Thinking',
        ['sketching', 'drawing', 'architecture', 'design', '3d'],
        'Helps you imagine how rooms, light, and pathways feel in real 3D space.',
        'Draw a neat top-down floor plan of your classroom or dream study room.',
        'Dream Study Room Floor Plan & Sketch',
        'critical'
      ),
      makeSkill(
        'Geometry & Scale Measurement',
        ['math', 'geometry', 'measurement', 'physics'],
        'Accurate measurements keep buildings proportional, comfortable, and safe.',
        'Measure one room at home and draw it to scale (for example, 1 cm = 1 meter).',
        'Measured Scale Floor Plan Drawing',
        'critical'
      ),
      makeSkill(
        'Sustainable Building Basics',
        ['sustainability', 'green design', 'environment', 'ventilation'],
        'Good design uses natural daylight, shade, and cool airflow to save energy.',
        'Observe how sunlight enters your home at morning and afternoon and note ways to keep rooms cool.',
        'Eco-Friendly School Library Concept Sketch',
        'high'
      ),
      makeSkill(
        'Physical & Digital Model Making',
        ['modeling', 'cad', 'sketchup', 'cardboard model'],
        'Models let everyone see and walk through an idea before building it.',
        'Build a simple cardboard or paper scale model of a small reading pavilion.',
        'Cardboard Scale Model of a Community Reading Space',
        'high'
      ),
      makeSkill(
        'Design Presentation',
        ['presentation', 'communication', 'storytelling'],
        'Explains why every design choice makes the space better for people.',
        'Present your room or library plan on one clean sheet with labels.',
        'One-Sheet Architecture Concept Board',
        'supporting'
      ),
    ],
    softSkills: ['Spatial imagination', 'Patience', 'Practical creativity', 'Collaboration'],
    beginnerEntryRequirements: [
      'Mathematics (and Physics/Art helpful) in Class 11–12',
      'Bachelor of Architecture (B.Arch) degree + architecture aptitude test',
      'Sketchbook of spaces, buildings, and simple models is great early practice',
    ],
    projects: [
      {
        title: 'Dream Eco-Friendly School Library Plan',
        scope: 'Sketch a floor plan showing reading zones, big daylight windows, quiet corners, and greenery, with simple scale measurements.',
        skillsPracticed: ['Sketching & Spatial Thinking', 'Geometry & Scale Measurement', 'Sustainable Building Basics'],
      },
      {
        title: 'Cardboard Scale Model Pavilion',
        scope: 'Build a sturdy miniature park shelter or bus stop out of cardboard and photograph it from three angles.',
        skillsPracticed: ['Physical & Digital Model Making', 'Design Presentation'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Architecture Student (B.Arch)', 'College', 'Learn drafting, structures, history, and studio design'],
      ['Entry', 'Junior Architect', 'Early career', 'Prepare drawings, 3D models, and assist site visits'],
      ['Mid', 'Project Architect', 'Experienced', 'Lead residential, school, or public building designs'],
      ['Senior', 'Principal Architect / Urban Designer', 'Leadership', 'Shape skylines, campuses, and sustainable neighborhoods'],
    ]),
    relevantDegrees: ['b.arch', 'architecture', 'urban design', 'interior architecture'],
    adjacentDegrees: ['civil engineering', 'interior design', 'industrial design'],
    interestKeywords: ['architecture', 'buildings', 'sketching', 'design', 'spaces', 'homes', 'cities', 'math'],
    goalKeywords: ['architect', 'architecture', 'buildings', 'urban design', 'interior'],
    demandSummary: 'Architects design homes, schools, hospitals, green campuses, and public spaces across growing cities.',
  }),

  // =========================================================================
  // 6. CIVIL & CORE ENGINEERING (With Step-2 Sub-Areas!)
  // =========================================================================
  makeCareer({
    id: 'eng_civil',
    title: 'Civil Engineer',
    domain: 'Civil & Core Engineering',
    broadCategory: 'engineering',
    subArea: 'Civil Engineering',
    usefulSubjects: ['Mathematics', 'Physics', 'Geometry & Drawing'],
    relatedCareerIds: ['des_architect', 'eng_mechanical', 'sci_environmental_scientist'],
    shortDescription: 'Design and build safe bridges, roads, buildings, and clean water systems.',
    roleDescription:
      'Civil engineers plan and construct the foundations of everyday life — bridges, metro lines, safe buildings, dams, and clean water networks — making sure structures stay strong for decades.',
    dayToDayResponsibilities: [
      'Calculate how much weight and weather a bridge, road, or building must safely support.',
      'Read blueprints and check construction quality on project sites.',
      'Plan eco-friendly drainage, clean water supply, and safer roads.',
      'Work closely with architects, surveyors, and city planners.',
    ],
    skills: [
      makeSkill(
        'Mathematics & Physics Forces',
        ['physics', 'math', 'mathematics', 'geometry', 'mechanics', 'civil'],
        'Understanding gravity, balance, and triangles explains why bridges stay strong.',
        'Review forces, tension, compression, and basic geometry on Khan Academy Physics.',
        'Popsicle-Stick or Paper Truss Bridge Strength Test',
        'critical'
      ),
      makeSkill(
        'Structures & Materials Basics',
        ['structures', 'construction', 'materials', 'concrete', 'steel'],
        'Different materials like steel, stone, wood, and concrete handle weight differently.',
        'Explore how arches, beams, and trusses distribute weight in famous bridges.',
        'Illustrated Guide to 3 Famous Bridge Types',
        'critical'
      ),
      makeSkill(
        'Technical Drawing & Scale Plans',
        ['drawing', 'cad', 'blueprints', 'measurement'],
        'Clear drawings help builders construct designs accurately.',
        'Draw a neat front and top view of a simple footbridge with labeled dimensions.',
        'Labeled Footbridge Blueprint Sketch',
        'high'
      ),
      makeSkill(
        'Water & Sustainable Infrastructure',
        ['water', 'sustainability', 'environment', 'city planning'],
        'Modern civil engineers protect cities from flooding and save water.',
        'Study how rainwater harvesting collects and filters roof water.',
        'Simple Rainwater Harvesting Diagram for a Home',
        'high'
      ),
      makeSkill(
        'Safety & Project Planning',
        ['safety', 'planning', 'management'],
        'Keeps construction sites safe, on schedule, and within budget.',
        'Make a step-by-step build checklist and material list before constructing a model.',
        'Model Bridge Material & Safety Plan',
        'supporting'
      ),
    ],
    softSkills: ['Responsibility', 'Practical problem solving', 'Teamwork', 'Clear planning'],
    beginnerEntryRequirements: [
      'Physics, Chemistry, and Mathematics (PCM) in Class 11–12',
      'B.Tech / B.E. in Civil Engineering or Diploma in Civil Engineering',
      'Curiosity about how bridges, buildings, and roads work',
    ],
    projects: [
      {
        title: 'Paper or Craft-Stick Bridge Load Model',
        scope: 'Design and build a small triangle-truss bridge from paper or craft sticks, test how much weight it holds, and note what made it stronger.',
        skillsPracticed: ['Mathematics & Physics Forces', 'Structures & Materials Basics', 'Safety & Project Planning'],
      },
      {
        title: 'Rainwater Harvesting Blueprint for a School',
        scope: 'Sketch a clean labeled diagram showing how rainwater from a roof can be collected, filtered, and reused for gardens.',
        skillsPracticed: ['Technical Drawing & Scale Plans', 'Water & Sustainable Infrastructure'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Civil Engineering Student', 'College', 'Study mechanics, surveying, materials, and structural design'],
      ['Entry', 'Site / Junior Structural Engineer', 'Early career', 'Assist blueprints, testing, and construction supervision'],
      ['Mid', 'Project Civil Engineer', 'Experienced', 'Design bridges, roads, or eco-friendly water systems'],
      ['Senior', 'Chief Infrastructure Engineer', 'Leadership', 'Lead major metro, highway, or sustainable city projects'],
    ]),
    relevantDegrees: ['b.tech civil', 'civil engineering', 'structural engineering', 'pcm'],
    adjacentDegrees: ['architecture', 'environmental engineering', 'mechanical engineering'],
    interestKeywords: ['civil', 'bridges', 'buildings', 'construction', 'roads', 'physics', 'math', 'engineering'],
    goalKeywords: ['civil engineer', 'civil', 'bridges', 'construction', 'infrastructure', 'structures'],
    demandSummary: 'Civil engineers are essential for cities, transport networks, clean water systems, and climate-resilient buildings.',
  }),

  makeCareer({
    id: 'eng_mechanical',
    title: 'Mechanical Engineer',
    domain: 'Civil & Core Engineering',
    broadCategory: 'engineering',
    subArea: 'Mechanical Engineering',
    usefulSubjects: ['Physics', 'Mathematics', 'Hands-On Making'],
    relatedCareerIds: ['eng_robotics', 'eng_civil', 'eng_electrical'],
    shortDescription: 'Design machines, electric vehicles, wind turbines, and everyday moving devices.',
    roleDescription:
      'Mechanical engineers turn physics into working machines — from bicycles, electric cars, and clean-energy turbines to medical devices and factory robots.',
    dayToDayResponsibilities: [
      'Sketch and design moving parts, gears, and sturdy frames.',
      'Use physics principles to make machines safer, quieter, and more energy-efficient.',
      'Build and test small prototypes to see how parts handle heat and motion.',
      'Collaborate with electrical and software engineers on smart machines.',
    ],
    skills: [
      makeSkill(
        'Physics of Motion, Energy & Heat',
        ['physics', 'mechanics', 'energy', 'thermodynamics', 'mechanical'],
        'Explains how gears, engines, fans, and electric motors convert energy into motion.',
        'Study simple machines (levers, pulleys, gears) and energy transfer on Khan Academy Physics.',
        'Simple Pulley or Rubber-Band Car Experiment',
        'critical'
      ),
      makeSkill(
        'Mathematics & Problem Solving',
        ['math', 'mathematics', 'geometry', 'trigonometry'],
        'Helps calculate speed, force, and exact part sizes.',
        'Practice calculating speed, gear ratios, and surface areas in simple word problems.',
        'Bicycle Gear Ratio Explained — Mini Chart',
        'critical'
      ),
      makeSkill(
        '3D Sketching & CAD Basics',
        ['cad', '3d design', 'sketching', 'tinkercad', 'drawing'],
        'Digital 3D tools let you test parts on screen before building them.',
        'Create a simple 3D phone stand or gear wheel in a free browser tool like Tinkercad.',
        '3D-Designed Desk Organizer or Phone Stand',
        'high'
      ),
      makeSkill(
        'Hands-On Prototyping & Testing',
        ['prototyping', 'making', 'testing', 'engineering'],
        'Testing real cardboard or plastic prototypes reveals improvements quickly.',
        'Build a simple cardboard mechanical grabber arm and test picking up light objects.',
        'Cardboard Mechanical Grabber Prototype',
        'high'
      ),
      makeSkill(
        'Materials & Energy Efficiency',
        ['materials', 'clean energy', 'sustainability'],
        'Helps engineers build lighter, longer-lasting, eco-friendly machines.',
        'Compare how wind turbines and solar fans turn natural energy into motion.',
        'Mini Wind-Blade Shape Comparison Test',
        'supporting'
      ),
    ],
    softSkills: ['Curiosity about how things work', 'Patience', 'Hands-on creativity', 'Teamwork'],
    beginnerEntryRequirements: [
      'Physics, Chemistry, and Mathematics (PCM) in Class 11–12',
      'B.Tech / B.E. or Diploma in Mechanical Engineering',
      'Enjoyment of fixing things, building models, or learning how machines work',
    ],
    projects: [
      {
        title: 'Rubber-Band Powered Mini Vehicle',
        scope: 'Build a small rolling vehicle using cardboard, straws, and rubber bands, then test how wheel size changes distance traveled.',
        skillsPracticed: ['Physics of Motion, Energy & Heat', 'Hands-On Prototyping & Testing'],
      },
      {
        title: '3D Desk Tool in Tinkercad',
        scope: 'Design a simple 3D-printable phone stand or cable holder with neat measurements.',
        skillsPracticed: ['3D Sketching & CAD Basics', 'Mathematics & Problem Solving'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Mechanical Engineering Student', 'College', 'Learn mechanics, CAD, materials, and thermal science'],
      ['Entry', 'Junior Design / Manufacturing Engineer', 'Early career', 'Build CAD parts, test prototypes, and improve machines'],
      ['Mid', 'Mechanical Systems Engineer', 'Experienced', 'Lead electric vehicle, robotics, or clean-energy hardware'],
      ['Senior', 'Principal Engineer / R&D Lead', 'Leadership', 'Direct product engineering teams and next-gen machines'],
    ]),
    relevantDegrees: ['b.tech mechanical', 'mechanical engineering', 'automotive engineering', 'aerospace'],
    adjacentDegrees: ['mechatronics', 'robotics', 'civil engineering', 'physics'],
    interestKeywords: ['machines', 'cars', 'mechanics', 'physics', 'robots', 'engineering', 'building', 'energy'],
    goalKeywords: ['mechanical engineer', 'mechanical', 'machines', 'automotive', 'aerospace', 'robotics'],
    demandSummary: 'Mechanical engineers work in electric vehicles, clean energy, aerospace, robotics, and medical devices.',
  }),

  makeCareer({
    id: 'eng_electrical',
    title: 'Electrical Engineer',
    domain: 'Civil & Core Engineering',
    broadCategory: 'engineering',
    subArea: 'Electrical Engineering',
    usefulSubjects: ['Physics (Electricity & Magnetism)', 'Mathematics'],
    relatedCareerIds: ['eng_robotics', 'eng_mechanical', 'voc_renewable_tech'],
    shortDescription: 'Design solar power grids, safe electrical circuits, and clean-energy systems.',
    roleDescription:
      'Electrical engineers power modern life — designing everything from solar farms and electric vehicle chargers to safe home electricity and smart power grids.',
    dayToDayResponsibilities: [
      'Design and test simple to complex electrical circuits safely.',
      'Plan how solar panels, batteries, and power lines deliver steady electricity.',
      'Measure voltage and current to make systems efficient and safe.',
      'Troubleshoot power equipment and improve energy savings.',
    ],
    skills: [
      makeSkill(
        'Electricity & Simple Circuits',
        ['electricity', 'circuits', 'physics', 'electrical'],
        'Understanding voltage, current, and resistance is the foundation of all electrical systems.',
        'Explore circuits and Ohm’s law visually using Khan Academy Physics or Tinkercad Circuits.',
        'Simulated LED Traffic Light Circuit',
        'critical'
      ),
      makeSkill(
        'Mathematics & Calculations',
        ['math', 'mathematics', 'algebra', 'trigonometry'],
        'Used to calculate safe wire sizes, battery life, and power output.',
        'Calculate daily electricity usage (kWh) of 5 common home appliances.',
        'Home Electricity & Solar Savings Calculator',
        'critical'
      ),
      makeSkill(
        'Renewable Energy & Batteries',
        ['solar', 'renewable energy', 'batteries', 'clean energy'],
        'Clean power and battery storage are among the fastest-growing electrical fields.',
        'Learn how rooftop solar panels and inverters power a home.',
        'Rooftop Solar Power Explainer Diagram',
        'high'
      ),
      makeSkill(
        'Electrical Safety Habits',
        ['safety', 'testing', 'engineering'],
        'Safety rules protect people and equipment on every project.',
        'Learn how fuses, circuit breakers, and earthing protect homes.',
        'Home Electrical Safety Awareness Checklist',
        'high'
      ),
      makeSkill(
        'Circuit Diagrams & Documentation',
        ['diagrams', 'documentation', 'blueprints'],
        'Standard symbols let engineers around the world read each other’s circuits.',
        'Draw a neat labeled diagram of a battery, switch, resistor, and LED circuit.',
        'Beginner Circuit Symbols Reference Sheet',
        'supporting'
      ),
    ],
    softSkills: ['Safety focus', 'Logical troubleshooting', 'Curiosity', 'Teamwork'],
    beginnerEntryRequirements: [
      'Physics, Chemistry, and Mathematics (PCM) in Class 11–12',
      'B.Tech / B.E. or Diploma in Electrical Engineering',
      'Interest in circuits, solar power, and physics',
    ],
    projects: [
      {
        title: 'Home Electricity Audit & Solar Estimator',
        scope: 'List everyday household appliances, estimate weekly energy use, and calculate how much energy simple habits can save.',
        skillsPracticed: ['Mathematics & Calculations', 'Renewable Energy & Batteries'],
      },
      {
        title: 'Browser-Simulated Smart Lamp Circuit',
        scope: 'Use a free online circuit simulator (like Tinkercad Circuits) to wire a switch-controlled LED safely.',
        skillsPracticed: ['Electricity & Simple Circuits', 'Circuit Diagrams & Documentation'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Electrical Engineering Student', 'College', 'Study circuits, power systems, and electromagnetism'],
      ['Entry', 'Junior Electrical / Power Engineer', 'Early career', 'Test circuits, solar arrays, or industrial electrical systems'],
      ['Mid', 'Power Systems / EV Charging Engineer', 'Experienced', 'Design clean-energy grids or electric mobility hardware'],
      ['Senior', 'Principal Electrical Engineer', 'Leadership', 'Lead large power infrastructure or energy innovation'],
    ]),
    relevantDegrees: ['b.tech electrical', 'electrical engineering', 'eee', 'power engineering'],
    adjacentDegrees: ['electronics engineering', 'physics', 'renewable energy'],
    interestKeywords: ['electricity', 'solar', 'circuits', 'energy', 'physics', 'engineering', 'batteries'],
    goalKeywords: ['electrical engineer', 'electrical', 'power', 'solar', 'circuits', 'energy'],
    demandSummary: 'Electrical engineers are in high demand for solar energy, smart grids, electric vehicles, and modern buildings.',
  }),

  makeCareer({
    id: 'eng_robotics',
    title: 'Electronics & Robotics Engineer',
    domain: 'Civil & Core Engineering',
    broadCategory: 'engineering',
    subArea: 'Electronics & Robotics',
    usefulSubjects: ['Physics', 'Mathematics', 'Basic Coding'],
    relatedCareerIds: ['eng_mechanical', 'eng_electrical', 'ai_ml_engineer'],
    shortDescription: 'Combine sensors, microchips, and code to build helpful robots and smart devices.',
    roleDescription:
      'Electronics and robotics engineers create smart gadgets, medical helpers, drones, and automated machines by connecting sensors, motors, circuit boards, and simple software.',
    dayToDayResponsibilities: [
      'Connect sensors (like light or distance sensors) to small programmable boards.',
      'Write simple instructions that tell motors or lights how to react.',
      'Test prototypes step by step and fix wiring or logic mistakes.',
      'Collaborate with mechanical designers and software developers.',
    ],
    skills: [
      makeSkill(
        'Basic Electronics & Sensors',
        ['electronics', 'sensors', 'arduino', 'circuits', 'robotics'],
        'Sensors let smart devices see light, distance, or temperature.',
        'Explore beginner virtual Arduino circuits using Tinkercad Circuits.',
        'Virtual Automatic Night-Light Circuit',
        'critical'
      ),
      makeSkill(
        'Introductory Coding Logic',
        ['coding', 'python', 'c++', 'programming', 'logic'],
        'Simple if-then code tells a robot what action to take next.',
        'Practice basic loops and if-statements on freeCodeCamp or Khan Academy.',
        'Simple Sensor Decision Flowchart',
        'critical'
      ),
      makeSkill(
        'Mechanics & Motion Basics',
        ['physics', 'motors', 'robotics', 'mechanics'],
        'Helps you choose the right wheels, gears, and balance for moving robots.',
        'Learn how DC motors and servo motors move robot arms and wheels.',
        'Line-Following Robot Concept Diagram',
        'high'
      ),
      makeSkill(
        'Step-by-Step Debugging',
        ['debugging', 'testing', 'problem solving'],
        'Hardware rarely works on try #1 — calm testing finds the fix.',
        'Keep a short build log noting what failed and how you fixed it.',
        'Prototype Build & Fix Logbook',
        'high'
      ),
      makeSkill(
        'Project Documentation',
        ['documentation', 'writing', 'diagrams'],
        'Clear wiring sketches let others rebuild and improve your invention.',
        'Draw a neat wiring and parts list for your beginner circuit.',
        'Beginner Electronics Mini Guide',
        'supporting'
      ),
    ],
    softSkills: ['Persistence', 'Hands-on curiosity', 'Creative problem solving', 'Collaboration'],
    beginnerEntryRequirements: [
      'Physics and Mathematics in Class 11–12',
      'B.Tech / B.E. in Electronics (ECE), Mechatronics, or Robotics',
      'Free virtual circuit simulators let beginners start even without buying hardware',
    ],
    projects: [
      {
        title: 'Virtual Smart Plant-Watering Alert',
        scope: 'Design a virtual sensor circuit and logic diagram that turns on a light when soil gets too dry.',
        skillsPracticed: ['Basic Electronics & Sensors', 'Introductory Coding Logic'],
      },
      {
        title: 'Helpful School Robot Concept & Flowchart',
        scope: 'Sketch a small helper robot (like a library book sorter), list the sensors it would need, and map its step-by-step logic.',
        skillsPracticed: ['Mechanics & Motion Basics', 'Project Documentation'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Robotics Club / ECE Student', 'School / College', 'Build beginner circuits, sensors, and small robots'],
      ['Entry', 'Junior Embedded / Robotics Engineer', 'Early career', 'Program microcontrollers and test smart hardware'],
      ['Mid', 'Robotics Systems Engineer', 'Experienced', 'Build autonomous drones, medical bots, or smart devices'],
      ['Senior', 'Principal Robotics Architect', 'Leadership', 'Lead hardware-software robotics teams'],
    ]),
    relevantDegrees: ['electronics engineering', 'ece', 'robotics', 'mechatronics', 'electrical engineering'],
    adjacentDegrees: ['mechanical engineering', 'computer science', 'physics'],
    interestKeywords: ['robotics', 'electronics', 'arduino', 'drones', 'gadgets', 'sensors', 'engineering', 'hardware'],
    goalKeywords: ['robotics', 'electronics', 'hardware', 'embedded', 'robots', 'drones'],
    demandSummary: 'Electronics and robotics engineers work in smart devices, medical tech, drones, clean manufacturing, and space exploration.',
  }),

  // =========================================================================
  // 7. MEDIA, EDUCATION & VOCATIONAL / SKILL-BASED CAREERS
  // =========================================================================
  makeCareer({
    id: 'voc_filmmaker',
    title: 'Filmmaker & Digital Creator',
    domain: 'Media, Education & Vocational',
    broadCategory: 'vocational',
    usefulSubjects: ['Media Studies', 'English & Creative Writing', 'Art'],
    relatedCareerIds: ['arts_journalist', 'des_graphic_designer', 'com_business_manager'],
    shortDescription: 'Tell visual stories through short films, documentaries, editing, and educational videos.',
    roleDescription:
      'Filmmakers and digital creators combine scriptwriting, camera framing, sound, and video editing to inform, entertain, and move audiences across cinema, documentaries, and online platforms.',
    dayToDayResponsibilities: [
      'Write simple story outlines, scripts, and shot lists.',
      'Film scenes paying attention to natural light and clear audio.',
      'Edit clips, music, and captions into a smooth story.',
      'Share finished videos and learn from audience feedback.',
    ],
    skills: [
      makeSkill(
        'Storyboarding & Scriptwriting',
        ['writing', 'film', 'video', 'storytelling', 'media', 'creative'],
        'Every memorable video starts with a clear beginning, middle, and end.',
        'Write a 1-page script and 6-box storyboard for a 60-second short story.',
        '60-Second Short Film Storyboard',
        'critical'
      ),
      makeSkill(
        'Camera Framing & Lighting Basics',
        ['photography', 'camera', 'video', 'filmmaking'],
        'Simple framing and natural window light make even a phone camera look great.',
        'Take 5 practice photos showing wide, medium, and close-up framing.',
        '5-Shot Visual Storytelling Photo Set',
        'critical'
      ),
      makeSkill(
        'Video & Audio Editing',
        ['video editing', 'audio', 'editing', 'media'],
        'Clean cuts and clear sound keep viewers engaged.',
        'Edit a 1-minute educational or nature clip with neat titles and clear voiceover.',
        '1-Minute Mini Documentary Clip',
        'high'
      ),
      makeSkill(
        'Audience & Creative Planning',
        ['content', 'youtube', 'communication', 'planning'],
        'Helps you pick topics viewers genuinely enjoy and learn from.',
        'Plan a 3-episode mini series idea teaching something you know well.',
        '3-Part Educational Video Series Plan',
        'high'
      ),
      makeSkill(
        'Team Production & Ethics',
        ['teamwork', 'copyright', 'ethics'],
        'Using royalty-free music and crediting collaborators keeps work professional.',
        'Learn how Creative Commons and copyright-safe music work for creators.',
        'Creator Credits & Permission Checklist',
        'supporting'
      ),
    ],
    softSkills: ['Imagination', 'Story sense', 'Patience in editing', 'Collaboration'],
    beginnerEntryRequirements: [
      'Open to students from ANY stream',
      'Film, Media, or Mass Communication degree (or a strong portfolio of short videos)',
      'You can start practicing right away with a phone camera and free editing tools',
    ],
    projects: [
      {
        title: '1-Minute Neighborhood or School Mini Documentary',
        scope: 'Plan a storyboard, film 5–8 short clips in natural light, record clear narration, and edit a 60-second story.',
        skillsPracticed: ['Storyboarding & Scriptwriting', 'Camera Framing & Lighting Basics', 'Video & Audio Editing'],
      },
      {
        title: '3-Episode Explainer Series Outline',
        scope: 'Script 3 short educational videos explaining a favorite hobby or school topic clearly.',
        skillsPracticed: ['Audience & Creative Planning', 'Storyboarding & Scriptwriting'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Student Creator / Editor', 'School / College', 'Make short films, documentaries, and school event videos'],
      ['Entry', 'Assistant Editor / Production Associate', 'Early career', 'Support shoots, sound, and video editing'],
      ['Mid', 'Video Producer / Cinematographer', 'Experienced', 'Direct documentaries, brand films, or educational series'],
      ['Senior', 'Film Director / Creative Producer', 'Leadership', 'Lead major cinema, broadcast, or studio productions'],
    ]),
    relevantDegrees: ['film', 'media studies', 'mass communication', 'visual arts', 'multimedia'],
    adjacentDegrees: ['journalism', 'design', 'literature', 'marketing'],
    interestKeywords: ['film', 'video', 'youtube', 'photography', 'editing', 'media', 'storytelling', 'creative'],
    goalKeywords: ['filmmaker', 'video editor', 'creator', 'director', 'cinematographer', 'media'],
    demandSummary: 'Filmmakers and editors work in cinema, documentary studios, educational media, newsrooms, and digital agencies.',
  }),

  makeCareer({
    id: 'voc_culinary_chef',
    title: 'Culinary Arts & Chef',
    domain: 'Media, Education & Vocational',
    broadCategory: 'vocational',
    usefulSubjects: ['Home Science / Nutrition', 'Chemistry Basics', 'Business Basics'],
    relatedCareerIds: ['com_business_manager', 'voc_hospitality', 'health_pharmacist'],
    shortDescription: 'Craft delicious, nutritious food and run welcoming kitchens or bakeries.',
    roleDescription:
      'Chefs and culinary professionals combine flavor creativity, nutrition, kitchen hygiene, and teamwork to prepare memorable meals in restaurants, hotels, bakeries, and food startups.',
    dayToDayResponsibilities: [
      'Plan balanced menus and test fresh ingredients and recipes.',
      'Prepare dishes consistently while maintaining spotless kitchen hygiene.',
      'Manage ingredient budgets and avoid food waste.',
      'Coordinate calmly with a kitchen team during busy meal times.',
    ],
    skills: [
      makeSkill(
        'Cooking Techniques & Flavor Basics',
        ['cooking', 'baking', 'culinary', 'food', 'chef'],
        'Mastering heat, seasoning, and basic recipes unlocks endless creativity.',
        'Practice 3 foundational dishes from scratch and note what improves flavor and texture.',
        'Personal 5-Recipe Beginner Cookbook',
        'critical'
      ),
      makeSkill(
        'Food Safety & Nutrition',
        ['nutrition', 'hygiene', 'food safety', 'health'],
        'Clean preparation and balanced nutrition keep guests healthy.',
        'Learn basic food hygiene, safe storage temperatures, and balanced meal groups.',
        'Healthy 7-Day Student Lunch Menu Plan',
        'critical'
      ),
      makeSkill(
        'Recipe Costing & Zero-Waste Planning',
        ['budgeting', 'math', 'planning', 'business'],
        'Smart ingredient planning keeps kitchens sustainable and profitable.',
        'Calculate the ingredient cost per serving for one favorite homemade meal.',
        'Meal Costing & Zero-Waste Prep Sheet',
        'high'
      ),
      makeSkill(
        'Plating & Visual Presentation',
        ['presentation', 'creativity', 'design'],
        'People enjoy meals with their eyes before the first bite.',
        'Practice neat plating and take clear natural-light photos of 3 homemade dishes.',
        'Homemade Dish Photo Journal',
        'high'
      ),
      makeSkill(
        'Calm Kitchen Teamwork',
        ['teamwork', 'time management', 'organization'],
        'Prep checklists keep cooking calm, timely, and enjoyable.',
        'Prepare a 2-course family meal using a timed prep checklist.',
        'Timed Cooking Prep Plan',
        'supporting'
      ),
    ],
    softSkills: ['Creativity', 'Discipline', 'Stamina', 'Team spirit'],
    beginnerEntryRequirements: [
      'Open to students from ANY stream after Class 10 or 12',
      'Diploma or Degree in Culinary Arts / Hotel Management (or culinary apprenticeships)',
      'Hands-on curiosity in cooking, baking, and food hygiene',
    ],
    projects: [
      {
        title: 'Original 5-Recipe Healthy Student Cookbook',
        scope: 'Test, write clear step-by-step recipes, calculate per-serving cost, and photograph 5 simple nutritious dishes.',
        skillsPracticed: ['Cooking Techniques & Flavor Basics', 'Food Safety & Nutrition', 'Recipe Costing & Zero-Waste Planning'],
      },
      {
        title: 'Mini Café Menu Concept',
        scope: 'Design a balanced 6-item neighborhood café menu with ingredients, nutrition notes, and pricing.',
        skillsPracticed: ['Plating & Visual Presentation', 'Recipe Costing & Zero-Waste Planning'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Culinary Student / Home Cook', 'School / College', 'Master kitchen basics, hygiene, and foundational recipes'],
      ['Entry', 'Commis Chef / Junior Baker', 'Early career', 'Work at a kitchen station learning speed and precision'],
      ['Mid', 'Sous Chef / Pastry Chef', 'Experienced', 'Design seasonal dishes and guide junior cooks'],
      ['Senior', 'Executive Chef / Café Owner', 'Leadership', 'Lead a restaurant kitchen or run your own food brand'],
    ]),
    relevantDegrees: ['culinary arts', 'hotel management', 'hospitality', 'food science', 'nutrition'],
    adjacentDegrees: ['business', 'home science'],
    interestKeywords: ['cooking', 'baking', 'food', 'chef', 'culinary', 'nutrition', 'hospitality'],
    goalKeywords: ['chef', 'culinary', 'baker', 'restaurant', 'cooking', 'food'],
    demandSummary: 'Culinary professionals work in hotels, bakeries, restaurants, food media, nutrition kitchens, and their own cafés.',
  }),

  makeCareer({
    id: 'voc_renewable_tech',
    title: 'Renewable Energy Specialist',
    domain: 'Media, Education & Vocational',
    broadCategory: 'vocational',
    usefulSubjects: ['Science / Physics', 'Mathematics', 'Hands-On Technical Skills'],
    relatedCareerIds: ['eng_electrical', 'sci_environmental_scientist', 'eng_civil'],
    shortDescription: 'Install, test, and maintain solar panels, wind systems, and clean energy solutions.',
    roleDescription:
      'Renewable energy specialists bring clean electricity to homes, schools, farms, and businesses by planning, installing, and maintaining solar panels and battery systems safely.',
    dayToDayResponsibilities: [
      'Check roof sunlight angles and estimate how much solar power a building can make.',
      'Help assemble, wire, and test solar panels and battery inverters safely.',
      'Inspect clean-energy equipment regularly so it stays reliable.',
      'Explain simple energy-saving habits to families and schools.',
    ],
    skills: [
      makeSkill(
        'Solar & Clean Energy Basics',
        ['solar', 'renewable energy', 'clean energy', 'environment', 'physics'],
        'Explains how sunlight and wind turn into clean electricity.',
        'Learn how photovoltaic solar panels and batteries work via Khan Academy or public energy guides.',
        'School Rooftop Solar Feasibility Sketch',
        'critical'
      ),
      makeSkill(
        'Basic Electrical & Tool Safety',
        ['electricity', 'safety', 'circuits', 'vocational', 'technical'],
        'Safety checklists protect technicians and homeowners.',
        'Study basic electrical safety rules, fuses, and circuit symbols.',
        'Safe Solar Maintenance Checklist',
        'critical'
      ),
      makeSkill(
        'Energy Measurement & Math',
        ['math', 'energy', 'calculations', 'spreadsheets'],
        'Helps calculate energy output, battery backup hours, and cost savings.',
        'Read a household electricity bill and estimate how many solar panels could cover half of it.',
        'Home Energy Bill & Solar Savings Sheet',
        'high'
      ),
      makeSkill(
        'Hands-On Troubleshooting',
        ['troubleshooting', 'repair', 'hands-on', 'practical'],
        'Finding loose wires or shaded panels keeps clean energy running smoothly.',
        'Practice observing how shade changes light levels on a sunny windowsill.',
        'Sunlight & Shade Observation Log',
        'high'
      ),
      makeSkill(
        'Customer Explanation',
        ['communication', 'helping', 'sustainability'],
        'Helps families understand the benefits and care of clean energy.',
        'Write a friendly 1-page FAQ answering common questions about rooftop solar.',
        'Beginner Rooftop Solar FAQ Leaflet',
        'supporting'
      ),
    ],
    softSkills: ['Practical mindset', 'Safety discipline', 'Teamwork', 'Eco-consciousness'],
    beginnerEntryRequirements: [
      'Class 10 or Class 12 with Science/Maths helpful',
      'Vocational diploma (ITI / Polytechnic) or degree in Renewable Energy / Electrical Tech',
      'Practical hands-on skill pathway with strong real-world demand',
    ],
    projects: [
      {
        title: 'Home Sunlight & Energy Savings Study',
        scope: 'Observe sunny hours at your home and create a clear 1-page calculation of how energy-saving LEDs and solar panels reduce electricity bills.',
        skillsPracticed: ['Solar & Clean Energy Basics', 'Energy Measurement & Math'],
      },
      {
        title: 'Clean Energy Awareness Leaflet',
        scope: 'Design an easy-to-read guide explaining solar power basics and safety for neighbors or classmates.',
        skillsPracticed: ['Customer Explanation', 'Basic Electrical & Tool Safety'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Vocational / Science Trainee', 'School / Diploma', 'Learn electrical safety and solar basics'],
      ['Entry', 'Solar Installation Technician', 'Early career', 'Install and test home and school solar systems'],
      ['Mid', 'Clean Energy Site Supervisor', 'Experienced', 'Oversee commercial solar and battery installations'],
      ['Senior', 'Green Energy Entrepreneur / Project Lead', 'Leadership', 'Run a local clean-energy service or lead large projects'],
    ]),
    relevantDegrees: ['diploma electrical', 'renewable energy', 'iti', 'polytechnic', 'electrical engineering'],
    adjacentDegrees: ['environmental science', 'physics', 'mechanical engineering'],
    interestKeywords: ['solar', 'renewable', 'clean energy', 'hands-on', 'environment', 'electricity', 'vocational'],
    goalKeywords: ['solar', 'renewable energy', 'technician', 'clean energy', 'vocational'],
    demandSummary: 'Clean-energy technicians and specialists are growing rapidly as homes, farms, and cities adopt solar and wind power.',
    entryBarrier: 'Accessible',
  }),

  makeCareer({
    id: 'voc_sports_coach',
    title: 'Sports Coach & Fitness Specialist',
    domain: 'Media, Education & Vocational',
    broadCategory: 'vocational',
    usefulSubjects: ['Physical Education', 'Biology Basics', 'Team Sports'],
    relatedCareerIds: ['health_physiotherapist', 'arts_teacher', 'voc_culinary_chef'],
    shortDescription: 'Train athletes, design safe fitness plans, and build teamwork and discipline.',
    roleDescription:
      'Sports coaches and fitness specialists help students, athletes, and everyday people improve stamina, skills, injury prevention, and confidence through encouraging training.',
    dayToDayResponsibilities: [
      'Plan fun, safe practice drills and warm-up routines.',
      'Observe players’ technique and give clear, motivating tips.',
      'Teach healthy hydration, rest, and sportsmanship.',
      'Organize friendly matches and track steady improvement.',
    ],
    skills: [
      makeSkill(
        'Sports Rules & Training Basics',
        ['sports', 'fitness', 'coaching', 'athletics', 'physical education'],
        'Knowing rules and safe drills builds skill and fairness.',
        'Outline a 30-minute beginner practice session for your favorite sport.',
        'Beginner 30-Minute Sports Practice Plan',
        'critical'
      ),
      makeSkill(
        'Body Fitness, Nutrition & Recovery',
        ['nutrition', 'biology', 'health', 'hydration', 'exercise'],
        'Proper rest, stretching, and healthy food prevent injuries.',
        'Learn basic hydration, warm-up, and balanced sports nutrition principles.',
        'Young Athlete Warm-Up & Hydration Guide',
        'critical'
      ),
      makeSkill(
        'Motivation & Leadership',
        ['leadership', 'coaching', 'teamwork', 'communication'],
        'Great coaches build confidence whether a team wins or loses.',
        'Lead a warm-up or friendly team game during school sports period.',
        'Team Sportsmanship & Fair Play Charter',
        'high'
      ),
      makeSkill(
        'Performance Tracking',
        ['tracking', 'spreadsheets', 'goals'],
        'Simple logs show athletes how their stamina or speed grows over time.',
        'Track your own jogging, skipping, or plank progress neatly for 3 weeks.',
        '3-Week Personal Fitness Progress Tracker',
        'high'
      ),
      makeSkill(
        'First Aid & Safety',
        ['first aid', 'safety', 'injury prevention'],
        'Helps coaches respond calmly to minor sprains or fatigue.',
        'Learn basic R.I.C.E. rest and hydration safety rules.',
        'Sports Field Safety Checklist',
        'supporting'
      ),
    ],
    softSkills: ['Energy', 'Encouragement', 'Fairness', 'Discipline'],
    beginnerEntryRequirements: [
      'Open to students from ANY stream (Physical Education or Biology helpful)',
      'B.P.Ed., Sports Science degree, or recognized coaching certifications',
      'Active participation in school or community sports',
    ],
    projects: [
      {
        title: '4-Week Beginner Stamina & Mobility Plan',
        scope: 'Create a safe, beginner-friendly daily 15-minute movement routine with warm-ups, hydration reminders, and a progress chart.',
        skillsPracticed: ['Sports Rules & Training Basics', 'Body Fitness, Nutrition & Recovery', 'Performance Tracking'],
      },
      {
        title: 'Youth Sports Drill Handbook',
        scope: 'Illustrate 5 fun skill drills for younger students learning your favorite sport.',
        skillsPracticed: ['Motivation & Leadership', 'First Aid & Safety'],
      },
    ],
    progression: makeProgression([
      ['Start', 'Student Athlete / Assistant Coach', 'School / College', 'Play actively and help organize beginner drills'],
      ['Entry', 'Certified Fitness Trainer / School Coach', 'Early career', 'Coach youth teams or guide beginner fitness'],
      ['Mid', 'Sports Performance Coach', 'Experienced', 'Work with academies, clubs, or competitive athletes'],
      ['Senior', 'Head Coach / Sports Director', 'Leadership', 'Lead athletic programs, academies, or wellness centers'],
    ]),
    relevantDegrees: ['b.p.ed', 'physical education', 'sports science', 'kinesiology', 'fitness coaching'],
    adjacentDegrees: ['physiotherapy', 'nutrition', 'education'],
    interestKeywords: ['sports', 'fitness', 'coaching', 'athletics', 'football', 'cricket', 'running', 'health'],
    goalKeywords: ['coach', 'sports', 'fitness', 'athlete', 'trainer', 'physical education'],
    demandSummary: 'Sports coaches and fitness specialists work in schools, academies, clubs, wellness centers, and sports organizations.',
    entryBarrier: 'Accessible',
  }),
];
