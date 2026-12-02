import type {
  BroadCareerCategoryId,
  CareerCatalogEntry,
  CareerDomainName,
  CareerMarketContext,
  CareerProgressionStep,
  CareerSkillRequirement,
  EntryBarrierLevel,
  LearningStyle,
} from '../types/domain';
import {
  BROAD_CAREER_CATEGORIES,
  MULTI_STREAM_CAREERS,
  getBroadCategoryMeta,
  inferBroadCategoryFromDomain,
} from './multiStreamCareers.ts';

export { BROAD_CAREER_CATEGORIES, getBroadCategoryMeta, inferBroadCategoryFromDomain };

const CURATED_DATASET_LABEL =
  'Curated CareerOS Reference Dataset (Non-Live Estimate)' as const;

interface SkillBlueprint {
  name: string;
  aliases: string[];
  targetProficiency: number;
  importance: 'critical' | 'high' | 'supporting';
  whyItMatters: string;
  suggestedLearningActivity: string;
  suggestedPortfolioProject: string;
}

function skill(
  name: string,
  aliases: string[],
  targetProficiency: number,
  importance: 'critical' | 'high' | 'supporting',
  whyItMatters: string,
  suggestedLearningActivity: string,
  suggestedPortfolioProject: string
): CareerSkillRequirement {
  return {
    name,
    aliases,
    targetProficiency,
    importance,
    whyItMatters,
    suggestedLearningActivity,
    suggestedPortfolioProject,
  };
}

function market(
  demandLevel: CareerMarketContext['demandLevel'],
  demandSummary: string,
  entryBarrier: EntryBarrierLevel,
  typicalBeginnerBarriers: string[],
  commonEntryRequirements: string[],
  emergingTechnologies: string[]
): CareerMarketContext {
  return {
    demandLevel,
    demandSummary,
    entryBarrier,
    typicalBeginnerBarriers,
    commonEntryRequirements,
    emergingTechnologies,
    datasetLabel: CURATED_DATASET_LABEL,
  };
}

function progression(
  entries: Array<[string, string, string, string]>
): CareerProgressionStep[] {
  return entries.map(([level, title, typicalExperience, focus]) => ({
    level,
    title,
    typicalExperience,
    focus,
  }));
}

// Reusable skill library entries so gap explanations stay rich, specific, and consistent
const SKILL_LIB: Record<string, SkillBlueprint> = {
  typescript: skill(
    'TypeScript & JavaScript',
    ['typescript', 'ts', 'javascript', 'js', 'es6'],
    80,
    'critical',
    'Core language for typed web applications, reliable component contracts, and modern full-stack codebases.',
    'Complete a strict-mode TypeScript refactor of a state-heavy interactive app with generics and discriminated unions.',
    'Build a typed multi-step workflow planner with schema validation and keyboard shortcuts.'
  ),
  react: skill(
    'React & Component Architecture',
    ['react', 'next.js', 'nextjs', 'frontend', 'vue', 'angular', 'svelte'],
    78,
    'critical',
    'Powers modern production interfaces; employers test state modeling, performance, and reusable UI design.',
    'Build custom hooks, accessible dialog patterns, and async data fetching states without UI boilerplate libraries.',
    'Ship an interactive analytics workspace with filterable tables, charts, and URL-synced views.'
  ),
  css_a11y: skill(
    'CSS Systems & Web Accessibility',
    ['css', 'tailwind', 'html', 'accessibility', 'wcag', 'a11y', 'responsive'],
    75,
    'high',
    'Ensures interfaces work across viewports, keyboard navigation, and screen readers in production products.',
    'Audit an existing web app against WCAG 2.1 AA contrast, focus management, and semantic landmarks.',
    'Create a responsive design-token component library with light/dark parity and keyboard support.'
  ),
  backend_apis: skill(
    'Backend APIs & Auth Design',
    ['node', 'node.js', 'express', 'backend', 'rest', 'graphql', 'fastapi', 'django', 'spring', 'go'],
    78,
    'critical',
    'Services need validated API boundaries, clear error handling, pagination, and secure session/auth flows.',
    'Design and test a REST API with input validation, rate limiting, and structured error envelopes.',
    'Build a multi-user task & webhook service with role-based permissions and integration tests.'
  ),
  databases_sql: skill(
    'SQL & Relational Data Modeling',
    ['sql', 'postgresql', 'postgres', 'mysql', 'database', 'databases', 'sqlite', 'prisma', 'drizzle', 'mongodb'],
    78,
    'critical',
    'Almost every engineering and analytics role relies on schema normalization, indexing, and efficient queries.',
    'Practice window functions, CTEs, composite indexes, and query-plan analysis on a 100k-row dataset.',
    'Design a normalized transactional schema with migration scripts and benchmarked reporting queries.'
  ),
  dsa: skill(
    'Data Structures & Algorithms',
    ['dsa', 'algorithms', 'data structures', 'leetcode', 'c++', 'java', 'problem solving'],
    78,
    'high',
    'Foundation for writing efficient code and passing technical internship and new-grad coding interviews.',
    'Solve 45 curated problems across trees, graphs, heaps, sliding windows, and dynamic programming with complexity notes.',
    'Implement a visual pathfinding or task-dependency scheduler demonstrating graph traversal trade-offs.'
  ),
  git_testing: skill(
    'Git Workflows & Automated Testing',
    ['git', 'github', 'testing', 'jest', 'vitest', 'playwright', 'ci/cd', 'unit testing'],
    72,
    'supporting',
    'Signals engineering discipline—teams expect clean PR hygiene, reproducible builds, and regression tests.',
    'Write unit and end-to-end tests wired into a GitHub Actions workflow on every pull request.',
    'Add automated test coverage, linting, and release notes to an open-source or capstone repository.'
  ),
  mobile_dev: skill(
    'Mobile Frameworks (React Native / Flutter / Swift)',
    ['react native', 'flutter', 'swift', 'kotlin', 'ios', 'android', 'mobile'],
    78,
    'critical',
    'Cross-platform or native mobile mastery determines UI fluidity, offline resilience, and app-store readiness.',
    'Build a multi-screen mobile app with navigation stacks, persistent local storage, and gesture handling.',
    'Ship an offline-first habit or campus transit tracker with smooth animations and state sync.'
  ),
  system_design: skill(
    'System Design & Distributed Concepts',
    ['system design', 'architecture', 'microservices', 'caching', 'redis', 'kafka', 'distributed systems'],
    72,
    'high',
    'Connects individual code modules to scalable production systems using caching, queues, and fault tolerance.',
    'Write two concise architecture decision records (ADRs) covering caching, idempotency, and horizontal scaling.',
    'Build a rate-limited URL shortener or job queue worker with background retries and metrics.'
  ),
  python: skill(
    'Python Engineering',
    ['python', 'py', 'pandas', 'numpy', 'scipy'],
    82,
    'critical',
    'Primary language across AI, machine learning, data science, security scripting, and quantitative analysis.',
    'Master idiomatic Python typing, virtual environments, vectorized NumPy/Pandas workflows, and pytest.',
    'Create a modular Python CLI & data processing pipeline with strict type hints and automated tests.'
  ),
  ml_pytorch: skill(
    'Machine Learning & PyTorch',
    ['pytorch', 'tensorflow', 'scikit-learn', 'sklearn', 'machine learning', 'ml', 'deep learning', 'keras'],
    78,
    'critical',
    'Core modeling stack for training, fine-tuning, and evaluating supervised and neural architectures.',
    'Train, regularize, and compare baseline vs neural models with clean train/validation/test splits.',
    'Build an end-to-end model training & error-analysis notebook with reproducible evaluation metrics.'
  ),
  llm_genai: skill(
    'LLM Engineering & Retrieval (RAG)',
    ['llm', 'genai', 'generative ai', 'rag', 'prompt engineering', 'langchain', 'embeddings', 'ai', 'agents'],
    76,
    'critical',
    'Production AI roles demand structured outputs, grounded retrieval pipelines, latency control, and eval harnesses.',
    'Implement a semantic search + structured JSON extraction workflow with automated evaluation test cases.',
    'Build a citation-grounded technical documentation assistant with an offline accuracy benchmark.'
  ),
  nlp: skill(
    'Natural Language Processing',
    ['nlp', 'transformers', 'huggingface', 'tokenization', 'text classification', 'linguistics'],
    78,
    'critical',
    'Specializes in language representation, embeddings, sequence labeling, and domain-adapted text pipelines.',
    'Fine-tune or evaluate transformer encoders on classification, NER, and semantic similarity tasks.',
    'Build a multi-label document triage and entity extraction pipeline with confusion-matrix diagnostics.'
  ),
  math_stats: skill(
    'Statistics, Probability & Experimentation',
    ['statistics', 'probability', 'math', 'linear algebra', 'calculus', 'a/b testing', 'experimentation', 'bayesian'],
    78,
    'critical',
    'Separates rigorous modeling and product decisions from noisy correlations or flawed experiments.',
    'Work through hypothesis testing, confidence intervals, power calculations, and regression diagnostics.',
    'Design and analyze a simulated A/B test report detailing sample size, guardrail metrics, and decision rules.'
  ),
  mlops: skill(
    'Model Evaluation & MLOps',
    ['mlops', 'docker', 'evaluation', 'deployment', 'monitoring', 'fastapi', 'mlflow'],
    70,
    'high',
    'Models create value only when reliably packaged, monitored for drift, and tested against edge cases.',
    'Containerize a model inference API with latency benchmarking and automated evaluation regressions.',
    'Deploy a versioned inference service with reproducible eval dashboards and latency budgets.'
  ),
  data_viz: skill(
    'BI & Data Visualization',
    ['tableau', 'power bi', 'looker', 'visualization', 'matplotlib', 'excel', 'dashboards', 'analytics'],
    75,
    'high',
    'Translates raw warehouse tables into clear executive narratives that drive operational action.',
    'Rebuild a cluttered report into an executive KPI dashboard with clear hierarchy and drill-downs.',
    'Publish an interactive funnel & cohort retention dashboard using real public datasets.'
  ),
  dbt_etl: skill(
    'Data Modeling & Transformation (dbt / ETL)',
    ['dbt', 'etl', 'elt', 'airflow', 'spark', 'bigquery', 'snowflake', 'data warehouse', 'data engineering'],
    76,
    'critical',
    'Analytics engineering bridges raw operational data and clean, tested semantic tables used across the company.',
    'Model staging, intermediate, and mart layers with automated schema and uniqueness tests.',
    'Build a dimensional star-schema warehouse pipeline with documented lineage and freshness checks.'
  ),
  business_acumen: skill(
    'Business Metrics & Stakeholder Framing',
    ['business analysis', 'metrics', 'kpi', 'communication', 'storytelling', 'excel', 'strategy', 'finance'],
    74,
    'high',
    'Analysts and PMs succeed by tying quantitative findings directly to revenue, retention, and cost levers.',
    'Write three 1-page decision memos translating funnel data into concrete recommendations and trade-offs.',
    'Create a SaaS unit-economics and churn diagnostic case study with prioritized recommendations.'
  ),
  product_strategy: skill(
    'Product Discovery & Roadmapping',
    ['product management', 'product strategy', 'roadmapping', 'prd', 'prioritization', 'discovery', 'agile'],
    78,
    'critical',
    'Product roles revolve around identifying high-leverage user problems and sequencing solutions under constraints.',
    'Draft a complete PRD including problem framing, non-goals, success metrics, edge cases, and rollout phases.',
    'Publish a teardown and 2-quarter product roadmap for an existing student or SaaS tool.'
  ),
  user_research: skill(
    'User Research & Usability Testing',
    ['user research', 'usability', 'interviews', 'ux', 'synthesis', 'personas', 'journey mapping'],
    78,
    'critical',
    'Prevents building the wrong product by grounding design and roadmap bets in observed user behavior.',
    'Conduct 5 structured usability sessions, synthesize findings into affinity maps, and prioritize top friction points.',
    'Deliver a research synthesis deck linking interview evidence directly to redesigned task flows.'
  ),
  figma_design: skill(
    'Figma & Design Systems',
    ['figma', 'design systems', 'ui', 'prototyping', 'wireframing', 'visual design', 'sketch'],
    82,
    'critical',
    'Standard craft environment for modern product design teams, component tokens, and developer handoff.',
    'Build a responsive multi-breakpoint prototype using Auto Layout, variables, and reusable component states.',
    'Create a documented UI kit and clickable end-to-end mobile + desktop product case study.'
  ),
  interaction_ia: skill(
    'Interaction Design & Information Architecture',
    ['interaction design', 'ia', 'flows', 'micro-interactions', 'prototyping', 'ux design', 'navigation'],
    80,
    'critical',
    'Turns complex multi-step workflows into intuitive navigation, clear state feedback, and low cognitive load.',
    'Map complete happy paths, empty states, error recovery, and motion transitions for a complex workflow.',
    'Redesign an onboarding or checkout flow with before/after task-time validation.'
  ),
  linux_networking: skill(
    'Linux & Networking Fundamentals',
    ['linux', 'networking', 'tcp/ip', 'dns', 'http', 'bash', 'shell', 'unix'],
    80,
    'critical',
    'Every cloud, DevOps, SRE, and security role depends on understanding processes, permissions, TLS, and routing.',
    'Practice Linux process inspection, systemd, SSH hardening, DNS tracing, and shell automation scripts.',
    'Write a server hardening & network diagnostics toolkit with automated health verification.'
  ),
  cloud_arch: skill(
    'Cloud Architecture (AWS / GCP / Azure)',
    ['aws', 'gcp', 'azure', 'cloud', 'iam', 'vpc', 'serverless', 'cloud architecture'],
    80,
    'critical',
    'Modern infrastructure lives on managed cloud primitives—IAM least privilege, VPCs, compute, and managed DBs.',
    'Deploy a multi-tier web app with private networking, least-privilege IAM roles, and cost budgets.',
    'Architect and document a highly available cloud deployment with failover and cost analysis.'
  ),
  containers_k8s: skill(
    'Containers & Kubernetes',
    ['docker', 'kubernetes', 'k8s', 'containers', 'helm', 'ecs'],
    76,
    'critical',
    'Standard runtime packaging and orchestration layer for scalable backend and platform engineering teams.',
    'Write multi-stage Dockerfiles and deploy services with health probes, resource limits, and rolling updates.',
    'Orchestrate a multi-service application locally on Kind/Minikube with automated rollout verification.'
  ),
  iac_cicd: skill(
    'Infrastructure as Code & CI/CD',
    ['terraform', 'ci/cd', 'github actions', 'iac', 'ansible', 'devops', 'pulumi'],
    76,
    'critical',
    'Eliminates manual drift by making infrastructure changes reviewable, versioned, and repeatable.',
    'Provision cloud or container environments declaratively with plan/apply checks inside a CI pipeline.',
    'Build a Terraform + GitHub Actions template supporting staging and production environments.'
  ),
  observability: skill(
    'Observability, SLOs & Incident Response',
    ['observability', 'prometheus', 'grafana', 'logging', 'monitoring', 'sre', 'reliability', 'opentelemetry'],
    75,
    'high',
    'Enables teams to detect degradation early, measure reliability budgets, and run blameless postmortems.',
    'Instrument structured logs, latency histograms, and alert thresholds around an API service.',
    'Build an SLO dashboard with simulated fault injection and a structured incident postmortem.'
  ),
  sec_ops: skill(
    'Security Operations, SIEM & Threat Analysis',
    ['security', 'siem', 'soc', 'incident response', 'threat modeling', 'cybersecurity', 'forensics', 'wireshark'],
    78,
    'critical',
    'Core capability for identifying suspicious telemetry, triaging alerts, and containing real threats.',
    'Analyze packet captures and authentication logs to write detection rules mapped to MITRE ATT&CK.',
    'Build a home-lab SIEM detection playbook demonstrating alert triage and containment steps.'
  ),
  appsec: skill(
    'Application Security & OWASP Defense',
    ['owasp', 'appsec', 'web security', 'pentesting', 'xss', 'sqli', 'auth', 'secure coding', 'burp'],
    80,
    'critical',
    'Prevents injection, broken access control, and auth flaws before code reaches production.',
    'Audit sample web applications against OWASP Top 10 flaws and write regression tests proving remediation.',
    'Publish a secure-coding review tool or vulnerability remediation report with verified patches.'
  ),
  cloud_sec: skill(
    'Cloud IAM & Infrastructure Hardening',
    ['cloud security', 'iam', 'zero trust', 'kms', 'secrets', 'devsecops', 'compliance'],
    78,
    'critical',
    'Cloud breaches most commonly stem from misconfigured identities, public buckets, and leaked credentials.',
    'Audit IAM policies for least privilege and automate misconfiguration checks in CI using policy-as-code.',
    'Create an automated Terraform security scanner and cloud IAM hardening baseline.'
  ),
  quant_finance: skill(
    'Financial Markets & Quantitative Modeling',
    ['finance', 'fintech', 'markets', 'economics', 'derivatives', 'portfolio', 'risk', 'accounting', 'quant'],
    78,
    'critical',
    'FinTech and quant roles require fluency in risk, pricing, liquidity, payments, and time-series dynamics.',
    'Model portfolio risk metrics (Sharpe, VaR, drawdown) and payment-unit economics using historical data.',
    'Build a backtested factor or credit-risk scoring study with out-of-sample validation.'
  ),
  low_latency_cpp: skill(
    'Numerical Computing & High-Performance Code',
    ['c++', 'rust', 'numpy', 'scipy', 'numerical', 'optimization', 'stochastic', 'algorithms'],
    78,
    'high',
    'Quantitative research and trading infrastructure rely on fast numerical execution and clean mathematical code.',
    'Benchmark pure Python vs vectorized NumPy/C++ implementations of Monte Carlo or order-book simulations.',
    'Implement a vectorized Monte Carlo option pricer or limit order-book simulator with benchmarks.'
  ),
  product_ops: skill(
    'Workflow Automation & Product Operations',
    ['operations', 'process', 'jira', 'linear', 'sql', 'analytics', 'automation', 'experimentation', 'enablement'],
    74,
    'high',
    'Product Ops scales product teams by tightening launch readiness, feedback loops, and self-serve telemetry.',
    'Design a unified customer-feedback taxonomy and automated launch-readiness dashboard.',
    'Build a product feedback & release-health tracker linking support tags to roadmap priorities.'
  ),
};

const LEGACY_TECH_CAREERS: readonly CareerCatalogEntry[] = [
  // =========================================================================
  // A. SOFTWARE ENGINEERING (5)
  // =========================================================================
  {
    id: 'swe_frontend',
    title: 'Frontend Developer',
    domain: 'Software Engineering',
    shortDescription:
      'Architect fast, accessible web interfaces and interactive design systems in TypeScript and React.',
    roleDescription:
      'Frontend Developers own the browser experience—translating product workflows and design systems into resilient, responsive, accessible web applications with crisp state management and measurable performance.',
    dayToDayResponsibilities: [
      'Implement responsive UI components and complex interactive flows in React and TypeScript.',
      'Collaborate with product designers and backend engineers on API contracts and edge states.',
      'Optimize Core Web Vitals, bundle sizes, keyboard accessibility, and cross-browser reliability.',
      'Write unit and end-to-end UI tests and review pull requests for maintainability.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.typescript,
      SKILL_LIB.react,
      SKILL_LIB.css_a11y,
      SKILL_LIB.git_testing,
      SKILL_LIB.dsa,
    ],
    requiredSoftSkills: [
      'Visual & product craft sensitivity',
      'Cross-functional collaboration with designers',
      'Clear written technical communication',
      'User empathy and debugging patience',
    ],
    beginnerEntryRequirements: [
      '2–3 deployed interactive web apps demonstrating clean state management and responsive design.',
      'Solid command of JavaScript/TypeScript fundamentals, async flows, and browser DevTools.',
      'Working knowledge of Git pull requests and basic automated testing.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Accessible Design-System Data Explorer',
        scope: 'Build a keyboard-navigable table + chart workspace with saved filters and light/dark themes.',
        skillsPracticed: ['TypeScript', 'React', 'Accessibility'],
      },
      {
        title: 'Offline-Resilient Study & Task Studio',
        scope: 'Implement optimistic UI updates, local persistence, undo history, and drag-free keyboard controls.',
        skillsPracticed: ['State Architecture', 'CSS Systems', 'Testing'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Frontend Developer', '0–2 yrs', 'Component implementation, bug fixes, test coverage'],
      ['Mid', 'Frontend Engineer', '2–4 yrs', 'Feature ownership, performance profiling, API ergonomics'],
      ['Senior', 'Senior Frontend Engineer', '4–7 yrs', 'Design-system architecture, frontend platform strategy'],
      ['Staff', 'Staff UI / Frontend Architect', '7+ yrs', 'Org-wide web architecture and developer velocity'],
    ]),
    relevantDegrees: ['computer science', 'software engineering', 'web development', 'human-computer interaction', 'information technology'],
    adjacentDegrees: ['computer engineering', 'design', 'information systems', 'data science', 'mathematics'],
    interestKeywords: ['web', 'frontend', 'ui', 'design systems', 'developer tools', 'interfaces', 'accessibility', 'browsers', 'animation', 'react'],
    goalKeywords: ['frontend', 'web developer', 'ui engineer', 'react', 'software engineering', 'product engineering'],
    recommendedWeeklyHours: 10,
    estimatedRampWeeks: 14,
    bestLearningStyles: ['Project-Based Building', 'Interactive Reading & Docs'],
    marketContext: market(
      'High',
      'Steady hiring across SaaS, consumer apps, and internal tooling; strong preference for engineers fluent in TypeScript, performance, and full-stack collaboration.',
      'Accessible',
      [
        'High volume of entry-level applicants with similar tutorial clone portfolios.',
        'Interviews increasingly test vanilla JS/TS fundamentals, accessibility, and practical debugging over trivia.',
      ],
      ['Deployed portfolio projects', 'TypeScript & React fluency', 'Technical coding assessment'],
      ['React Server Components', 'WebAssembly UI tooling', 'AI-assisted interface patterns', 'Design token compilers']
    ),
  },
  {
    id: 'swe_backend',
    title: 'Backend Developer',
    domain: 'Software Engineering',
    shortDescription:
      'Design reliable APIs, relational data models, authentication flows, and scalable server architectures.',
    roleDescription:
      'Backend Developers build the core business logic, APIs, databases, and background processing engines that keep applications fast, secure, and consistent under load.',
    dayToDayResponsibilities: [
      'Design and implement REST/GraphQL APIs with rigorous validation and authentication.',
      'Model relational schemas, write performant queries, and manage safe database migrations.',
      'Build asynchronous queues, webhooks, and third-party service integrations.',
      'Monitor latency, error budgets, and automated integration test suites.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.backend_apis,
      SKILL_LIB.databases_sql,
      SKILL_LIB.dsa,
      SKILL_LIB.system_design,
      SKILL_LIB.git_testing,
    ],
    requiredSoftSkills: [
      'Systems thinking and edge-case rigor',
      'Clear API documentation habits',
      'Incident debugging composure',
      'Trade-off communication across teams',
    ],
    beginnerEntryRequirements: [
      'Proficiency in at least one backend language (TypeScript/Node, Python, Java, or Go).',
      'Demonstrated ability to design normalized SQL schemas and secure REST APIs.',
      'Strong grasp of HTTP semantics, authentication, and data structures.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Multi-Tenant Event & Webhook API',
        scope: 'Build an authenticated REST service with PostgreSQL migrations, idempotency keys, and retry queues.',
        skillsPracticed: ['Backend APIs', 'SQL Modeling', 'Testing'],
      },
      {
        title: 'Distributed Rate Limiter & Analytics Collector',
        scope: 'Implement sliding-window rate limiting, structured logging, and load-test benchmarks.',
        skillsPracticed: ['System Design', 'Caching', 'Performance'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Backend Engineer', '0–2 yrs', 'API endpoints, schema changes, unit/integration tests'],
      ['Mid', 'Backend Engineer', '2–4 yrs', 'Service ownership, query optimization, reliability'],
      ['Senior', 'Senior Backend Engineer', '4–7 yrs', 'Distributed architecture, high-throughput scaling'],
      ['Staff', 'Staff Systems Engineer', '7+ yrs', 'Cross-service platform architecture and technical direction'],
    ]),
    relevantDegrees: ['computer science', 'software engineering', 'computer engineering', 'information technology'],
    adjacentDegrees: ['electrical engineering', 'mathematics', 'data science', 'information systems'],
    interestKeywords: ['backend', 'distributed systems', 'apis', 'databases', 'architecture', 'developer tools', 'open source', 'systems', 'performance'],
    goalKeywords: ['backend', 'api', 'distributed systems', 'server', 'software engineering', 'infrastructure'],
    recommendedWeeklyHours: 12,
    estimatedRampWeeks: 16,
    bestLearningStyles: ['Project-Based Building', 'Interactive Reading & Docs'],
    marketContext: market(
      'Very High',
      'Consistently strong demand across startups and enterprise platforms for engineers who can ship maintainable, secure services.',
      'Moderate',
      [
        'Beginners often neglect database indexing, auth security, and automated tests in sample projects.',
        'Technical screens evaluate both algorithmic problem solving and practical API/data modeling.',
      ],
      ['Deployed API with real database', 'Data structures & algorithms proficiency', 'Clean Git & test discipline'],
      ['Edge runtimes', 'Event-driven architectures', 'Typed ORMs & Postgres extensions', 'AI tool-calling backends']
    ),
  },
  {
    id: 'swe_fullstack',
    title: 'Full-Stack Developer',
    domain: 'Software Engineering',
    shortDescription:
      'Own end-to-end product features from database schemas and APIs to polished user interfaces.',
    roleDescription:
      'Full-Stack Developers bridge frontend experience and backend engineering—moving quickly to ship cohesive features across React/TypeScript UIs, server APIs, authentication, and persistent databases.',
    dayToDayResponsibilities: [
      'Architect and ship vertical product slices across UI, API routes, and database tables.',
      'Maintain shared TypeScript types and validation schemas across client and server boundaries.',
      'Debug production issues spanning browser state, network requests, and SQL queries.',
      'Partner directly with founders, PMs, and designers to iterate on live user feedback.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.typescript,
      SKILL_LIB.react,
      SKILL_LIB.backend_apis,
      SKILL_LIB.databases_sql,
      SKILL_LIB.git_testing,
    ],
    requiredSoftSkills: [
      'End-to-end ownership mindset',
      'Pragmatic scoping under ambiguity',
      'Product-minded engineering judgment',
      'Clear communication with non-technical peers',
    ],
    beginnerEntryRequirements: [
      'At least two live full-stack applications with real persistence, validation, and authentication.',
      'Comfort moving between React UI components, REST APIs, and SQL queries.',
      'Working familiarity with deployment workflows and debugging full request lifecycles.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Collaborative Project & Milestone Tracker',
        scope: 'Full-stack TypeScript app with role-based permissions, relational DB, search, and automated tests.',
        skillsPracticed: ['TypeScript', 'React', 'Backend APIs', 'SQL'],
      },
      {
        title: 'Student Portfolio & Feedback Exchange',
        scope: 'End-to-end platform featuring structured reviews, persistent state, and responsive layouts.',
        skillsPracticed: ['Full-Stack Architecture', 'Auth', 'UI Craft'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Full-Stack Developer', '0–2 yrs', 'Shipping end-to-end product features with mentorship'],
      ['Mid', 'Product Engineer', '2–4 yrs', 'Owning complete product surfaces and architecture'],
      ['Senior', 'Senior Full-Stack Engineer', '4–7 yrs', 'Leading multi-quarter product engineering tracks'],
      ['Staff', 'Principal Product Engineer', '7+ yrs', 'Defining technical strategy across product lines'],
    ]),
    relevantDegrees: ['computer science', 'software engineering', 'information systems', 'computer engineering'],
    adjacentDegrees: ['data science', 'electrical engineering', 'mathematics', 'human-computer interaction'],
    interestKeywords: ['full-stack', 'web', 'product engineering', 'startups', 'developer tools', 'distributed systems', 'open source', 'saas'],
    goalKeywords: ['full-stack', 'fullstack', 'software engineering', 'product engineer', 'startup', 'internship'],
    recommendedWeeklyHours: 12,
    estimatedRampWeeks: 16,
    bestLearningStyles: ['Project-Based Building', 'Mentorship & Peer Study'],
    marketContext: market(
      'Very High',
      'One of the broadest entry funnels in tech—especially valued at high-growth startups and product-led software companies.',
      'Moderate',
      [
        'Breadth can lead to shallow depth if database modeling or frontend quality is neglected.',
        'Standing out requires shipped, well-documented apps rather than boilerplate CRUD clones.',
      ],
      ['2+ deployed full-stack apps', 'TypeScript/React + Backend/SQL fluency', 'Strong debugging skills'],
      ['End-to-end type safety', 'AI workflow integrations', 'Serverless Postgres', 'Automated browser testing']
    ),
  },
  {
    id: 'swe_mobile',
    title: 'Mobile Application Developer',
    domain: 'Software Engineering',
    shortDescription:
      'Build high-craft iOS, Android, and cross-platform mobile experiences engineered for touch and offline use.',
    roleDescription:
      'Mobile Application Developers create responsive native or cross-platform apps that excel in touch ergonomics, offline caching, battery efficiency, and seamless backend synchronization.',
    dayToDayResponsibilities: [
      'Build smooth mobile screens, navigation flows, and gesture interactions in React Native, Flutter, Swift, or Kotlin.',
      'Implement offline-first local storage, background sync, and resilient API error handling.',
      'Profile frame rates, memory footprints, and cold-start latency across physical devices.',
      'Coordinate release pipelines, crash telemetry, and App Store / Play Store guidelines.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.mobile_dev,
      SKILL_LIB.typescript,
      SKILL_LIB.backend_apis,
      SKILL_LIB.git_testing,
      SKILL_LIB.dsa,
    ],
    requiredSoftSkills: [
      'Attention to tactile interaction polish',
      'Device-constraint problem solving',
      'Collaboration with product & design teams',
      'Disciplined release quality habits',
    ],
    beginnerEntryRequirements: [
      '1–2 complete mobile apps runnable on simulator/device with real API integration and offline caching.',
      'Understanding of mobile navigation stacks, lifecycle states, and responsive screen layouts.',
      'Clean Git history and automated component/logic tests.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Offline-First Campus Study & Habit Companion',
        scope: 'Cross-platform app with local persistence, notification reminders, and analytics charts.',
        skillsPracticed: ['Mobile Frameworks', 'Local Storage', 'UI Polish'],
      },
      {
        title: 'Real-Time Split Expense & Trip Ledger',
        scope: 'Mobile app integrating REST API sync, optimistic updates, and clean form validation.',
        skillsPracticed: ['API Integration', 'State Management', 'Testing'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Mobile Developer', '0–2 yrs', 'Screen implementation, API integration, bug triage'],
      ['Mid', 'Mobile Engineer', '2–4 yrs', 'Core feature architecture, offline sync, performance'],
      ['Senior', 'Senior Mobile Engineer', '4–7 yrs', 'Cross-platform architecture, native bridges, release infra'],
      ['Staff', 'Staff Mobile Architect', '7+ yrs', 'Mobile platform direction across iOS and Android orgs'],
    ]),
    relevantDegrees: ['computer science', 'software engineering', 'computer engineering', 'mobile computing'],
    adjacentDegrees: ['human-computer interaction', 'information technology', 'design'],
    interestKeywords: ['mobile', 'ios', 'android', 'apps', 'consumer products', 'ux', 'interfaces', 'react native', 'flutter'],
    goalKeywords: ['mobile', 'ios', 'android', 'app developer', 'react native', 'flutter'],
    recommendedWeeklyHours: 11,
    estimatedRampWeeks: 15,
    bestLearningStyles: ['Project-Based Building', 'Structured Video & Courses'],
    marketContext: market(
      'High',
      'Strong sustained demand in consumer tech, FinTech, healthcare, and commerce where mobile is the primary user surface.',
      'Moderate',
      [
        'Requires understanding platform-specific quirks (permissions, lifecycle, store review) beyond web basics.',
        'Smaller entry cohort than general web, so published or demoable apps stand out quickly.',
      ],
      ['Demoable iOS/Android app', 'Mobile framework fluency', 'API & local persistence skills'],
      ['On-device ML inference', 'Cross-platform Kotlin Multiplatform / React Native New Architecture', 'Passkeys & biometric auth']
    ),
  },
  {
    id: 'swe_general',
    title: 'Software Engineer',
    domain: 'Software Engineering',
    shortDescription:
      'Solve core algorithmic, systems, and application engineering challenges across scalable software platforms.',
    roleDescription:
      'Generalist Software Engineers design, test, and maintain foundational software systems across backend services, developer tooling, and product surfaces—emphasizing computer science fundamentals and long-term reliability.',
    dayToDayResponsibilities: [
      'Write clean, well-tested production code in TypeScript, Python, Java, Go, or C++.',
      'Participate in design reviews, decompose ambiguous engineering tasks, and analyze system bottlenecks.',
      'Maintain high code quality through peer reviews, automated CI checks, and observability.',
      'Collaborate across engineering squads to deliver reliable, maintainable platform capabilities.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.dsa,
      SKILL_LIB.backend_apis,
      SKILL_LIB.databases_sql,
      SKILL_LIB.system_design,
      SKILL_LIB.git_testing,
    ],
    requiredSoftSkills: [
      'Structured analytical problem solving',
      'Constructive code review communication',
      'Ownership of reliability and edge cases',
      'Adaptability across languages and stacks',
    ],
    beginnerEntryRequirements: [
      'Strong command of data structures, algorithms, and complexity analysis.',
      'Fluency in at least one mainstream typed or systems language plus SQL and Git.',
      'Evidence of building non-trivial software projects with tests and clear architecture.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Mini Search & Indexing Engine',
        scope: 'Build an inverted index with ranking, query parsing, REST API, and latency benchmarks.',
        skillsPracticed: ['Data Structures', 'Backend APIs', 'Benchmarking'],
      },
      {
        title: 'Automated Code & Dependency Health Analyzer',
        scope: 'Create a CLI and web dashboard parsing repository metadata and generating structured reports.',
        skillsPracticed: ['Systems Thinking', 'Testing', 'Architecture'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Software Engineer I', '0–2 yrs', 'Well-scoped feature delivery, testing, codebase mastery'],
      ['Mid', 'Software Engineer II', '2–4 yrs', 'Independent design and execution of medium-to-large systems'],
      ['Senior', 'Senior Software Engineer', '4–7 yrs', 'Cross-team technical leadership, system architecture'],
      ['Staff', 'Staff / Principal Engineer', '7+ yrs', 'Multi-year architectural vision and engineering leverage'],
    ]),
    relevantDegrees: ['computer science', 'software engineering', 'computer engineering'],
    adjacentDegrees: ['electrical engineering', 'mathematics', 'physics', 'data science'],
    interestKeywords: ['distributed systems', 'algorithms', 'developer tools', 'open source', 'systems', 'compilers', 'software', 'architecture'],
    goalKeywords: ['software engineer', 'swe', 'big tech', 'internship', 'systems', 'engineering'],
    recommendedWeeklyHours: 14,
    estimatedRampWeeks: 18,
    bestLearningStyles: ['Project-Based Building', 'Interactive Reading & Docs'],
    marketContext: market(
      'Very High',
      'Largest structured university internship and new-grad hiring track across major technology companies and enterprises.',
      'Competitive',
      [
        'Algorithmic interview bar at large technology companies requires sustained, structured practice.',
        'Standing out in resume screening requires concrete technical impact metrics on projects.',
      ],
      ['Strong DSA interview readiness', 'Clean multi-layer software projects', 'CS fundamentals (OS, DB, Networks)'],
      ['AI-augmented engineering workflows', 'High-throughput distributed storage', 'Rust/Go systems adoption', 'Automated verification']
    ),
  },

  // =========================================================================
  // B. AI & MACHINE LEARNING (5)
  // =========================================================================
  {
    id: 'ai_engineer',
    title: 'AI Engineer',
    domain: 'AI & Machine Learning',
    shortDescription:
      'Build production AI-powered software integrating foundation models, retrieval pipelines, and rigorous evaluations.',
    roleDescription:
      'AI Engineers bridge software engineering and applied foundation models—building reliable LLM workflows, semantic retrieval (RAG), tool-calling agents, and evaluation harnesses that ship safely to real users.',
    dayToDayResponsibilities: [
      'Architect server-side LLM pipelines with structured outputs, guardrails, and fallback handling.',
      'Build hybrid vector + lexical retrieval systems and benchmark answer faithfulness.',
      'Design automated evaluation datasets to measure accuracy, latency, and token cost across model versions.',
      'Integrate AI capabilities cleanly into full-stack web applications and APIs.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.llm_genai,
      SKILL_LIB.python,
      SKILL_LIB.backend_apis,
      SKILL_LIB.mlops,
      SKILL_LIB.typescript,
    ],
    requiredSoftSkills: [
      'Empirical evaluation mindset',
      'Product judgment around AI reliability',
      'Clear communication of probabilistic failure modes',
      'Rapid prototyping with engineering rigor',
    ],
    beginnerEntryRequirements: [
      'Solid software engineering foundation in Python or TypeScript with REST API experience.',
      'Hands-on projects implementing retrieval pipelines, structured schemas, and quantitative evals.',
      'Understanding of latency, cost, grounding, and prompt-injection defenses.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Grounded Technical Docs Assistant with Eval Suite',
        scope: 'Build a citation-backed Q&A service with 40 golden test cases measuring recall and hallucination rate.',
        skillsPracticed: ['LLM Engineering', 'Evaluation', 'Backend APIs'],
      },
      {
        title: 'Structured Resume & Job Spec Matcher',
        scope: 'Extract typed competency graphs with deterministic scoring + optional model synthesis.',
        skillsPracticed: ['Python', 'Structured Outputs', 'TypeScript'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior AI Engineer', '0–2 yrs', 'Prompt/RAG pipelines, eval scripts, API integrations'],
      ['Mid', 'AI Engineer', '2–4 yrs', 'Production agent workflows, retrieval optimization, cost/latency'],
      ['Senior', 'Senior AI Engineer', '4–7 yrs', 'End-to-end AI platform architecture and safety governance'],
      ['Staff', 'Staff Applied AI Architect', '7+ yrs', 'Company-wide AI strategy and multi-model orchestration'],
    ]),
    relevantDegrees: ['computer science', 'artificial intelligence', 'data science', 'software engineering'],
    adjacentDegrees: ['computer engineering', 'mathematics', 'electrical engineering', 'cognitive science'],
    interestKeywords: ['applied ai', 'ai', 'llm', 'genai', 'agents', 'developer tools', 'nlp', 'machine learning', 'automation'],
    goalKeywords: ['ai engineer', 'artificial intelligence', 'llm', 'genai', 'applied ai', 'agent'],
    recommendedWeeklyHours: 12,
    estimatedRampWeeks: 15,
    bestLearningStyles: ['Project-Based Building', 'Interactive Reading & Docs'],
    marketContext: market(
      'Very High',
      'Rapidly expanding role across both AI-native startups and established SaaS companies embedding foundation models into core workflows.',
      'Moderate',
      [
        'Many candidate portfolios stop at simple API wrappers without retrieval evaluation or reliability testing.',
        'Employers look for strong software engineering fundamentals alongside AI fluency.',
      ],
      ['Deployed AI system with quantitative evals', 'Python/TypeScript API engineering', 'Understanding of RAG & safety'],
      ['Structured tool-calling agents', 'Multimodal pipelines', 'Automated LLM-as-judge evals', 'Hybrid vector search']
    ),
  },
  {
    id: 'ai_ml_engineer',
    title: 'Machine Learning Engineer',
    domain: 'AI & Machine Learning',
    shortDescription:
      'Train, optimize, and deploy predictive and deep-learning models at production scale.',
    roleDescription:
      'Machine Learning Engineers design data pipelines, train statistical and neural models in PyTorch or scikit-learn, and build scalable serving infrastructure that turns research ideas into dependable production systems.',
    dayToDayResponsibilities: [
      'Prepare clean feature pipelines and reproducible training datasets.',
      'Train, tune, and benchmark classical ML and deep-learning architectures in PyTorch.',
      'Optimize model inference latency, quantization, and batch/real-time serving.',
      'Monitor live model drift, calibration, and business KPI impact post-deployment.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.python,
      SKILL_LIB.ml_pytorch,
      SKILL_LIB.math_stats,
      SKILL_LIB.mlops,
      SKILL_LIB.databases_sql,
    ],
    requiredSoftSkills: [
      'Scientific rigor and hypothesis discipline',
      'Patience for iterative error analysis',
      'Cross-team alignment with data & infra engineers',
      'Translating model metrics to business impact',
    ],
    beginnerEntryRequirements: [
      'Strong Python, linear algebra, probability, and PyTorch/scikit-learn fundamentals.',
      'Portfolio demonstrating feature engineering, baseline comparisons, and deployed inference.',
      'Solid software engineering and SQL skills for handling real datasets.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Demand Forecasting & Drift Monitoring Pipeline',
        scope: 'Compare gradient boosting vs neural baselines, containerize inference, and track validation drift.',
        skillsPracticed: ['Python', 'Machine Learning', 'MLOps'],
      },
      {
        title: 'Vision or Tabular Defect Classifier with Error Analysis',
        scope: 'Train a PyTorch model with class-imbalance handling, calibration curves, and fast API serving.',
        skillsPracticed: ['PyTorch', 'Statistics', 'Evaluation'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior ML Engineer', '0–2 yrs', 'Feature pipelines, baseline training, evaluation automation'],
      ['Mid', 'Machine Learning Engineer', '2–4 yrs', 'Production modeling systems, online experimentation'],
      ['Senior', 'Senior ML Engineer', '4–7 yrs', 'Large-scale ranking/rec/foundation model infrastructure'],
      ['Staff', 'Staff ML Architect', '7+ yrs', 'Org-wide modeling roadmap and compute efficiency'],
    ]),
    relevantDegrees: ['computer science', 'machine learning', 'artificial intelligence', 'data science', 'statistics'],
    adjacentDegrees: ['mathematics', 'physics', 'electrical engineering', 'computer engineering'],
    interestKeywords: ['machine learning', 'deep learning', 'applied ai', 'pytorch', 'research', 'algorithms', 'data', 'optimization'],
    goalKeywords: ['machine learning', 'ml engineer', 'deep learning', 'ai', 'modeling'],
    recommendedWeeklyHours: 15,
    estimatedRampWeeks: 22,
    bestLearningStyles: ['Structured Video & Courses', 'Project-Based Building'],
    marketContext: market(
      'Very High',
      'High compensation and strong demand in recommendation systems, autonomous systems, biotech, and AI labs.',
      'High',
      [
        'Higher mathematical and engineering bar than general web roles; many postings favor strong project/research proof or graduate coursework.',
        'Interviews combine DSA coding, ML theory, and system design.',
      ],
      ['PyTorch/sklearn fluency', 'Strong math/stats & Python', 'Deployed ML project with rigorous validation'],
      ['Parameter-efficient fine-tuning (LoRA)', 'Inference optimization (vLLM/ONNX)', 'Feature stores', 'Multimodal encoders']
    ),
  },
  {
    id: 'ai_genai_dev',
    title: 'Generative AI Developer',
    domain: 'AI & Machine Learning',
    shortDescription:
      'Create multimodal generative workflows, agentic tools, and interactive AI product experiences.',
    roleDescription:
      'Generative AI Developers specialize in building user-facing generative text, code, audio, and visual workflows—combining prompt architecture, streaming UX, structured schemas, and safe tool orchestration.',
    dayToDayResponsibilities: [
      'Design streaming, low-latency generative interfaces backed by secure server-side APIs.',
      'Engineer structured JSON generation, function calling, and multi-step tool workflows.',
      'Build safety filters, citation checks, and human-in-the-loop review states.',
      'Iterate rapidly on prompt templates and user feedback analytics to improve output quality.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.llm_genai,
      SKILL_LIB.typescript,
      SKILL_LIB.react,
      SKILL_LIB.backend_apis,
      SKILL_LIB.python,
    ],
    requiredSoftSkills: [
      'Creative product experimentation',
      'Clear UX instinct for streaming AI interactions',
      'Critical scrutiny of model hallucinations',
      'Fast iteration and user feedback synthesis',
    ],
    beginnerEntryRequirements: [
      'Strong full-stack web skills (TypeScript/React + Node or Python backend).',
      'Demonstrated mastery of structured generation, streaming responses, and grounded retrieval.',
      'Clear examples of measurable quality improvements via test suites.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Interactive Multimodal Study Brief Generator',
        scope: 'Stream structured study guides from uploaded notes with schema validation and source citations.',
        skillsPracticed: ['LLM Engineering', 'TypeScript', 'React', 'Backend APIs'],
      },
      {
        title: 'Prompt & Rubric Regression Bench',
        scope: 'Build a tool that runs candidate prompt variations across test cases and diffs output quality.',
        skillsPracticed: ['Evaluation', 'Python', 'Developer Tools'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Generative AI Developer', '0–2 yrs', 'Shipping generative product features and tool calls'],
      ['Mid', 'Applied GenAI Engineer', '2–4 yrs', 'Complex multi-agent workflows, multimodal UX, eval ops'],
      ['Senior', 'Senior GenAI Engineer', '4–7 yrs', 'Leading AI-first product architecture and quality systems'],
      ['Staff', 'Principal AI Product Architect', '7+ yrs', 'Defining next-generation human-AI interaction platforms'],
    ]),
    relevantDegrees: ['computer science', 'software engineering', 'artificial intelligence', 'human-computer interaction'],
    adjacentDegrees: ['data science', 'design', 'cognitive science', 'information systems'],
    interestKeywords: ['applied ai', 'genai', 'llm', 'developer tools', 'interfaces', 'creative tech', 'agents', 'product engineering'],
    goalKeywords: ['generative ai', 'genai', 'ai developer', 'llm', 'ai product', 'applied ai'],
    recommendedWeeklyHours: 11,
    estimatedRampWeeks: 14,
    bestLearningStyles: ['Project-Based Building', 'Mentorship & Peer Study'],
    marketContext: market(
      'Very High',
      'Fast-growing specialization across SaaS, creative tooling, edtech, and enterprise productivity suites.',
      'Accessible',
      [
        'Fast-moving ecosystem means frameworks change quickly; durable value comes from strong web/API fundamentals and evaluation rigor.',
      ],
      ['Deployed generative apps', 'Full-stack TypeScript/Python skills', 'Structured output & grounding discipline'],
      ['Multimodal live APIs', 'Agentic tool orchestration', 'Context caching', 'Guardrail evaluation pipelines']
    ),
  },
  {
    id: 'ai_data_scientist',
    title: 'Data Scientist (Applied ML)',
    domain: 'AI & Machine Learning',
    shortDescription:
      'Combine statistical modeling, machine learning, and causal inference to solve complex predictive problems.',
    roleDescription:
      'Applied ML Data Scientists formulate ambiguous business and scientific questions as statistical or machine-learning models—running experiments, uncovering signal in messy data, and shipping predictive insights.',
    dayToDayResponsibilities: [
      'Explore large structured and unstructured datasets in Python and SQL to uncover predictive signals.',
      'Build, validate, and interpret supervised, forecasting, and causal models.',
      'Design controlled experiments and communicate uncertainty clearly to engineering and leadership.',
      'Partner with ML engineers to productionize high-impact predictive pipelines.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.python,
      SKILL_LIB.math_stats,
      SKILL_LIB.ml_pytorch,
      SKILL_LIB.databases_sql,
      SKILL_LIB.data_viz,
    ],
    requiredSoftSkills: [
      'Statistical skepticism and intellectual honesty',
      'Executive storytelling with uncertain data',
      'Problem formulation from ambiguous goals',
      'Cross-functional collaboration',
    ],
    beginnerEntryRequirements: [
      'Strong Python (Pandas/NumPy/scikit-learn), SQL, and probability/statistics foundation.',
      'End-to-end modeling projects explaining assumptions, validation strategy, and business value.',
      'Ability to interpret models clearly rather than treating them as black boxes.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Customer Churn Uplift & Retention Simulator',
        scope: 'Train calibrated propensity models and quantify expected ROI of targeted interventions.',
        skillsPracticed: ['Python', 'Statistics', 'Machine Learning', 'SQL'],
      },
      {
        title: 'Time-Series Energy or Transit Demand Forecaster',
        scope: 'Benchmark seasonal baselines against gradient boosting with backtesting intervals.',
        skillsPracticed: ['Forecasting', 'Data Visualization', 'Validation'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Data Scientist', '0–2 yrs', 'Exploratory analysis, baseline modeling, A/B test readouts'],
      ['Mid', 'Data Scientist', '2–4 yrs', 'Owning predictive modeling tracks and experimentation strategy'],
      ['Senior', 'Senior Data Scientist', '4–7 yrs', 'Cross-org causal inference, complex ML decision systems'],
      ['Staff', 'Principal Data Scientist', '7+ yrs', 'Setting company-wide scientific & algorithmic direction'],
    ]),
    relevantDegrees: ['data science', 'statistics', 'computer science', 'mathematics', 'machine learning'],
    adjacentDegrees: ['economics', 'physics', 'industrial engineering', 'bioinformatics'],
    interestKeywords: ['applied ai', 'machine learning', 'statistics', 'research', 'data', 'forecasting', 'product analytics'],
    goalKeywords: ['data scientist', 'machine learning', 'predictive modeling', 'ai', 'statistics'],
    recommendedWeeklyHours: 14,
    estimatedRampWeeks: 20,
    bestLearningStyles: ['Structured Video & Courses', 'Project-Based Building'],
    marketContext: market(
      'High',
      'Strong demand in tech, healthcare, finance, and logistics for scientists who combine statistical rigor with practical Python/SQL execution.',
      'Competitive',
      [
        'Many entry roles compete with graduate-degree candidates; clear real-world problem framing differentiates undergrads.',
      ],
      ['Python & SQL mastery', 'Strong statistics/experimentation', 'End-to-end modeling case studies'],
      ['Causal ML frameworks', 'Bayesian modeling', 'Foundation-model tabular/text embeddings', 'Automated experiment platforms']
    ),
  },
  {
    id: 'ai_nlp_engineer',
    title: 'NLP Engineer',
    domain: 'AI & Machine Learning',
    shortDescription:
      'Build language understanding, semantic search, document extraction, and domain-adapted text models.',
    roleDescription:
      'NLP Engineers specialize in turning human language into structured, searchable, and actionable intelligence—working across embeddings, transformer fine-tuning, multilingual pipelines, and retrieval quality.',
    dayToDayResponsibilities: [
      'Design text classification, entity extraction, summarization, and semantic retrieval systems.',
      'Fine-tune or adapt compact encoder/decoder language models for domain-specific accuracy.',
      'Curate labeled evaluation benchmarks and diagnose linguistic failure cases.',
      'Optimize tokenization, embedding indexing, and throughput for large document corpora.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.nlp,
      SKILL_LIB.python,
      SKILL_LIB.ml_pytorch,
      SKILL_LIB.llm_genai,
      SKILL_LIB.math_stats,
    ],
    requiredSoftSkills: [
      'Deep curiosity about language edge cases',
      'Methodical error-analysis discipline',
      'Clear scientific documentation',
      'Collaboration with domain experts & annotators',
    ],
    beginnerEntryRequirements: [
      'Solid Python, PyTorch, and Hugging Face / transformer ecosystem skills.',
      'Demonstrated projects solving real text extraction, ranking, or classification tasks.',
      'Strong understanding of precision/recall, F1, MRR/NDCG, and dataset curation.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Domain Document Entity & Clause Extractor',
        scope: 'Compare fine-tuned encoder vs structured LLM extraction on precision, cost, and latency.',
        skillsPracticed: ['NLP', 'Python', 'Evaluation'],
      },
      {
        title: 'Hybrid Academic Paper Semantic Search Engine',
        scope: 'Combine BM25 lexical search with dense embeddings and evaluate retrieval NDCG.',
        skillsPracticed: ['Embeddings', 'Transformers', 'Information Retrieval'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior NLP Engineer', '0–2 yrs', 'Dataset curation, baseline text models, eval pipelines'],
      ['Mid', 'NLP Engineer', '2–4 yrs', 'Custom model adaptation, retrieval ranking, production NLP'],
      ['Senior', 'Senior NLP / Language Engineer', '4–7 yrs', 'Multilingual & domain-foundation modeling systems'],
      ['Staff', 'Principal Language AI Scientist', '7+ yrs', 'Leading core language intelligence research & deployment'],
    ]),
    relevantDegrees: ['computer science', 'computational linguistics', 'artificial intelligence', 'data science'],
    adjacentDegrees: ['linguistics', 'cognitive science', 'mathematics', 'statistics'],
    interestKeywords: ['nlp', 'applied ai', 'language', 'llm', 'search', 'research', 'machine learning', 'transformers'],
    goalKeywords: ['nlp', 'natural language', 'language models', 'ai', 'search'],
    recommendedWeeklyHours: 14,
    estimatedRampWeeks: 20,
    bestLearningStyles: ['Interactive Reading & Docs', 'Project-Based Building'],
    marketContext: market(
      'Selective-High',
      'High-value specialist demand across legal tech, healthcare, search platforms, customer support automation, and AI research teams.',
      'High',
      [
        'Specialized domain requiring deeper retrieval, evaluation, and transformer fundamentals than general app development.',
      ],
      ['Transformer & retrieval fundamentals', 'Python/PyTorch engineering', 'Benchmark-backed NLP projects'],
      ['Small specialized language models (SLMs)', 'Reranker architectures', 'Multilingual embeddings', 'Synthetic data curation']
    ),
  },

  // =========================================================================
  // C. DATA SCIENCE & ANALYTICS (5)
  // =========================================================================
  {
    id: 'ds_data_analyst',
    title: 'Data Analyst',
    domain: 'Data Science & Analytics',
    shortDescription:
      'Transform operational datasets into clear SQL analyses, KPI dashboards, and actionable business insights.',
    roleDescription:
      'Data Analysts help organizations make evidence-based decisions by querying databases, cleaning messy records, building trusted dashboards, and highlighting trends across growth, retention, and operations.',
    dayToDayResponsibilities: [
      'Write clean, repeatable SQL queries to answer strategic and operational questions.',
      'Build and maintain executive KPI dashboards in Tableau, Power BI, or Looker.',
      'Audit data quality, investigate metric anomalies, and document metric definitions.',
      'Present concise analytical findings and concrete next steps to stakeholders.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.databases_sql,
      SKILL_LIB.data_viz,
      SKILL_LIB.python,
      SKILL_LIB.math_stats,
      SKILL_LIB.business_acumen,
    ],
    requiredSoftSkills: [
      'Clear visual and written storytelling',
      'Curiosity about why metrics move',
      'Stakeholder requirement clarification',
      'High attention to data accuracy',
    ],
    beginnerEntryRequirements: [
      'Strong SQL fluency (joins, aggregations, CTEs, window functions).',
      'At least 2 portfolio case studies combining SQL/Python exploration with crisp dashboards.',
      'Ability to frame findings around clear business recommendations.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'E-Commerce Funnel & Cohort Retention Analysis',
        scope: 'Use SQL + BI dashboard to diagnose drop-off segments and propose three retention experiments.',
        skillsPracticed: ['SQL', 'Data Visualization', 'Business Framing'],
      },
      {
        title: 'Public Transit or Healthcare Operations Audit',
        scope: 'Clean multi-table public data in Python, uncover delay drivers, and publish an executive brief.',
        skillsPracticed: ['Python', 'Statistics', 'Storytelling'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Data Analyst', '0–2 yrs', 'Ad-hoc SQL analysis, dashboard maintenance, QA'],
      ['Mid', 'Data Analyst', '2–4 yrs', 'Owning domain KPIs, deep-dive diagnostics, stakeholder advisory'],
      ['Senior', 'Senior Data Analyst', '4–7 yrs', 'Cross-functional metric governance and strategic planning'],
      ['Staff', 'Lead / Analytics Manager', '7+ yrs', 'Leading analytics pods and company-wide BI strategy'],
    ]),
    relevantDegrees: ['data science', 'statistics', 'business analytics', 'economics', 'mathematics', 'information systems'],
    adjacentDegrees: ['computer science', 'finance', 'business administration', 'industrial engineering'],
    interestKeywords: ['product analytics', 'data', 'dashboards', 'sql', 'visualization', 'business', 'metrics', 'insights'],
    goalKeywords: ['data analyst', 'analytics', 'bi', 'sql', 'insights', 'reporting'],
    recommendedWeeklyHours: 8,
    estimatedRampWeeks: 12,
    bestLearningStyles: ['Structured Video & Courses', 'Project-Based Building'],
    marketContext: market(
      'High',
      'Broad, accessible entry role present across nearly every industry—tech, retail, healthcare, finance, and logistics.',
      'Accessible',
      [
        'High applicant volume for generic dashboards; strong SQL window functions and sharp business recommendations stand out immediately.',
      ],
      ['Strong SQL & spreadsheet fluency', 'Interactive BI portfolio', 'Clear analytical communication'],
      ['Semantic metric layers', 'Notebook-native BI tools', 'AI-assisted SQL copilot validation', 'Self-serve warehouse analytics']
    ),
  },
  {
    id: 'ds_business_analyst',
    title: 'Business Analyst',
    domain: 'Data Science & Analytics',
    shortDescription:
      'Bridge business strategy, operational processes, and quantitative analysis to unlock measurable efficiency.',
    roleDescription:
      'Business Analysts evaluate workflows, financial drivers, and operational data to scope improvements—translating executive goals into clear requirements, models, and measurable process outcomes.',
    dayToDayResponsibilities: [
      'Analyze revenue, cost, and operational performance metrics to spot bottlenecks.',
      'Partner with finance, operations, and engineering teams to define structured requirements.',
      'Build scenario models, forecasts, and executive decision decks.',
      'Track initiative rollout KPIs and refine business processes post-launch.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.business_acumen,
      SKILL_LIB.databases_sql,
      SKILL_LIB.data_viz,
      SKILL_LIB.product_ops,
      SKILL_LIB.math_stats,
    ],
    requiredSoftSkills: [
      'Structured executive communication',
      'Stakeholder facilitation and alignment',
      'Commercial & financial intuition',
      'Process decomposition and documentation',
    ],
    beginnerEntryRequirements: [
      'Solid SQL and spreadsheet/financial modeling fundamentals.',
      'Case studies demonstrating quantified business recommendations rather than raw charts.',
      'Clear presentation and requirements-writing skills.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'SaaS Pricing & Margin Sensitivity Model',
        scope: 'Model tier conversion scenarios, unit economics, and payback periods with executive memo.',
        skillsPracticed: ['Business Framing', 'Data Visualization', 'SQL'],
      },
      {
        title: 'Supply Chain or Support Operations Bottleneck Study',
        scope: 'Quantify SLA delays from ticket data and propose workflow redesign with projected savings.',
        skillsPracticed: ['Operations Analysis', 'Statistics', 'Storytelling'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Business Analyst', '0–2 yrs', 'Reporting, requirements gathering, operational models'],
      ['Mid', 'Business Analyst', '2–4 yrs', 'Owning cross-team process & commercial optimization projects'],
      ['Senior', 'Senior Business Analyst / Strategy Lead', '4–7 yrs', 'Executive planning, pricing, GTM & operational strategy'],
      ['Staff', 'Director of Business Operations', '7+ yrs', 'Leading company-wide BizOps and strategic initiatives'],
    ]),
    relevantDegrees: ['business administration', 'economics', 'business analytics', 'finance', 'information systems'],
    adjacentDegrees: ['industrial engineering', 'data science', 'mathematics', 'management'],
    interestKeywords: ['business', 'strategy', 'operations', 'fintech', 'product analytics', 'metrics', 'consulting', 'finance'],
    goalKeywords: ['business analyst', 'bizops', 'strategy', 'consulting', 'operations', 'analytics'],
    recommendedWeeklyHours: 8,
    estimatedRampWeeks: 10,
    bestLearningStyles: ['Mentorship & Peer Study', 'Structured Video & Courses'],
    marketContext: market(
      'High',
      'Broadly available across tech BizOps teams, consulting firms, financial institutions, and enterprise operations.',
      'Accessible',
      [
        'Candidates without SQL or clear quantified storytelling often struggle against technically fluent peers.',
      ],
      ['SQL + spreadsheet modeling', 'Case study interview readiness', 'Structured written memos'],
      ['Automated BI alerting', 'RevOps & customer-data platforms', 'AI workflow process mining', 'Real-time financial dashboards']
    ),
  },
  {
    id: 'ds_product_analyst',
    title: 'Product Analyst',
    domain: 'Data Science & Analytics',
    shortDescription:
      'Guide product bets with funnel diagnostics, cohort retention analysis, and controlled A/B experimentation.',
    roleDescription:
      'Product Analysts embed directly inside product squads—defining telemetry events, diagnosing activation and retention loops, designing A/B experiments, and helping PMs prioritize what to build next.',
    dayToDayResponsibilities: [
      'Define event tracking schemas and north-star metrics for new product launches.',
      'Analyze onboarding funnels, feature adoption, and long-term cohort retention in SQL and Python.',
      'Design, size, and read out A/B tests with clear launch or iterate recommendations.',
      'Partner with PMs and designers to identify high-leverage product opportunities.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.databases_sql,
      SKILL_LIB.math_stats,
      SKILL_LIB.data_viz,
      SKILL_LIB.business_acumen,
      SKILL_LIB.python,
    ],
    requiredSoftSkills: [
      'Sharp product intuition and user empathy',
      'Persuasive evidence-based influencing',
      'Experimental rigor under launch pressure',
      'Clear metric-definition precision',
    ],
    beginnerEntryRequirements: [
      'Advanced SQL (funnel, cohort, and retention queries) plus solid A/B testing statistics.',
      'Portfolio featuring a product teardown backed by instrumentation and experimentation design.',
      'Strong collaboration and product sense.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Freemium App Activation & Retention Diagnostic',
        scope: 'Write cohort SQL queries, identify "aha moment" thresholds, and design an onboarding A/B test.',
        skillsPracticed: ['SQL', 'Experimentation', 'Product Sense'],
      },
      {
        title: 'Product Telemetry Spec & Launch Scorecard',
        scope: 'Define an event schema, guardrail metrics, and interactive dashboard for a mock feature release.',
        skillsPracticed: ['Metrics Design', 'Visualization', 'Statistics'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Associate Product Analyst', '0–2 yrs', 'Funnel reporting, event QA, guided experiment readouts'],
      ['Mid', 'Product Analyst', '2–4 yrs', 'Embedded analytics partner for a core product area'],
      ['Senior', 'Senior Product Analyst', '4–7 yrs', 'Experimentation strategy, growth modeling, org-level metrics'],
      ['Staff', 'Principal Product Data Lead', '7+ yrs', 'Leading product analytics and growth intelligence teams'],
    ]),
    relevantDegrees: ['data science', 'statistics', 'economics', 'business analytics', 'computer science'],
    adjacentDegrees: ['mathematics', 'psychology', 'information systems', 'industrial engineering'],
    interestKeywords: ['product analytics', 'growth', 'experimentation', 'metrics', 'product', 'saas', 'consumer products', 'data'],
    goalKeywords: ['product analyst', 'product data', 'growth analytics', 'experimentation', 'product'],
    recommendedWeeklyHours: 10,
    estimatedRampWeeks: 13,
    bestLearningStyles: ['Project-Based Building', 'Interactive Reading & Docs'],
    marketContext: market(
      'High',
      'Core strategic role at product-led SaaS, marketplace, and consumer tech companies.',
      'Moderate',
      [
        'Interviews test product sense and experimentation pitfalls alongside live SQL problem solving.',
      ],
      ['SQL cohort/funnel mastery', 'A/B testing fundamentals', 'Product case study fluency'],
      ['Warehouse-native product analytics', 'CUPED variance reduction', 'Feature-flag experimentation platforms', 'AI user-session synthesis']
    ),
  },
  {
    id: 'ds_analytics_scientist',
    title: 'Data Scientist',
    domain: 'Data Science & Analytics',
    shortDescription:
      'Drive strategic decisions through statistical inference, experimentation, and end-to-end analytical modeling.',
    roleDescription:
      'Analytics-focused Data Scientists combine deep statistical inference, SQL/Python mastery, and business framing to answer high-stakes questions around pricing, growth dynamics, causal impact, and forecasting.',
    dayToDayResponsibilities: [
      'Formulate open-ended business questions into rigorous statistical and econometric studies.',
      'Build forecasting, segmentation, and causal-inference models in Python and SQL.',
      'Elevate experimentation standards across product and marketing squads.',
      'Advise executives on trade-offs using crisp, reproducible analyses.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.math_stats,
      SKILL_LIB.python,
      SKILL_LIB.databases_sql,
      SKILL_LIB.data_viz,
      SKILL_LIB.business_acumen,
    ],
    requiredSoftSkills: [
      'Translating math into executive clarity',
      'Intellectual rigor on confounding variables',
      'Proactive opportunity identification',
      'Cross-functional leadership without authority',
    ],
    beginnerEntryRequirements: [
      'Strong statistics/probability, SQL, and Python data-analysis stack.',
      '2+ thorough end-to-end projects covering messy data cleaning, inference, and decision framing.',
      'Comfort defending statistical assumptions in technical interviews.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Quasi-Experimental Policy or Pricing Impact Study',
        scope: 'Apply difference-in-differences or propensity matching on public data with sensitivity checks.',
        skillsPracticed: ['Causal Inference', 'Python', 'Statistics'],
      },
      {
        title: 'Marketplace Supply-Demand Balancing Analysis',
        scope: 'Quantify liquidity bottlenecks using SQL/Python and simulate matching improvements.',
        skillsPracticed: ['SQL', 'Modeling', 'Business Framing'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Data Scientist I', '0–2 yrs', 'Statistical deep dives, experimentation, baseline models'],
      ['Mid', 'Data Scientist II', '2–4 yrs', 'Owning domain measurement, forecasting, and causal studies'],
      ['Senior', 'Senior Data Scientist', '4–7 yrs', 'Shaping multi-quarter company strategy via decision science'],
      ['Staff', 'Principal Decision Scientist', '7+ yrs', 'Executive technical advisor across analytics & economics'],
    ]),
    relevantDegrees: ['data science', 'statistics', 'economics', 'mathematics', 'computer science'],
    adjacentDegrees: ['physics', 'business analytics', 'industrial engineering', 'public policy'],
    interestKeywords: ['product analytics', 'statistics', 'economics', 'data', 'experimentation', 'research', 'forecasting'],
    goalKeywords: ['data science', 'data scientist', 'decision science', 'analytics', 'statistics'],
    recommendedWeeklyHours: 12,
    estimatedRampWeeks: 18,
    bestLearningStyles: ['Interactive Reading & Docs', 'Project-Based Building'],
    marketContext: market(
      'High',
      'Consistently sought after in marketplaces, FinTech, SaaS, and digital health for high-leverage strategic analytics.',
      'Competitive',
      [
        'Requires stronger statistical/causal depth than standard analyst roles and sharper business clarity than purely academic projects.',
      ],
      ['SQL + Python fluency', 'Experimentation & statistics depth', 'Decision-oriented portfolio'],
      ['Causal inference libraries', 'Warehouse-native ML', 'Automated anomaly detection', 'Bayesian experimentation']
    ),
  },
  {
    id: 'ds_analytics_engineer',
    title: 'Analytics Engineer',
    domain: 'Data Science & Analytics',
    shortDescription:
      'Apply software engineering rigor to transform raw warehouse data into clean, tested analytics datasets.',
    roleDescription:
      'Analytics Engineers sit between data engineering and analytics—building modular SQL/dbt transformation pipelines, automated data quality tests, and clean semantic models that empower an entire organization.',
    dayToDayResponsibilities: [
      'Architect dimensional data models (staging, intermediate, mart layers) in SQL and dbt.',
      'Write automated schema, freshness, and business-logic tests inside Git CI pipelines.',
      'Optimize cloud warehouse query performance and compute costs (BigQuery, Snowflake, Postgres).',
      'Document metric definitions and collaborate with analysts and backend engineers on event schemas.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.databases_sql,
      SKILL_LIB.dbt_etl,
      SKILL_LIB.python,
      SKILL_LIB.git_testing,
      SKILL_LIB.data_viz,
    ],
    requiredSoftSkills: [
      'Craft pride in clean, documented datasets',
      'Empathy for downstream analyst consumers',
      'Disciplined software-engineering mindset',
      'Collaborative schema negotiation with backend teams',
    ],
    beginnerEntryRequirements: [
      'Strong SQL modeling skills plus familiarity with Git pull requests and modular transformations.',
      'Understanding of dimensional modeling (facts, dimensions, slowly changing attributes).',
      'At least one reproducible dbt/SQL warehouse project with automated tests.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'End-to-End Modular dbt Warehouse Pipeline',
        scope: 'Ingest raw e-commerce CSVs into Postgres/DuckDB, build tested mart models, and publish lineage docs.',
        skillsPracticed: ['SQL', 'dbt / ETL', 'Testing', 'Git'],
      },
      {
        title: 'Automated Data Quality & Freshness Monitor',
        scope: 'Create a Python + SQL validation runner alerting on schema drift and null-rate spikes.',
        skillsPracticed: ['Python', 'Data Modeling', 'Observability'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Analytics Engineer', '0–2 yrs', 'Building clean dbt models, writing data tests, docs'],
      ['Mid', 'Analytics Engineer', '2–4 yrs', 'Owning core warehouse domains, warehouse cost optimization'],
      ['Senior', 'Senior Analytics Engineer', '4–7 yrs', 'Enterprise semantic layer architecture and data governance'],
      ['Staff', 'Staff Data Platform Architect', '7+ yrs', 'Leading modern data stack engineering across teams'],
    ]),
    relevantDegrees: ['data science', 'computer science', 'information systems', 'software engineering', 'business analytics'],
    adjacentDegrees: ['statistics', 'mathematics', 'industrial engineering', 'economics'],
    interestKeywords: ['data', 'sql', 'databases', 'developer tools', 'analytics', 'architecture', 'pipelines', 'open source'],
    goalKeywords: ['analytics engineer', 'data engineering', 'dbt', 'data warehouse', 'sql'],
    recommendedWeeklyHours: 10,
    estimatedRampWeeks: 14,
    bestLearningStyles: ['Project-Based Building', 'Interactive Reading & Docs'],
    marketContext: market(
      'High',
      'Fast-growing role across modern data-driven companies looking to combine SQL fluency with Git/CI reliability.',
      'Moderate',
      [
        'Still newer in university curricula, so students who learn dbt and dimensional modeling early face much less entry competition.',
      ],
      ['Advanced SQL & dimensional modeling', 'Git + dbt/ETL project', 'Data testing discipline'],
      ['DuckDB & lakehouse engines', 'Open table formats (Iceberg)', 'Semantic metric layers', 'Data contracts in CI']
    ),
  },

  // =========================================================================
  // D. PRODUCT MANAGEMENT (5)
  // =========================================================================
  {
    id: 'pm_apm',
    title: 'Associate Product Manager',
    domain: 'Product Management',
    shortDescription:
      'Launch a product career by shipping scoped user features alongside engineering, design, and analytics.',
    roleDescription:
      'Associate Product Managers enter structured rotational or early-career product tracks—learning customer discovery, specification writing, launch execution, and metric analysis directly on live products.',
    dayToDayResponsibilities: [
      'Conduct customer interviews and synthesize user pain points into concise problem briefs.',
      'Write clear feature specs, edge cases, and acceptance criteria with engineering and design.',
      'Track launch telemetry, diagnose adoption friction, and coordinate release communications.',
      'Maintain prioritized squad backlogs aligned with quarterly product goals.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.product_strategy,
      SKILL_LIB.user_research,
      SKILL_LIB.databases_sql,
      SKILL_LIB.business_acumen,
      SKILL_LIB.figma_design,
    ],
    requiredSoftSkills: [
      'Structured communication and active listening',
      'Cross-functional empathy across eng & design',
      'Decisive prioritization under constraints',
      'High ownership and bias to clarity',
    ],
    beginnerEntryRequirements: [
      'Demonstrated product initiative (shipped campus tool, hackathon lead, or detailed product teardowns).',
      'Ability to frame user problems, define success metrics, and analyze trade-offs clearly.',
      'Basic technical and SQL literacy to partner credibly with engineers.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Zero-to-One Campus Utility MVP & Launch Retro',
        scope: 'Interview 10 students, write a PRD, ship a working MVP, and document adoption metrics.',
        skillsPracticed: ['Product Discovery', 'User Research', 'Execution'],
      },
      {
        title: 'Product Teardown & Prioritized Q1 Roadmap',
        scope: 'Diagnose retention gaps in a real SaaS product with wireframes, KPIs, and experiment specs.',
        skillsPracticed: ['Product Strategy', 'Metrics', 'Wireframing'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Associate Product Manager', '0–2 yrs', 'Owning well-scoped features and launch execution'],
      ['Mid', 'Product Manager', '2–4 yrs', 'Owning a full product area and multi-quarter roadmap'],
      ['Senior', 'Senior Product Manager', '4–7 yrs', 'Driving high-ambiguity product strategy and business outcomes'],
      ['Staff', 'Group PM / Director of Product', '7+ yrs', 'Leading multiple PMs and defining product portfolio vision'],
    ]),
    relevantDegrees: ['computer science', 'business administration', 'economics', 'human-computer interaction', 'information systems'],
    adjacentDegrees: ['industrial engineering', 'data science', 'design', 'psychology', 'engineering'],
    interestKeywords: ['product', 'startups', 'strategy', 'ux', 'product analytics', 'consumer products', 'saas', 'leadership'],
    goalKeywords: ['associate product manager', 'apm', 'product management', 'pm', 'product'],
    recommendedWeeklyHours: 10,
    estimatedRampWeeks: 14,
    bestLearningStyles: ['Mentorship & Peer Study', 'Project-Based Building'],
    marketContext: market(
      'Selective-High',
      'Highly sought-after structured new-grad programs at major tech firms plus growing early-career PM roles at SaaS startups.',
      'Competitive',
      [
        'Small seat counts in formal APM cohorts require standout proof-of-work and polished product-sense interviews.',
      ],
      ['Shipped product or side-project leadership', 'Product sense & analytical interview prep', 'Strong written specs'],
      ['AI-native product discovery', 'Rapid AI prototyping for PMs', 'Product-led growth (PLG) loops', 'Continuous discovery telemetry']
    ),
  },
  {
    id: 'pm_core',
    title: 'Product Manager',
    domain: 'Product Management',
    shortDescription:
      'Define product vision, prioritize roadmaps, and align engineering and design around measurable user value.',
    roleDescription:
      'Product Managers own the "why" and "what" of a product surface—balancing customer insights, commercial viability, and technical feasibility to guide cross-functional teams toward lasting outcomes.',
    dayToDayResponsibilities: [
      'Own quarterly and annual roadmap strategy tied to clear business and retention KPIs.',
      'Lead discovery cycles spanning user research, competitive benchmarks, and funnel data.',
      'Unblock engineering and design trade-offs during execution and go-to-market launches.',
      'Align executive stakeholders on priorities, risks, and post-launch learnings.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.product_strategy,
      SKILL_LIB.business_acumen,
      SKILL_LIB.user_research,
      SKILL_LIB.databases_sql,
      SKILL_LIB.product_ops,
    ],
    requiredSoftSkills: [
      'Executive alignment and persuasive writing',
      'Comfort making calls with incomplete data',
      'Deep customer empathy paired with commercial focus',
      'Conflict resolution across competing priorities',
    ],
    beginnerEntryRequirements: [
      'Strong portfolio of shipped products, internships, or entrepreneurial projects with measurable traction.',
      'Fluency in SaaS/consumer metrics, user research, and cross-functional execution.',
      'Clear product strategy and estimation reasoning.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'End-to-End Product Strategy & GTM Launch Plan',
        scope: 'Combine user interviews, pricing analysis, clickable prototype, and KPI instrumentation plan.',
        skillsPracticed: ['Product Strategy', 'Business Framing', 'User Research'],
      },
      {
        title: 'Growth Loop Experimentation Playbook',
        scope: 'Map acquisition/activation bottlenecks and specify 5 ranked experiments with impact estimates.',
        skillsPracticed: ['Metrics', 'Prioritization', 'Analytics'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'APM / Junior PM', '0–2 yrs', 'Feature delivery and user discovery support'],
      ['Mid', 'Product Manager', '2–5 yrs', 'Full squad roadmap and KPI ownership'],
      ['Senior', 'Senior / Principal PM', '5–8 yrs', 'Multi-team strategic bets and new product lines'],
      ['Staff', 'VP / Chief Product Officer', '8+ yrs', 'Company-wide product portfolio and market positioning'],
    ]),
    relevantDegrees: ['business administration', 'computer science', 'economics', 'information systems', 'industrial engineering'],
    adjacentDegrees: ['data science', 'design', 'psychology', 'finance', 'engineering'],
    interestKeywords: ['product', 'strategy', 'saas', 'startups', 'leadership', 'business', 'growth', 'ux'],
    goalKeywords: ['product manager', 'pm', 'product management', 'product lead', 'strategy'],
    recommendedWeeklyHours: 11,
    estimatedRampWeeks: 16,
    bestLearningStyles: ['Mentorship & Peer Study', 'Interactive Reading & Docs'],
    marketContext: market(
      'High',
      'Essential leadership pillar across all software and tech-enabled industries, though often entered via APM, analytics, or engineering.',
      'Competitive',
      [
        'Direct entry into full PM roles without prior product, startup, or adjacent tech experience can be challenging.',
      ],
      ['Demonstrated product ownership', 'Strong analytical & strategic framing', 'Cross-functional track record'],
      ['AI feature evaluation & pricing', 'Product-led sales motions', 'Automated user-feedback clustering', 'Real-time experimentation']
    ),
  },
  {
    id: 'pm_technical',
    title: 'Technical Product Manager',
    domain: 'Product Management',
    shortDescription:
      'Lead developer platforms, APIs, data infrastructure, and AI systems where deep technical fluency matters.',
    roleDescription:
      'Technical Product Managers guide infrastructure, platform, API, and AI products—translating complex architectural constraints and developer pain points into coherent platform roadmaps.',
    dayToDayResponsibilities: [
      'Define API ergonomics, SDK roadmaps, reliability SLAs, and platform migration plans.',
      'Partner deeply with staff engineers on system architecture trade-offs and technical debt.',
      'Engage developer customers to gather feedback on onboarding friction and integration workflows.',
      'Measure platform adoption, latency improvements, and engineering productivity gains.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.product_strategy,
      SKILL_LIB.backend_apis,
      SKILL_LIB.system_design,
      SKILL_LIB.databases_sql,
      SKILL_LIB.cloud_arch,
    ],
    requiredSoftSkills: [
      'Credibility in technical architecture discussions',
      'Translating platform work into business ROI',
      'Developer empathy and documentation craft',
      'Cross-org dependency orchestration',
    ],
    beginnerEntryRequirements: [
      'Technical degree or demonstrated hands-on coding/API building background.',
      'Clear understanding of cloud systems, APIs, databases, and developer workflows.',
      'Product specs demonstrating trade-off reasoning for technical users.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Developer API Product Spec & Interactive Sandbox',
        scope: 'Write an OpenAPI spec, developer onboarding PRD, and working demo portal for a platform API.',
        skillsPracticed: ['Product Strategy', 'Backend APIs', 'Developer Experience'],
      },
      {
        title: 'Cloud Platform Migration & Cost Trade-Off Brief',
        scope: 'Compare architectural options with latency, cost, and rollout risk matrices.',
        skillsPracticed: ['System Design', 'Cloud Architecture', 'Technical Writing'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Associate Technical PM', '0–2 yrs', 'Internal tooling, API features, technical spec writing'],
      ['Mid', 'Technical Product Manager', '2–5 yrs', 'Platform, data, or AI product roadmap ownership'],
      ['Senior', 'Senior Technical PM', '5–8 yrs', 'Multi-org infrastructure & developer ecosystem strategy'],
      ['Staff', 'Director of Platform Product', '8+ yrs', 'Leading cloud, AI, and core developer platform portfolios'],
    ]),
    relevantDegrees: ['computer science', 'software engineering', 'computer engineering', 'electrical engineering', 'data science'],
    adjacentDegrees: ['information systems', 'industrial engineering', 'mathematics', 'physics'],
    interestKeywords: ['developer tools', 'apis', 'cloud infrastructure', 'distributed systems', 'applied ai', 'product', 'platform', 'architecture'],
    goalKeywords: ['technical product manager', 'tpm', 'platform pm', 'developer tools', 'product management'],
    recommendedWeeklyHours: 12,
    estimatedRampWeeks: 18,
    bestLearningStyles: ['Interactive Reading & Docs', 'Project-Based Building'],
    marketContext: market(
      'High',
      'High demand in cloud providers, AI platforms, FinTech infrastructure, and developer-tools companies.',
      'Competitive',
      [
        'Requires dual fluency—candidates must clear both technical system-design conversations and product-strategy interviews.',
      ],
      ['Hands-on engineering/API literacy', 'Platform PRD portfolio', 'System architecture fluency'],
      ['AI agent platform APIs', 'Developer portals & IDP', 'Usage-based infrastructure pricing', 'Observability platforms']
    ),
  },
  {
    id: 'pm_product_ops',
    title: 'Product Operations Analyst',
    domain: 'Product Management',
    shortDescription:
      'Scale product teams with clean feedback pipelines, launch playbooks, and self-serve product telemetry.',
    roleDescription:
      'Product Operations Analysts build the operating system behind product organizations—unifying customer feedback, streamlining beta launches, maintaining product metrics, and reducing coordination friction.',
    dayToDayResponsibilities: [
      'Aggregate and tag customer feedback across support, sales, and user research into actionable themes.',
      'Maintain release readiness checklists, feature-flag rollout trackers, and internal enablement docs.',
      'Build self-serve product health dashboards in SQL and BI tools for PM squads.',
      'Optimize cross-functional rituals between product, engineering, design, and go-to-market.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.product_ops,
      SKILL_LIB.databases_sql,
      SKILL_LIB.data_viz,
      SKILL_LIB.product_strategy,
      SKILL_LIB.business_acumen,
    ],
    requiredSoftSkills: [
      'Operational organization and process clarity',
      'Diplomatic cross-team coordination',
      'Service mindset toward product squads',
      'Sharp written synthesis of qualitative feedback',
    ],
    beginnerEntryRequirements: [
      'Strong analytical organization, SQL/BI literacy, and workflow-automation comfort.',
      'Examples of organizing complex student, campus, or operational workflows cleanly.',
      'Clear understanding of software development and product launch lifecycles.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Unified Customer Feedback Taxonomy & Priority Board',
        scope: 'Classify 200+ sample user reviews into structured themes linked to revenue/retention impact.',
        skillsPracticed: ['Product Operations', 'Data Analysis', 'Synthesis'],
      },
      {
        title: 'SaaS Launch Readiness & Telemetry Playbook',
        scope: 'Design a reusable launch checklist, beta-tracking dashboard, and post-launch review template.',
        skillsPracticed: ['Process Design', 'Metrics', 'Documentation'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Product Operations Analyst', '0–2 yrs', 'Feedback synthesis, launch tracking, product reporting'],
      ['Mid', 'Product Operations Manager', '2–4 yrs', 'Owning product tooling, planning cadence, beta programs'],
      ['Senior', 'Senior Product Ops Lead', '4–7 yrs', 'Scaling multi-squad operating models across global teams'],
      ['Staff', 'Head of Product Operations', '7+ yrs', 'Executive partner to CPO on organizational leverage'],
    ]),
    relevantDegrees: ['business administration', 'information systems', 'industrial engineering', 'business analytics', 'economics'],
    adjacentDegrees: ['computer science', 'psychology', 'data science', 'management'],
    interestKeywords: ['operations', 'product', 'saas', 'product analytics', 'systems', 'process', 'automation', 'metrics'],
    goalKeywords: ['product operations', 'product ops', 'operations', 'product', 'enablement'],
    recommendedWeeklyHours: 8,
    estimatedRampWeeks: 11,
    bestLearningStyles: ['Structured Video & Courses', 'Mentorship & Peer Study'],
    marketContext: market(
      'Steady-High',
      'Growing launchpad into Product Management at mid-stage and scaling SaaS companies.',
      'Accessible',
      [
        'Role expectations vary by company, so showcasing both analytical rigor (SQL/BI) and operational clarity is key.',
      ],
      ['SQL & dashboarding basics', 'Workflow & launch-process projects', 'Strong cross-team communication'],
      ['AI customer-feedback clustering', 'Automated release telemetry', 'Product analytics self-serve portals', 'Modern issue/roadmap integrations']
    ),
  },
  {
    id: 'pm_strategy',
    title: 'Product Strategy Analyst',
    domain: 'Product Management',
    shortDescription:
      'Shape market expansion, pricing models, and competitive positioning with rigorous quantitative research.',
    roleDescription:
      'Product Strategy Analysts advise product leadership on where to play and how to win—combining competitive intelligence, cohort economics, market sizing, and strategic memos to guide long-term bets.',
    dayToDayResponsibilities: [
      'Evaluate market sizing, competitor capabilities, and white-space product opportunities.',
      'Model pricing/packaging changes, expansion revenue, and customer-segment unit economics.',
      'Synthesize quantitative warehouse findings and qualitative market interviews for leadership reviews.',
      'Support annual strategic planning and new product business cases.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.business_acumen,
      SKILL_LIB.product_strategy,
      SKILL_LIB.databases_sql,
      SKILL_LIB.data_viz,
      SKILL_LIB.math_stats,
    ],
    requiredSoftSkills: [
      'Hypothesis-driven strategic thinking',
      'Executive memo and slide polish',
      'Intellectual rigor on market assumptions',
      'Confidence presenting to senior leaders',
    ],
    beginnerEntryRequirements: [
      'Strong quantitative modeling, SQL fundamentals, and sharp market/competitive analysis.',
      'Portfolio of 2–3 written strategy memos evaluating real tech business models.',
      'Strong case-structuring and communication skills.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'SaaS Category Competitive & Pricing Strategy Memo',
        scope: 'Analyze 4 competing products, model packaging tiers, and recommend a differentiated positioning.',
        skillsPracticed: ['Product Strategy', 'Business Framing', 'Market Sizing'],
      },
      {
        title: 'Segment Expansion Business Case',
        scope: 'Combine cohort retention assumptions with CAC/LTV modeling to evaluate a new vertical.',
        skillsPracticed: ['Financial Modeling', 'SQL', 'Executive Storytelling'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Product Strategy Analyst', '0–2 yrs', 'Market sizing, competitive research, pricing models'],
      ['Mid', 'Strategy & Operations Manager', '2–4 yrs', 'Owning cross-product strategic planning & monetization'],
      ['Senior', 'Senior Product Strategy Lead', '4–7 yrs', 'M&A evaluation, new market entry, executive planning'],
      ['Staff', 'VP of Strategy / Product', '7+ yrs', 'Corporate & product portfolio strategy'],
    ]),
    relevantDegrees: ['economics', 'business administration', 'finance', 'business analytics', 'mathematics'],
    adjacentDegrees: ['computer science', 'industrial engineering', 'data science', 'public policy'],
    interestKeywords: ['strategy', 'business', 'product', 'fintech', 'startups', 'saas', 'economics', 'markets'],
    goalKeywords: ['product strategy', 'strategy analyst', 'consulting', 'product', 'monetization'],
    recommendedWeeklyHours: 9,
    estimatedRampWeeks: 12,
    bestLearningStyles: ['Interactive Reading & Docs', 'Mentorship & Peer Study'],
    marketContext: market(
      'Selective-High',
      'High-visibility analytical strategy roles at late-stage startups, big tech, and tech-focused strategy teams.',
      'Moderate',
      [
        'Competitive with consulting and finance candidates; pairing strategic framing with hands-on SQL/product intuition sets candidates apart.',
      ],
      ['Quantitative business cases', 'SQL & spreadsheet modeling', 'Crisp executive writing'],
      ['AI market-intelligence synthesis', 'Usage-based & hybrid AI pricing models', 'Real-time cohort finance tools', 'Self-serve monetization analytics']
    ),
  },

  // =========================================================================
  // E. CLOUD & DEVOPS (4)
  // =========================================================================
  {
    id: 'cloud_engineer',
    title: 'Cloud Engineer',
    domain: 'Cloud & DevOps',
    shortDescription:
      'Design, provision, and optimize secure cloud networks, compute architectures, and managed services.',
    roleDescription:
      'Cloud Engineers architect and operate cloud environments across AWS, GCP, or Azure—balancing availability, least-privilege security, infrastructure automation, and cost efficiency for application teams.',
    dayToDayResponsibilities: [
      'Design cloud networking (VPCs, subnets, load balancers, DNS) and IAM permission boundaries.',
      'Provision repeatable cloud infrastructure using Terraform or cloud-native IaC.',
      'Optimize cloud spend, autoscaling policies, and managed database reliability.',
      'Collaborate with software teams on secure deployment architectures and troubleshooting.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.cloud_arch,
      SKILL_LIB.linux_networking,
      SKILL_LIB.iac_cicd,
      SKILL_LIB.containers_k8s,
      SKILL_LIB.python,
    ],
    requiredSoftSkills: [
      'Methodical architectural documentation',
      'Cost and reliability awareness',
      'Calm debugging across network layers',
      'Clear communication with application developers',
    ],
    beginnerEntryRequirements: [
      'Strong Linux, networking (TCP/IP, DNS, HTTP/TLS), and core AWS/GCP/Azure fundamentals.',
      'Hands-on Terraform/IaC repository deploying a real multi-tier web service.',
      'Comfort scripting automation tasks in Bash or Python.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Multi-Tier Terraform Cloud Blueprint',
        scope: 'Define VPC, private database, containerized app, IAM roles, and cost budget entirely in code.',
        skillsPracticed: ['Cloud Architecture', 'Terraform', 'Networking'],
      },
      {
        title: 'Serverless Event Processing & Cost Analyzer',
        scope: 'Build an event-driven cloud pipeline with automated alarms and monthly spend reporting.',
        skillsPracticed: ['Cloud Services', 'Python', 'Observability'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Cloud Engineer', '0–2 yrs', 'IaC modules, IAM hygiene, cloud deployment support'],
      ['Mid', 'Cloud Engineer', '2–4 yrs', 'Production architecture, multi-region resilience, FinOps'],
      ['Senior', 'Senior Cloud Architect', '4–7 yrs', 'Enterprise cloud landing zones and migration leadership'],
      ['Staff', 'Principal Infrastructure Architect', '7+ yrs', 'Org-wide cloud strategy, reliability, and cost governance'],
    ]),
    relevantDegrees: ['computer science', 'computer engineering', 'information technology', 'software engineering'],
    adjacentDegrees: ['electrical engineering', 'cybersecurity', 'information systems'],
    interestKeywords: ['cloud infrastructure', 'cloud', 'networking', 'linux', 'distributed systems', 'architecture', 'automation', 'devops'],
    goalKeywords: ['cloud engineer', 'aws', 'gcp', 'cloud architecture', 'infrastructure'],
    recommendedWeeklyHours: 12,
    estimatedRampWeeks: 16,
    bestLearningStyles: ['Project-Based Building', 'Interactive Reading & Docs'],
    marketContext: market(
      'Very High',
      'Sustained enterprise and startup demand as workloads expand across managed cloud, containers, and AI compute.',
      'Moderate',
      [
        'Theory alone is not enough—hiring managers expect demonstrable IaC repos and practical Linux/networking troubleshooting.',
      ],
      ['Hands-on IaC cloud projects', 'Linux & networking fluency', 'Scripting in Python/Bash'],
      ['FinOps & cloud cost automation', 'Policy-as-code guardrails', 'GPU/AI workload orchestration', 'Zero-trust service meshes']
    ),
  },
  {
    id: 'cloud_devops',
    title: 'DevOps Engineer',
    domain: 'Cloud & DevOps',
    shortDescription:
      'Automate build pipelines, container deployments, and release infrastructure for fast, safe engineering delivery.',
    roleDescription:
      'DevOps Engineers accelerate software delivery while keeping production safe—building automated CI/CD pipelines, containerized environments, declarative infrastructure, and repeatable release workflows.',
    dayToDayResponsibilities: [
      'Build and maintain fast, deterministic CI/CD pipelines with automated security and test gates.',
      'Containerize services with Docker and manage deployments across Kubernetes or cloud runtimes.',
      'Automate environment provisioning using Terraform, Ansible, and scripting.',
      'Reduce deployment friction and toil for application engineering teams.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.iac_cicd,
      SKILL_LIB.containers_k8s,
      SKILL_LIB.linux_networking,
      SKILL_LIB.cloud_arch,
      SKILL_LIB.git_testing,
    ],
    requiredSoftSkills: [
      'Automation-first problem solving',
      'Empathy for developer workflow friction',
      'Ownership during release incidents',
      'Clear runbook and documentation habits',
    ],
    beginnerEntryRequirements: [
      'Fluency with Git, Docker, Linux CLI, and automated CI/CD workflows (e.g., GitHub Actions).',
      'Working Terraform/IaC and Kubernetes basics demonstrated on real applications.',
      'Scripting proficiency in Bash or Python.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Zero-Downtime CI/CD & Rollback Pipeline',
        scope: 'Automate lint, unit tests, container builds, staging deploy, health checks, and rollback on failure.',
        skillsPracticed: ['CI/CD', 'Docker', 'Testing', 'Automation'],
      },
      {
        title: 'Declarative GitOps Deployment Demo',
        scope: 'Deploy a full-stack service to local Kubernetes with Terraform + Helm and automated secrets hygiene.',
        skillsPracticed: ['Kubernetes', 'IaC', 'Linux'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior DevOps Engineer', '0–2 yrs', 'CI pipelines, Dockerfiles, staging automation'],
      ['Mid', 'DevOps Engineer', '2–4 yrs', 'Production Kubernetes/IaC ownership and deployment velocity'],
      ['Senior', 'Senior DevOps / Release Engineer', '4–7 yrs', 'Enterprise delivery platforms and compliance automation'],
      ['Staff', 'Staff Infrastructure Engineer', '7+ yrs', 'Company-wide engineering delivery architecture'],
    ]),
    relevantDegrees: ['computer science', 'software engineering', 'information technology', 'computer engineering'],
    adjacentDegrees: ['information systems', 'cybersecurity', 'electrical engineering'],
    interestKeywords: ['devops', 'cloud infrastructure', 'automation', 'developer tools', 'linux', 'open source', 'containers', 'ci/cd'],
    goalKeywords: ['devops', 'ci/cd', 'kubernetes', 'docker', 'infrastructure', 'automation'],
    recommendedWeeklyHours: 12,
    estimatedRampWeeks: 16,
    bestLearningStyles: ['Project-Based Building', 'Structured Video & Courses'],
    marketContext: market(
      'Very High',
      'Consistently high demand across software companies seeking faster release cycles and resilient cloud automation.',
      'Moderate',
      [
        'Tooling surface area looks intimidating at first; mastering core Linux, Docker, CI/CD, and Terraform beats surface-level buzzwords.',
      ],
      ['End-to-end CI/CD + Docker repo', 'Linux & networking troubleshooting', 'IaC fundamentals'],
      ['GitOps workflows', 'Ephemeral PR preview environments', 'Supply-chain SBOM signing', 'AI-assisted incident diagnostics']
    ),
  },
  {
    id: 'cloud_sre',
    title: 'Site Reliability Engineer',
    domain: 'Cloud & DevOps',
    shortDescription:
      'Apply software engineering to production reliability, observability, SLOs, and resilient distributed systems.',
    roleDescription:
      'Site Reliability Engineers treat operations as a software problem—defining reliability budgets (SLOs), building deep observability, automating incident mitigation, and partnering with product engineers on high-availability architecture.',
    dayToDayResponsibilities: [
      'Define SLIs, SLOs, and error budgets to guide reliability vs feature-velocity decisions.',
      'Build metrics, tracing, and alerting pipelines using OpenTelemetry, Prometheus, and Grafana.',
      'Write automation software in Python or Go to eliminate recurring operational toil.',
      'Lead blameless incident reviews and implement systemic resilience improvements.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.observability,
      SKILL_LIB.linux_networking,
      SKILL_LIB.system_design,
      SKILL_LIB.containers_k8s,
      SKILL_LIB.python,
    ],
    requiredSoftSkills: [
      'Composure and clarity under high-stakes incidents',
      'Blameless root-cause curiosity',
      'Strong systems debugging intuition',
      'Influencing engineering teams toward resilience',
    ],
    beginnerEntryRequirements: [
      'Solid coding skills (Python, Go, or TypeScript) plus Linux and networking depth.',
      'Hands-on understanding of logging, metrics, load testing, and failure modes.',
      'Projects demonstrating fault tolerance, monitoring, or automated remediation.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Observable Microservice with Chaos & SLO Dashboard',
        scope: 'Instrument latency/error metrics, inject simulated failures, and publish an automated SLO report.',
        skillsPracticed: ['Observability', 'Docker', 'Reliability Engineering'],
      },
      {
        title: 'Automated Incident Triage & Health Prober',
        scope: 'Write a Python/Go service that monitors endpoints, diagnoses root causes, and logs structured reports.',
        skillsPracticed: ['Python', 'Networking', 'System Design'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior SRE', '0–2 yrs', 'Monitoring instrumentation, toil scripts, guided incident response'],
      ['Mid', 'Site Reliability Engineer', '2–4 yrs', 'Service reliability architecture, capacity planning, SLO governance'],
      ['Senior', 'Senior SRE', '4–7 yrs', 'Multi-region disaster recovery and core reliability engineering'],
      ['Staff', 'Staff / Principal SRE', '7+ yrs', 'Org-wide resilience strategy and reliability culture'],
    ]),
    relevantDegrees: ['computer science', 'computer engineering', 'software engineering'],
    adjacentDegrees: ['electrical engineering', 'information technology', 'mathematics'],
    interestKeywords: ['distributed systems', 'cloud infrastructure', 'reliability', 'linux', 'networking', 'systems', 'observability', 'performance'],
    goalKeywords: ['sre', 'site reliability', 'reliability', 'distributed systems', 'infrastructure'],
    recommendedWeeklyHours: 14,
    estimatedRampWeeks: 19,
    bestLearningStyles: ['Interactive Reading & Docs', 'Project-Based Building'],
    marketContext: market(
      'High',
      'Highly valued at scale-up SaaS, FinTech, cloud platforms, and high-traffic consumer services.',
      'Competitive',
      [
        'Combines coding interviews with deep Linux, networking, and systems troubleshooting scenarios.',
      ],
      ['Coding + Linux/networking depth', 'Observability & fault-injection project', 'System design fundamentals'],
      ['OpenTelemetry standardization', 'eBPF kernel observability', 'Chaos engineering automation', 'AIOps root-cause correlation']
    ),
  },
  {
    id: 'cloud_platform',
    title: 'Platform Engineer',
    domain: 'Cloud & DevOps',
    shortDescription:
      'Build internal developer platforms, golden paths, and self-serve tooling that multiply engineering velocity.',
    roleDescription:
      'Platform Engineers treat internal developers as their customers—designing golden templates, internal portals, CI/CD abstractions, and cloud primitives that let product engineers ship safely without infrastructure friction.',
    dayToDayResponsibilities: [
      'Build self-serve internal developer tooling, service templates, and CLI utilities.',
      'Standardize Kubernetes, Terraform modules, observability, and security defaults.',
      'Measure developer productivity metrics and reduce onboarding and build wait times.',
      'Partner with product squads to gather feedback and iterate on internal platform ergonomics.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.containers_k8s,
      SKILL_LIB.iac_cicd,
      SKILL_LIB.cloud_arch,
      SKILL_LIB.backend_apis,
      SKILL_LIB.system_design,
    ],
    requiredSoftSkills: [
      'Product mindset for internal developer users',
      'Strong API & CLI usability taste',
      'Documentation and enablement craftsmanship',
      'Cross-team adoption and advocacy',
    ],
    beginnerEntryRequirements: [
      'Blend of software engineering (TypeScript/Go/Python) and cloud/container infrastructure fundamentals.',
      'Projects demonstrating reusable templates, CLIs, or developer workflow automation.',
      'Clear understanding of CI/CD, IaC, and secure defaults.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Golden-Path Service Scaffolder CLI',
        scope: 'Build a CLI that generates a typed API service with Dockerfile, CI workflow, and health checks.',
        skillsPracticed: ['Developer Tools', 'CI/CD', 'Docker', 'Backend APIs'],
      },
      {
        title: 'Internal Service Catalog & Health Portal',
        scope: 'Create a dashboard tracking repository ownership, deployment status, and dependency health.',
        skillsPracticed: ['Platform Architecture', 'APIs', 'Cloud'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Platform Engineer', '0–2 yrs', 'Build tooling, IaC templates, developer support'],
      ['Mid', 'Platform Engineer', '2–4 yrs', 'Owning internal developer portals, deployment abstractions'],
      ['Senior', 'Senior Platform Engineer', '4–7 yrs', 'Multi-cluster platform architecture and developer experience'],
      ['Staff', 'Principal Platform Architect', '7+ yrs', 'Defining engineering platform vision across the enterprise'],
    ]),
    relevantDegrees: ['computer science', 'software engineering', 'computer engineering'],
    adjacentDegrees: ['information technology', 'information systems', 'electrical engineering'],
    interestKeywords: ['developer tools', 'cloud infrastructure', 'distributed systems', 'platform', 'automation', 'open source', 'architecture'],
    goalKeywords: ['platform engineer', 'internal developer platform', 'cloud', 'infrastructure', 'developer experience'],
    recommendedWeeklyHours: 13,
    estimatedRampWeeks: 18,
    bestLearningStyles: ['Project-Based Building', 'Interactive Reading & Docs'],
    marketContext: market(
      'High',
      'Rapidly growing evolution of DevOps across mid-size and enterprise engineering organizations.',
      'Competitive',
      [
        'Typically expects both software development fluency and cloud/container familiarity.',
      ],
      ['Developer tooling or IaC projects', 'Strong software + cloud fundamentals', 'System design awareness'],
      ['Internal Developer Portals (Backstage)', 'Crossplane control planes', 'Platform-as-a-Product metrics', 'Automated dev environments']
    ),
  },

  // =========================================================================
  // F. CYBERSECURITY (3)
  // =========================================================================
  {
    id: 'sec_analyst',
    title: 'Security Analyst',
    domain: 'Cybersecurity',
    shortDescription:
      'Detect threats, investigate security alerts, analyze network telemetry, and defend organizational assets.',
    roleDescription:
      'Security Analysts sit on the front line of cyber defense—monitoring authentication, endpoint, and network telemetry, triaging suspicious activity, mapping attacker techniques, and strengthening detection playbooks.',
    dayToDayResponsibilities: [
      'Investigate SIEM security alerts across network logs, endpoints, and identity providers.',
      'Analyze packet captures, phishing artifacts, and anomalous behavior using structured playbooks.',
      'Document incident timelines, containment actions, and detection tuning improvements.',
      'Support vulnerability triage and security awareness across engineering and IT teams.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.sec_ops,
      SKILL_LIB.linux_networking,
      SKILL_LIB.python,
      SKILL_LIB.cloud_sec,
      SKILL_LIB.databases_sql,
    ],
    requiredSoftSkills: [
      'Investigative persistence and pattern recognition',
      'Calm, structured triage under time pressure',
      'Clear incident report writing',
      'Ethical integrity and confidentiality',
    ],
    beginnerEntryRequirements: [
      'Solid grasp of networking (TCP/IP, DNS, HTTP, TLS), Linux/Windows fundamentals, and log analysis.',
      'Hands-on blue-team lab writeups or documented SIEM detection exercises.',
      'Basic Python/Bash scripting for log parsing and alert enrichment.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Home-Lab SIEM Detection & Incident Playbook',
        scope: 'Ingest auth & web logs, write 5 MITRE ATT&CK detection rules, and document simulated triage.',
        skillsPracticed: ['SIEM & Threat Analysis', 'Linux', 'Networking'],
      },
      {
        title: 'Automated Log Anomaly & IOC Enricher',
        scope: 'Build a Python CLI that parses server logs, flags brute-force patterns, and outputs triage summaries.',
        skillsPracticed: ['Python', 'Security Operations', 'SQL'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Security / SOC Analyst', '0–2 yrs', 'Alert triage, log investigation, playbook execution'],
      ['Mid', 'Security Analyst / Threat Hunter', '2–4 yrs', 'Detection engineering, complex incident response'],
      ['Senior', 'Senior Incident Response / SecOps Lead', '4–7 yrs', 'Threat architecture, purple teaming, SOC leadership'],
      ['Staff', 'Principal Security Operations Architect', '7+ yrs', 'Enterprise cyber-defense and resilience strategy'],
    ]),
    relevantDegrees: ['cybersecurity', 'information security', 'computer science', 'information technology'],
    adjacentDegrees: ['computer engineering', 'information systems', 'networking', 'criminal justice'],
    interestKeywords: ['cybersecurity', 'security', 'networking', 'linux', 'forensics', 'defense', 'privacy', 'threat analysis'],
    goalKeywords: ['security analyst', 'cybersecurity', 'soc', 'blue team', 'incident response'],
    recommendedWeeklyHours: 11,
    estimatedRampWeeks: 15,
    bestLearningStyles: ['Project-Based Building', 'Structured Video & Courses'],
    marketContext: market(
      'High',
      'Persistent global demand across enterprises, FinTech, healthcare, and managed security providers.',
      'Moderate',
      [
        'Many entry applicants rely solely on theory; documented hands-on lab writeups and log-parsing scripts carry far more weight.',
      ],
      ['Networking & Linux fundamentals', 'Hands-on blue-team lab writeups', 'Clear incident documentation'],
      ['Detection-as-code pipelines', 'Identity threat detection (ITDR)', 'AI-assisted alert correlation', 'Endpoint telemetry automation']
    ),
  },
  {
    id: 'sec_appsec',
    title: 'Application Security Engineer',
    domain: 'Cybersecurity',
    shortDescription:
      'Audit codebases, eliminate OWASP vulnerabilities, and embed secure-by-default patterns into product engineering.',
    roleDescription:
      'Application Security Engineers partner directly with software developers to prevent vulnerabilities before shipping—running threat models, code reviews, automated SAST/DAST checks, and secure authentication design.',
    dayToDayResponsibilities: [
      'Conduct threat modeling and security architecture reviews for new product features.',
      'Identify and help remediate injection, XSS, SSRF, and broken access-control flaws.',
      'Integrate automated dependency, secret, and static-analysis scanners into CI/CD pipelines.',
      'Build reusable secure coding libraries and mentor developers on safe engineering patterns.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.appsec,
      SKILL_LIB.backend_apis,
      SKILL_LIB.typescript,
      SKILL_LIB.python,
      SKILL_LIB.iac_cicd,
    ],
    requiredSoftSkills: [
      'Constructive, developer-friendly collaboration',
      'Adversarial thinking paired with practical remediation',
      'Clear risk prioritization (critical vs noise)',
      'Strong technical writing for security advisories',
    ],
    beginnerEntryRequirements: [
      'Hands-on web development experience (reading/writing real backend & frontend code).',
      'Deep practical understanding of OWASP Top 10, authentication, sessions, and authorization flaws.',
      'Portfolio featuring documented vulnerability audits, secure refactors, or security tooling.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'OWASP Remediation Lab & Automated Security Test Suite',
        scope: 'Take an intentionally vulnerable API, patch auth/XSS/SQLi flaws, and prove fixes with automated tests.',
        skillsPracticed: ['Application Security', 'Backend APIs', 'Testing'],
      },
      {
        title: 'CI/CD Secret & Unsafe-Pattern Static Checker',
        scope: 'Write a TypeScript/Python analyzer scanning PR diffs for risky patterns with clear remediation hints.',
        skillsPracticed: ['TypeScript', 'Python', 'DevSecOps'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Associate AppSec Engineer', '0–2 yrs', 'Vulnerability triage, scanner tuning, guided code audits'],
      ['Mid', 'Application Security Engineer', '2–4 yrs', 'Threat modeling, secure framework guardrails, pen-test coordination'],
      ['Senior', 'Senior Product Security Engineer', '4–7 yrs', 'Org-wide secure SDLC architecture and cryptography reviews'],
      ['Staff', 'Principal Product Security Architect', '7+ yrs', 'Leading application & AI security engineering strategy'],
    ]),
    relevantDegrees: ['computer science', 'cybersecurity', 'software engineering', 'information security'],
    adjacentDegrees: ['computer engineering', 'information technology', 'mathematics'],
    interestKeywords: ['cybersecurity', 'security', 'web', 'backend', 'developer tools', 'open source', 'privacy', 'code review'],
    goalKeywords: ['application security', 'appsec', 'product security', 'cybersecurity', 'secure coding'],
    recommendedWeeklyHours: 13,
    estimatedRampWeeks: 18,
    bestLearningStyles: ['Project-Based Building', 'Interactive Reading & Docs'],
    marketContext: market(
      'High',
      'Strong demand in SaaS, FinTech, and AI product teams where shipping fast requires built-in security guardrails.',
      'Competitive',
      [
        'Employers expect real software development comprehension—being able to write clean patches, not just run automated scanners.',
      ],
      ['Web/API engineering fluency', 'OWASP Top 10 remediation proof', 'Threat modeling fundamentals'],
      ['LLM prompt-injection & AI AppSec', 'Software supply-chain security', 'Memory-safe languages', 'Automated PR security reviews']
    ),
  },
  {
    id: 'sec_cloud',
    title: 'Cloud Security Engineer',
    domain: 'Cybersecurity',
    shortDescription:
      'Harden cloud identities, networks, containers, and IaC pipelines using policy-as-code and zero-trust principles.',
    roleDescription:
      'Cloud Security Engineers protect modern cloud infrastructure—auditing IAM boundaries, enforcing Terraform security policies in CI, securing Kubernetes clusters, and automating rapid cloud posture remediation.',
    dayToDayResponsibilities: [
      'Design least-privilege IAM architectures, KMS encryption patterns, and network segmentation.',
      'Embed automated IaC misconfiguration checks and container image scanning into CI/CD.',
      'Investigate cloud audit logs (CloudTrail/Cloud Audit Logs) and harden production clusters.',
      'Partner with Cloud and DevOps teams to build secure-by-default infrastructure modules.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.cloud_sec,
      SKILL_LIB.cloud_arch,
      SKILL_LIB.iac_cicd,
      SKILL_LIB.linux_networking,
      SKILL_LIB.containers_k8s,
    ],
    requiredSoftSkills: [
      'Pragmatic balance between security and velocity',
      'Clear architectural risk communication',
      'Cross-team partnership with DevOps & SRE',
      'Systematic verification discipline',
    ],
    beginnerEntryRequirements: [
      'Solid cloud fundamentals (IAM, VPC, storage permissions) plus Linux/networking knowledge.',
      'Hands-on Terraform/IaC security hardening project with automated policy checks.',
      'Familiarity with container security and cloud audit logging.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Zero-Trust Terraform Landing Zone & Policy Gate',
        scope: 'Create hardened Terraform modules paired with OPA/Checkov checks blocking insecure PRs in CI.',
        skillsPracticed: ['Cloud Security', 'Terraform', 'CI/CD'],
      },
      {
        title: 'Cloud IAM Least-Privilege Auditor',
        scope: 'Build a script analyzing sample IAM JSON policies for overly broad wildcards and privilege escalation.',
        skillsPracticed: ['Cloud IAM', 'Python', 'Security Analysis'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Cloud Security Engineer', '0–2 yrs', 'IAM reviews, CSPM alert triage, IaC scanner integration'],
      ['Mid', 'Cloud Security Engineer', '2–4 yrs', 'Zero-trust cloud architecture, Kubernetes hardening, DevSecOps'],
      ['Senior', 'Senior Cloud Security Architect', '4–7 yrs', 'Multi-cloud security blueprints and automated guardrails'],
      ['Staff', 'Principal Infrastructure Security Lead', '7+ yrs', 'Enterprise cloud security governance and strategy'],
    ]),
    relevantDegrees: ['cybersecurity', 'computer science', 'information technology', 'computer engineering'],
    adjacentDegrees: ['software engineering', 'information systems', 'electrical engineering'],
    interestKeywords: ['cybersecurity', 'cloud infrastructure', 'security', 'networking', 'devops', 'linux', 'privacy', 'architecture'],
    goalKeywords: ['cloud security', 'devsecops', 'cybersecurity', 'iam', 'cloud'],
    recommendedWeeklyHours: 13,
    estimatedRampWeeks: 18,
    bestLearningStyles: ['Interactive Reading & Docs', 'Project-Based Building'],
    marketContext: market(
      'Very High',
      'One of the highest-demand intersections in technology, combining cloud architecture scarcity with security criticality.',
      'High',
      [
        'Typically sits at the overlap of cloud engineering and security; students who build hands-on Terraform security labs stand out early.',
      ],
      ['Cloud IAM & VPC fluency', 'IaC security automation project', 'Linux & container security basics'],
      ['Cloud-Native Application Protection (CNAPP)', 'Policy-as-code (OPA)', 'Workload identity federation', 'AI infrastructure security']
    ),
  },

  // =========================================================================
  // G. UX & PRODUCT DESIGN (4)
  // =========================================================================
  {
    id: 'ux_designer',
    title: 'UX Designer',
    domain: 'UX & Product Design',
    shortDescription:
      'Simplify complex user journeys through research-backed wireframes, information architecture, and usability testing.',
    roleDescription:
      'UX Designers focus on how products feel and flow—translating user research into intuitive navigation structures, wireframes, prototypes, and validated task flows that remove friction.',
    dayToDayResponsibilities: [
      'Map end-to-end user journeys, edge cases, and information architecture for core features.',
      'Build low- and high-fidelity interactive prototypes in Figma for rapid usability validation.',
      'Run moderated and unmoderated usability tests and iterate designs from observed behavior.',
      'Collaborate closely with PMs and frontend engineers to ensure accessible, faithful execution.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.figma_design,
      SKILL_LIB.interaction_ia,
      SKILL_LIB.user_research,
      SKILL_LIB.css_a11y,
      SKILL_LIB.product_strategy,
    ],
    requiredSoftSkills: [
      'Deep user empathy without ego attachment',
      'Clear rationale presentation in design critiques',
      'Facilitating workshops across disciplines',
      'Obsession with clarity and cognitive load',
    ],
    beginnerEntryRequirements: [
      'Portfolio of 2–3 case studies showing problem framing, research insights, iterations, and final flows.',
      'Strong Figma prototyping and accessibility fundamentals.',
      'Ability to explain design decisions clearly rather than showing only polished mockups.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'University Course & Career Registration Redesign',
        scope: 'Conduct 5 student usability tests, map failure points, and prototype a streamlined flow in Figma.',
        skillsPracticed: ['UX Research', 'Information Architecture', 'Figma'],
      },
      {
        title: 'Accessible Multi-Step Financial Onboarding Flow',
        scope: 'Design empty, loading, validation-error, and confirmation states verified for WCAG contrast.',
        skillsPracticed: ['Interaction Design', 'Accessibility', 'Prototyping'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior UX Designer', '0–2 yrs', 'Wireframes, prototypes, usability test support'],
      ['Mid', 'UX Designer', '2–4 yrs', 'Owning end-to-end user journeys across key product workflows'],
      ['Senior', 'Senior UX Designer', '4–7 yrs', 'Cross-surface UX architecture and research-led strategy'],
      ['Staff', 'Staff / Principal UX Architect', '7+ yrs', 'Org-wide experience coherence and design leadership'],
    ]),
    relevantDegrees: ['human-computer interaction', 'design', 'interaction design', 'cognitive science', 'psychology'],
    adjacentDegrees: ['computer science', 'information systems', 'communications', 'architecture'],
    interestKeywords: ['ux', 'design systems', 'interfaces', 'accessibility', 'user research', 'prototyping', 'human-centered', 'product'],
    goalKeywords: ['ux designer', 'user experience', 'design', 'ux', 'prototyping'],
    recommendedWeeklyHours: 10,
    estimatedRampWeeks: 14,
    bestLearningStyles: ['Project-Based Building', 'Mentorship & Peer Study'],
    marketContext: market(
      'High',
      'Essential discipline across SaaS, consumer apps, FinTech, healthcare, and enterprise modernization.',
      'Moderate',
      [
        'Portfolios overloaded with decorative UI dribbble shots without real problem-solving or usability evidence rarely advance.',
      ],
      ['2–3 process-driven UX case studies', 'Figma prototyping mastery', 'Accessibility & usability fluency'],
      ['Design tokens synced to code', 'AI-assisted rapid prototyping', 'Conversational & agentic UX patterns', 'Automated accessibility audits']
    ),
  },
  {
    id: 'ux_product_designer',
    title: 'Product Designer',
    domain: 'UX & Product Design',
    shortDescription:
      'Unite visual craft, interaction systems, and product strategy to ship end-to-end digital products.',
    roleDescription:
      'Product Designers own the complete craft arc from early problem definition and UX flows to high-craft visual systems, design tokens, and tight engineering collaboration—balancing user delight with business outcomes.',
    dayToDayResponsibilities: [
      'Shape product concepts alongside PMs and engineers from early framing through final visual polish.',
      'Extend scalable Figma design systems with clear typography, spacing, and state tokens.',
      'Prototype responsive desktop and mobile workflows and validate them with target users.',
      'Review live frontend implementations for visual precision, motion timing, and accessibility.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.figma_design,
      SKILL_LIB.interaction_ia,
      SKILL_LIB.css_a11y,
      SKILL_LIB.product_strategy,
      SKILL_LIB.user_research,
    ],
    requiredSoftSkills: [
      'High visual craft and typographic taste',
      'Product and business outcome awareness',
      'Tight pairing with frontend engineers',
      'Constructive critique and storytelling',
    ],
    beginnerEntryRequirements: [
      'Sharp portfolio demonstrating both end-to-end UX reasoning and refined visual UI craft.',
      'Fluency in Figma Auto Layout, component libraries, and responsive design principles.',
      'Working literacy in HTML/CSS constraints to partner smoothly with engineers.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'End-to-End B2B SaaS Workspace & Design System',
        scope: 'Design a multi-view analytics workspace with reusable Figma tokens and documented state specs.',
        skillsPracticed: ['Figma', 'Design Systems', 'Visual Craft', 'Product Thinking'],
      },
      {
        title: 'Shipped Collaborative Web App with Engineer Peer',
        scope: 'Partner with a developer (or code the UI yourself) to ship a real tool and measure user completion.',
        skillsPracticed: ['Interaction Design', 'CSS/Accessibility', 'Product Iteration'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Associate Product Designer', '0–2 yrs', 'Feature UI/UX execution within an established design system'],
      ['Mid', 'Product Designer', '2–4 yrs', 'Owning complete product surfaces from discovery to launch'],
      ['Senior', 'Senior Product Designer', '4–7 yrs', 'Leading strategic product initiatives and design system evolution'],
      ['Staff', 'Staff / Principal Product Designer', '7+ yrs', 'Setting visual & experiential bar across the product suite'],
    ]),
    relevantDegrees: ['design', 'human-computer interaction', 'graphic design', 'interaction design', 'industrial design'],
    adjacentDegrees: ['computer science', 'psychology', 'architecture', 'cognitive science'],
    interestKeywords: ['design systems', 'ux', 'interfaces', 'product', 'saas', 'visual design', 'frontend', 'startups'],
    goalKeywords: ['product designer', 'product design', 'ui/ux', 'design systems', 'design'],
    recommendedWeeklyHours: 11,
    estimatedRampWeeks: 15,
    bestLearningStyles: ['Project-Based Building', 'Mentorship & Peer Study'],
    marketContext: market(
      'High',
      'The most common generalist design title across startups and modern SaaS technology companies.',
      'Moderate',
      [
        'Requires balancing visual polish with real product constraints; portfolios with shipped code or real user validation stand out sharply.',
      ],
      ['Polished case-study portfolio', 'Figma systems fluency', 'Product & frontend handoff literacy'],
      ['Code-backed design systems', 'Variable fonts & adaptive themes', 'AI copilot UX patterns', 'Interactive micro-prototyping']
    ),
  },
  {
    id: 'ux_researcher',
    title: 'UX Researcher',
    domain: 'UX & Product Design',
    shortDescription:
      'Uncover deep human insights through qualitative interviews, usability studies, and mixed-methods synthesis.',
    roleDescription:
      'UX Researchers de-risk product and design investments by designing rigorous qualitative and quantitative studies—revealing how users actually think, decide, and struggle so teams build with confidence.',
    dayToDayResponsibilities: [
      'Plan and conduct generative interviews, contextual inquiries, and moderated usability studies.',
      'Design surveys and pair qualitative findings with behavioral product analytics.',
      'Synthesize messy evidence into crisp insights, opportunity maps, and actionable recommendations.',
      'Partner with PMs and designers to embed continuous user research into roadmap decisions.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.user_research,
      SKILL_LIB.math_stats,
      SKILL_LIB.product_strategy,
      SKILL_LIB.interaction_ia,
      SKILL_LIB.data_viz,
    ],
    requiredSoftSkills: [
      'Unbiased interviewing and active listening',
      'Rigorous methodological judgment',
      'Compelling narrative synthesis for stakeholders',
      'Research ethics and participant care',
    ],
    beginnerEntryRequirements: [
      'Portfolio of 2–3 end-to-end research studies clearly explaining methodology, sample, synthesis, and product impact.',
      'Command of qualitative coding, usability testing, and basic survey/quantitative statistics.',
      'Ability to connect research findings directly to concrete product changes.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Mixed-Methods Student Workflow Study',
        scope: 'Combine a 50-response survey with 8 in-depth interviews and publish prioritized product opportunities.',
        skillsPracticed: ['User Research', 'Survey Statistics', 'Synthesis'],
      },
      {
        title: 'Comparative Usability Benchmark Report',
        scope: 'Evaluate 2 competing apps on task success rate, time-on-task, and friction severity.',
        skillsPracticed: ['Usability Testing', 'Metrics', 'Interaction Evaluation'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior UX Researcher', '0–2 yrs', 'Usability testing, interview facilitation, note synthesis'],
      ['Mid', 'UX Researcher', '2–4 yrs', 'Owning mixed-methods research roadmaps for product squads'],
      ['Senior', 'Senior UX Researcher', '4–7 yrs', 'Foundational strategic research shaping multi-year product bets'],
      ['Staff', 'Principal Researcher / Head of Insights', '7+ yrs', 'Leading research ops and executive insight strategy'],
    ]),
    relevantDegrees: ['psychology', 'human-computer interaction', 'cognitive science', 'sociology', 'anthropology'],
    adjacentDegrees: ['design', 'statistics', 'communications', 'data science', 'economics'],
    interestKeywords: ['user research', 'ux', 'psychology', 'human-centered', 'product', 'research', 'accessibility', 'interviews'],
    goalKeywords: ['ux researcher', 'user research', 'uxr', 'design research', 'insights'],
    recommendedWeeklyHours: 9,
    estimatedRampWeeks: 13,
    bestLearningStyles: ['Mentorship & Peer Study', 'Interactive Reading & Docs'],
    marketContext: market(
      'Selective-High',
      'Valued at mid-to-large product organizations, healthcare tech, and complex enterprise software teams.',
      'Moderate',
      [
        'Smaller team sizes than engineering mean portfolios must prove concrete influence on product decisions, not just academic papers.',
      ],
      ['Applied mixed-methods case studies', 'Interview & usability craft', 'Clear stakeholder storytelling'],
      ['AI-assisted transcript coding (human-verified)', 'Continuous research repositories', 'Unmoderated remote testing platforms', 'Mixed-methods telemetry integration']
    ),
  },
  {
    id: 'ux_interaction',
    title: 'Interaction Designer',
    domain: 'UX & Product Design',
    shortDescription:
      'Craft fluid workflows, micro-interactions, responsive states, and tactile software choreography.',
    roleDescription:
      'Interaction Designers specialize in the mechanics of how interfaces respond to human intent—engineering state transitions, keyboard/touch affordances, motion systems, and complex multi-step product workflows.',
    dayToDayResponsibilities: [
      'Design detailed interaction flows covering hover, focus, loading, empty, and error transitions.',
      'Build high-fidelity interactive prototypes testing timing, feedback, and spatial choreography.',
      'Establish motion guidelines and accessible interaction patterns across design systems.',
      'Pair directly with frontend/mobile engineers to refine interactive feel in live code.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.interaction_ia,
      SKILL_LIB.figma_design,
      SKILL_LIB.css_a11y,
      SKILL_LIB.user_research,
      SKILL_LIB.react,
    ],
    requiredSoftSkills: [
      'Precision for timing, feedback, and edge states',
      'Technical empathy with frontend engineering',
      'Clear specification of dynamic behaviors',
      'Iterative prototyping curiosity',
    ],
    beginnerEntryRequirements: [
      'Interactive prototypes (Figma or live web code) showcasing thoughtful state transitions and usability.',
      'Strong command of information architecture, accessibility, and motion restraint.',
      'Clear before/after demonstrations showing reduced friction.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Keyboard-First Command Palette & Workflow Prototype',
        scope: 'Design and prototype a complex productivity tool with instant feedback, shortcuts, and WCAG focus.',
        skillsPracticed: ['Interaction Design', 'Figma', 'Accessibility'],
      },
      {
        title: 'Interactive Motion & State Specification Library',
        scope: 'Document micro-interaction curves, reduced-motion fallbacks, and live CSS/React demos.',
        skillsPracticed: ['Prototyping', 'CSS/React', 'Design Systems'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Interaction Designer', '0–2 yrs', 'Prototyping flows, micro-interactions, state specs'],
      ['Mid', 'Interaction Designer', '2–4 yrs', 'Owning complex interactive tools, editors, or mobile gestures'],
      ['Senior', 'Senior Interaction / Design Technologist', '4–7 yrs', 'Interactive system architecture and prototype-to-code craft'],
      ['Staff', 'Principal Interaction Designer', '7+ yrs', 'Defining flagship interaction paradigms across platforms'],
    ]),
    relevantDegrees: ['interaction design', 'human-computer interaction', 'design', 'computer science'],
    adjacentDegrees: ['cognitive science', 'industrial design', 'software engineering', 'media arts'],
    interestKeywords: ['interfaces', 'ux', 'design systems', 'prototyping', 'animation', 'frontend', 'accessibility', 'creative tech'],
    goalKeywords: ['interaction designer', 'ixd', 'prototyping', 'design technologist', 'ux'],
    recommendedWeeklyHours: 10,
    estimatedRampWeeks: 14,
    bestLearningStyles: ['Project-Based Building', 'Interactive Reading & Docs'],
    marketContext: market(
      'Selective-High',
      'High demand in creative tools, developer SaaS, spatial/mobile products, and design-system teams.',
      'Moderate',
      [
        'Candidates who can prototype both in Figma and basic HTML/CSS/React stand out significantly in technical product orgs.',
      ],
      ['Interactive prototype portfolio', 'State & accessibility rigor', 'Strong visual/motion craft'],
      ['Code-first prototyping', 'Adaptive spatial interfaces', 'Real-time collaborative canvas UX', 'Reduced-motion accessibility systems']
    ),
  },

  // =========================================================================
  // H. FINTECH & QUANTITATIVE (3)
  // =========================================================================
  {
    id: 'fin_fintech_analyst',
    title: 'FinTech Analyst',
    domain: 'FinTech & Quantitative',
    shortDescription:
      'Analyze payments, credit risk, product economics, and financial operations inside modern financial technology.',
    roleDescription:
      'FinTech Analysts combine SQL/Python analytics with financial domain fluency—evaluating payment conversion, fraud loss rates, lending portfolio performance, and unit economics across digital banking and payments.',
    dayToDayResponsibilities: [
      'Monitor payment authorization rates, chargeback/fraud loss metrics, and credit portfolio health.',
      'Write SQL and Python analyses to quantify pricing, interchange, and risk-model trade-offs.',
      'Build automated financial KPI dashboards and executive risk review decks.',
      'Partner with product, risk, and compliance teams to launch new financial features safely.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.quant_finance,
      SKILL_LIB.databases_sql,
      SKILL_LIB.python,
      SKILL_LIB.data_viz,
      SKILL_LIB.business_acumen,
    ],
    requiredSoftSkills: [
      'Commercial sharpness around risk vs growth',
      'High precision with financial figures',
      'Clear communication across product & risk teams',
      'Curiosity about payment rails and regulation',
    ],
    beginnerEntryRequirements: [
      'Solid SQL, spreadsheet/Python modeling, and foundational finance or payments literacy.',
      'Portfolio projects analyzing credit risk, fraud detection, or payments unit economics.',
      'Strong attention to numerical verification and clear reporting.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Digital Payments Funnel & Fraud Loss Diagnostic',
        scope: 'Analyze simulated transaction data in SQL/Python to quantify false-decline vs fraud trade-offs.',
        skillsPracticed: ['FinTech Modeling', 'SQL', 'Python', 'Visualization'],
      },
      {
        title: 'Lending Cohort Default & Unit-Economics Dashboard',
        scope: 'Track vintage default curves, net interest margin, and sensitivity under rate scenarios.',
        skillsPracticed: ['Financial Analytics', 'Risk Metrics', 'Business Framing'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'FinTech / Risk Analyst', '0–2 yrs', 'Portfolio monitoring, SQL diagnostics, payment/risk reporting'],
      ['Mid', 'Senior FinTech Analyst', '2–4 yrs', 'Owning credit/fraud strategy, pricing analytics, partner launches'],
      ['Senior', 'Risk & Financial Strategy Lead', '4–7 yrs', 'Leading multi-product underwriting and monetization analytics'],
      ['Staff', 'Director of FinTech Analytics / Risk', '7+ yrs', 'Executive risk & financial strategy leadership'],
    ]),
    relevantDegrees: ['finance', 'economics', 'business analytics', 'data science', 'mathematics', 'financial engineering'],
    adjacentDegrees: ['computer science', 'statistics', 'accounting', 'business administration'],
    interestKeywords: ['fintech', 'finance', 'markets', 'payments', 'risk', 'product analytics', 'economics', 'data'],
    goalKeywords: ['fintech', 'fintech analyst', 'payments', 'risk analyst', 'finance'],
    recommendedWeeklyHours: 10,
    estimatedRampWeeks: 14,
    bestLearningStyles: ['Structured Video & Courses', 'Project-Based Building'],
    marketContext: market(
      'High',
      'Strong demand across payment processors, neobanks, lending platforms, and embedded-finance SaaS companies.',
      'Moderate',
      [
        'Finance majors often lack SQL/Python depth while CS majors lack financial risk fluency—combining both creates a sharp edge.',
      ],
      ['SQL + Python financial analyses', 'Payments/risk domain literacy', 'Clear quantitative case studies'],
      ['Real-time payment rails (FedNow/UPI)', 'ML fraud & credit underwriting', 'Embedded B2B finance APIs', 'Automated regulatory reporting']
    ),
  },
  {
    id: 'fin_quant_analyst',
    title: 'Quantitative Analyst',
    domain: 'FinTech & Quantitative',
    shortDescription:
      'Apply stochastic mathematics, statistical modeling, and high-performance computing to pricing, risk, and systematic strategies.',
    roleDescription:
      'Quantitative Analysts develop mathematical models and fast computational algorithms for asset pricing, portfolio optimization, market microstructure, and systematic risk management across trading firms and financial institutions.',
    dayToDayResponsibilities: [
      'Formulate and backtest statistical, pricing, and risk models on historical time-series data.',
      'Write clean, vectorized Python and/or C++ code for fast numerical simulation and execution.',
      'Validate models against out-of-sample regimes, transaction costs, and tail-risk stress scenarios.',
      'Present mathematical assumptions and empirical results to trading, risk, and engineering peers.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.math_stats,
      SKILL_LIB.python,
      SKILL_LIB.quant_finance,
      SKILL_LIB.low_latency_cpp,
      SKILL_LIB.dsa,
    ],
    requiredSoftSkills: [
      'Deep mathematical rigor and skepticism of overfitting',
      'Precision under fast analytical questioning',
      'Clear communication of complex math',
      'Disciplined research reproducibility',
    ],
    beginnerEntryRequirements: [
      'Strong university-level probability, linear algebra, calculus, and statistical modeling.',
      'High proficiency in Python numerical stack (NumPy/SciPy/Pandas) and algorithmic problem solving (C++ a plus).',
      'Reproducible quantitative research projects avoiding look-ahead bias.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Multi-Factor Portfolio Risk & Backtesting Engine',
        scope: 'Implement walk-forward cross-validation, transaction-cost modeling, and drawdown diagnostics in Python.',
        skillsPracticed: ['Quantitative Modeling', 'Python', 'Probability & Statistics'],
      },
      {
        title: 'Monte Carlo Option Pricer & Variance Reduction Study',
        scope: 'Benchmark antithetic/control variates and compare runtime across pure Python vs vectorized NumPy/C++.',
        skillsPracticed: ['Numerical Computing', 'Stochastic Math', 'Performance'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Junior Quantitative Analyst', '0–2 yrs', 'Data hygiene, model validation, backtesting infrastructure'],
      ['Mid', 'Quantitative Analyst / Researcher', '2–5 yrs', 'Independent signal/pricing model research and risk ownership'],
      ['Senior', 'Senior Quant Researcher', '5–8 yrs', 'Leading systematic strategy pods or enterprise risk models'],
      ['Staff', 'Head of Quantitative Research', '8+ yrs', 'Defining firm-wide quantitative modeling and capital allocation'],
    ]),
    relevantDegrees: ['mathematics', 'statistics', 'financial engineering', 'physics', 'computer science', 'quantitative finance'],
    adjacentDegrees: ['economics', 'data science', 'electrical engineering', 'finance'],
    interestKeywords: ['fintech', 'markets', 'finance', 'algorithms', 'statistics', 'math', 'optimization', 'research'],
    goalKeywords: ['quant', 'quantitative analyst', 'quantitative', 'trading', 'financial engineering', 'fintech'],
    recommendedWeeklyHours: 16,
    estimatedRampWeeks: 24,
    bestLearningStyles: ['Interactive Reading & Docs', 'Project-Based Building'],
    marketContext: market(
      'Selective-High',
      'High-compensation specialist roles at quantitative trading firms, hedge funds, asset managers, and investment banks.',
      'High',
      [
        'Intense mathematical probability, brainteaser, and algorithmic coding interview loops.',
        'Requires strict empirical discipline to avoid overfit backtests.',
      ],
      ['Probability & math mastery', 'Python/C++ numerical fluency', 'Rigorous out-of-sample quant projects'],
      ['Alternative-data NLP signals', 'GPU-accelerated Monte Carlo simulation', 'Machine-learning execution optimization', 'Real-time risk engines']
    ),
  },
  {
    id: 'fin_data_analyst',
    title: 'Financial Data Analyst',
    domain: 'FinTech & Quantitative',
    shortDescription:
      'Turn financial ledgers, market feeds, and customer transactions into audited models and strategic reporting.',
    roleDescription:
      'Financial Data Analysts modernize corporate finance and market reporting—replacing brittle manual spreadsheets with SQL pipelines, automated Python reconciliations, and clear executive variance dashboards.',
    dayToDayResponsibilities: [
      'Build automated SQL and Python pipelines connecting ERP, billing, and market datasets.',
      'Deliver revenue forecasting, margin analysis, and budget-vs-actual variance reporting.',
      'Maintain high-integrity financial dashboards for CFO, FP&A, and business leaders.',
      'Audit data discrepancies and enforce reproducible financial reporting controls.',
    ],
    requiredTechnicalSkills: [
      SKILL_LIB.databases_sql,
      SKILL_LIB.quant_finance,
      SKILL_LIB.data_viz,
      SKILL_LIB.python,
      SKILL_LIB.business_acumen,
    ],
    requiredSoftSkills: [
      'Zero-tolerance accuracy on financial numbers',
      'Clear reconciliation and audit documentation',
      'Translating financial drivers for non-finance teams',
      'Structured time management around reporting cycles',
    ],
    beginnerEntryRequirements: [
      'Strong SQL and spreadsheet modeling paired with foundational accounting/finance concepts.',
      'Automated reporting or forecasting case studies built with SQL/Python + BI tools.',
      'Strong analytical clarity and reliability.',
    ],
    suggestedBeginnerProjects: [
      {
        title: 'Automated SaaS ARR & Revenue Waterfall Pipeline',
        scope: 'Compute new, expansion, contraction, and churn ARR directly from billing events in SQL + BI.',
        skillsPracticed: ['SQL', 'Financial Modeling', 'Data Visualization'],
      },
      {
        title: 'Public Equities Fundamental Screening & Variance Tool',
        scope: 'Ingest public financial ratios in Python, automate peer benchmarks, and visualize margin trends.',
        skillsPracticed: ['Python', 'Finance', 'Reporting'],
      },
    ],
    careerProgression: progression([
      ['Entry', 'Financial Data Analyst', '0–2 yrs', 'Variance reporting, SQL reconciliation, BI dashboards'],
      ['Mid', 'Senior Financial Data Analyst', '2–4 yrs', 'Automated forecasting models, executive FP&A analytics'],
      ['Senior', 'Finance Analytics Lead', '4–7 yrs', 'Enterprise financial data architecture and strategic modeling'],
      ['Staff', 'Director of Strategic Finance & Analytics', '7+ yrs', 'Partnering with CFO on capital planning and data strategy'],
    ]),
    relevantDegrees: ['finance', 'accounting', 'economics', 'business analytics', 'data science'],
    adjacentDegrees: ['mathematics', 'statistics', 'information systems', 'business administration'],
    interestKeywords: ['finance', 'fintech', 'data', 'markets', 'dashboards', 'sql', 'business', 'economics'],
    goalKeywords: ['financial data analyst', 'finance analyst', 'fp&a', 'fintech', 'financial analytics'],
    recommendedWeeklyHours: 9,
    estimatedRampWeeks: 13,
    bestLearningStyles: ['Structured Video & Courses', 'Project-Based Building'],
    marketContext: market(
      'High',
      'Steady demand across technology finance teams, asset managers, banks, and scaling SaaS organizations modernizing FP&A.',
      'Accessible',
      [
        'Standing out comes from automating messy spreadsheet workflows using clean SQL and Python rather than manual copy-paste.',
      ],
      ['SQL + financial statement literacy', 'Automated BI reporting project', 'High numerical rigor'],
      ['Modern cloud FP&A platforms', 'Warehouse-backed revenue recognition', 'Automated anomaly flagging', 'AI financial variance summaries']
    ),
  },
];

function defaultUsefulSubjectsForDomain(domain: CareerDomainName): string[] {
  switch (domain) {
    case 'Software Engineering':
      return ['Mathematics', 'Computer Science / IT', 'Logical Reasoning'];
    case 'AI & Machine Learning':
      return ['Mathematics (Linear Algebra & Probability)', 'Statistics', 'Computer Science'];
    case 'Data Science & Analytics':
      return ['Mathematics', 'Statistics', 'Economics or Computer Science'];
    case 'Product Management':
      return ['Mathematics', 'Economics / Business Studies', 'Communication & Writing'];
    case 'Cloud & DevOps':
      return ['Computer Science', 'Networking Basics', 'Mathematics'];
    case 'Cybersecurity':
      return ['Computer Science', 'Networking & Logic', 'Mathematics'];
    case 'UX & Product Design':
      return ['Art & Visual Design', 'Psychology', 'Communication or Computer Applications'];
    case 'FinTech & Quantitative':
      return ['Mathematics', 'Economics & Finance', 'Statistics / Computer Science'];
    default:
      return ['Core School Subjects', 'Communication', 'Problem Solving'];
  }
}

const ENRICHED_LEGACY_CAREERS: CareerCatalogEntry[] = LEGACY_TECH_CAREERS.map((entry) => {
  const { broadCategory, subArea } = inferBroadCategoryFromDomain(entry.domain);
  const peerIds = LEGACY_TECH_CAREERS.filter(
    (other) => other.id !== entry.id && other.domain === entry.domain
  )
    .slice(0, 3)
    .map((other) => other.id);

  return {
    ...entry,
    broadCategory: entry.broadCategory ?? broadCategory,
    subArea: entry.subArea ?? subArea,
    usefulSubjects: entry.usefulSubjects ?? defaultUsefulSubjectsForDomain(entry.domain),
    relatedCareerIds: entry.relatedCareerIds ?? peerIds,
  };
});

export const CAREER_CATALOG: readonly CareerCatalogEntry[] = [
  ...ENRICHED_LEGACY_CAREERS,
  ...MULTI_STREAM_CAREERS,
];

export const ALL_CAREER_DOMAINS: readonly CareerDomainName[] = [
  'Science & Research',
  'Medicine & Healthcare',
  'Commerce, Finance & Business',
  'Arts, Humanities & Law',
  'Design & Creative Fields',
  'UX & Product Design',
  'Civil & Core Engineering',
  'Software Engineering',
  'AI & Machine Learning',
  'Data Science & Analytics',
  'Product Management',
  'Cloud & DevOps',
  'Cybersecurity',
  'FinTech & Quantitative',
  'Media, Education & Vocational',
];

export function getCareerById(id: string | null | undefined): CareerCatalogEntry | undefined {
  if (!id) return undefined;
  return CAREER_CATALOG.find((career) => career.id === id);
}

export function getCareersByBroadCategory(
  category: BroadCareerCategoryId,
  subArea?: string | null
): CareerCatalogEntry[] {
  return CAREER_CATALOG.filter((career) => {
    const resolved =
      career.broadCategory ?? inferBroadCategoryFromDomain(career.domain).broadCategory;
    if (resolved !== category) return false;
    if (subArea && subArea !== 'All') {
      const resolvedSub =
        career.subArea ?? inferBroadCategoryFromDomain(career.domain).subArea;
      return resolvedSub === subArea;
    }
    return true;
  });
}

export function getRelatedCareers(career: CareerCatalogEntry, limit = 3): CareerCatalogEntry[] {
  const explicit = (career.relatedCareerIds ?? [])
    .map((id) => getCareerById(id))
    .filter((c): c is CareerCatalogEntry => Boolean(c && c.id !== career.id));

  if (explicit.length >= limit) {
    return explicit.slice(0, limit);
  }

  const seen = new Set<string>([career.id, ...explicit.map((c) => c.id)]);
  const resolvedCategory =
    career.broadCategory ?? inferBroadCategoryFromDomain(career.domain).broadCategory;

  const fallback = CAREER_CATALOG.filter((c) => {
    if (seen.has(c.id)) return false;
    const cat = c.broadCategory ?? inferBroadCategoryFromDomain(c.domain).broadCategory;
    return cat === resolvedCategory || c.domain === career.domain;
  });

  return [...explicit, ...fallback].slice(0, limit);
}
