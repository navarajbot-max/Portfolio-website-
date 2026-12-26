/**
 * ============================================================================
 * EASY SITE CONTENT EDITOR — Edit your portfolio text, stats, projects,
 * services, and links right here. No layout code changes needed!
 * ============================================================================
 */

export interface StatItem {
  value: string;
  label: string;
  detail: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export type ProjectCategory =
  | 'All'
  | 'AI Software'
  | 'Web Development'
  | 'Automation';

export interface ProjectCaseStudy {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  client: string;
  shortSummary: string;
  thumbnail: string;
  thumbnailAlt: string;
  tags: string[];
  problem: string;
  solution: string;
  architectureStack: string[];
  keyResults: { metric: string; label: string }[];
  liveUrl: string;
  repoUrl: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  icon: 'cpu' | 'code' | 'workflow';
  description: string;
  deliverables: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issuedDate: string;
  credentialId: string;
  summary: string;
  verifyUrl: string;
}

export interface AssistantTopic {
  id: string;
  chipLabel: string;
  keywords: string[];
  reply: string;
  jumpTarget?: 'services' | 'projects' | 'contact' | 'about';
  jumpLabel?: string;
}

/* ----------------------------------------------------------------------------
 * 1. PERSONAL PROFILE & HERO PLACEHOLDERS
 * -------------------------------------------------------------------------- */
export const PROFILE = {
  name: 'Navaraj Bot',
  initials: 'NB',
  role: 'AI Software Engineer & Web Developer',
  education: '+2 Graduate · Diploma in Computer Application',
  heroHeadline: 'Building Scalable & Intelligent Web Systems',
  heroSubtitle:
    'I leverage the power of AI to build modern, full-featured websites and mobile apps—bringing creative ideas to life with quality and customer satisfaction as my top priority.',
  headshotSrc: '/src/assets/images/developer_portrait_1798189923384.jpg',
  headshotAlt: 'Navaraj Bot headshot — Replace with your headshot',
  headshotHint: 'Replace with your headshot',
  email: 'navarajbot@gmail.com',
  location: 'San Francisco Bay Area · Available Worldwide',
  availability: 'Open for select projects & engineering roles',
  responseTime: 'Replies within 1 business day',
  socials: {
    github: 'https://github.com/navarajbot',
    linkedin: 'https://linkedin.com/in/navarajbot',
    x: 'https://x.com/navarajbot',
    dribbble: 'https://dribbble.com/navarajbot',
  },
};

/* ----------------------------------------------------------------------------
 * 2. KEY IMPACT STATS (4 x 3-col cards — edit numbers & labels freely)
 * -------------------------------------------------------------------------- */
export const IMPACT_STATS: StatItem[] = [
  {
    value: '40+',
    label: 'Projects Shipped',
    detail: 'Web apps, mobile apps & AI tools',
  },
  {
    value: '99.98%',
    label: 'System Uptime',
    detail: 'Across production deployments',
  },
  {
    value: '<120ms',
    label: 'Response Speed',
    detail: 'Median global API latency',
  },
  {
    value: '98%',
    label: 'Client Satisfaction',
    detail: 'Quality-first partnerships',
  },
];

/* ----------------------------------------------------------------------------
 * 3. ABOUT SECTION & CAPABILITIES SUMMARY
 * -------------------------------------------------------------------------- */
export const ABOUT_CONTENT = {
  eyebrow: 'About Navaraj',
  heading: 'Bringing creative ideas to life with modern AI technology',
  paragraphs: [
    'I do not have a background in traditional coding; I design and build modern applications and websites by leveraging AI agents. By embracing new technology, I bring creative ideas to life with quality and customer satisfaction as my top priority.',
    'From responsive business websites and mobile applications to smart workflow integrations, my focus is simple: deliver clean, dependable, user-friendly products that solve real problems and delight every visitor.',
  ],
  highlights: [
    'Modern websites & mobile apps built rapidly with AI-assisted workflows',
    'Strong focus on clean design, usability, and customer satisfaction',
    'Built-in SEO, mobile responsiveness, and multi-language readiness',
  ],
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Frontend',
    items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'SEO Optimization'],
  },
  {
    category: 'Backend',
    items: ['Node.js', 'REST & GraphQL', 'FastAPI', 'PostgreSQL', 'Apache Kafka', 'Redis'],
  },
  {
    category: 'AI Systems',
    items: ['Python', 'PyTorch', 'Vector Search', 'LangChain', 'RAG Pipelines'],
  },
  {
    category: 'Cloud DevOps',
    items: ['AWS', 'Docker', 'CI/CD Pipelines', 'Observability', 'Kubernetes'],
  },
];

/* ----------------------------------------------------------------------------
 * 4. FEATURED PROJECTS & CASE STUDIES (6 Unique Visual Cards)
 * -------------------------------------------------------------------------- */
export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'enterprise-document-intelligence',
    title: 'Enterprise Document Intelligence Platform',
    category: 'AI Software',
    year: '2026',
    client: 'Northbridge Compliance Group',
    shortSummary:
      'High-accuracy search and clause extraction workspace turning dense contracts and filings into cited, review-ready answers.',
    thumbnail: '/src/assets/images/case_study_doc_intel_1798189924261.jpg',
    thumbnailAlt: 'Placeholder visual for Enterprise Document Intelligence Platform showing layered archival documents',
    tags: ['Python', 'React', 'PostgreSQL'],
    problem:
      'Compliance analysts spent over four hours per filing manually cross-referencing hundreds of pages stored across disconnected document silos.',
    solution:
      'Built an automated ingestion pipeline paired with hybrid semantic-keyword search and a crisp React review interface where every answer links directly to its exact source page.',
    architectureStack: ['Python', 'FastAPI', 'LangChain', 'pgvector', 'React', 'AWS'],
    keyResults: [
      { metric: '2.4M+', label: 'Documents Indexed' },
      { metric: '68%', label: 'Faster Review Time' },
      { metric: '99.97%', label: 'Service Uptime' },
    ],
    liveUrl: 'https://example.com/case-study-doc-intel',
    repoUrl: 'https://github.com/navarajbot/doc-intelligence-platform',
  },
  {
    id: 'knowledge-workspace-portal',
    title: 'Unified Knowledge Search Portal',
    category: 'Web Development',
    year: '2026',
    client: 'Helios Engineering Teams',
    shortSummary:
      'Modern internal web portal uniting wikis, engineering specs, and release notes behind instant sub-second full-text search.',
    thumbnail: '/src/assets/images/project_knowledge_portal_1798190502298.jpg',
    thumbnailAlt: 'Placeholder visual for Unified Knowledge Search Portal showing clean white panels over navy surface',
    tags: ['Next.js', 'TypeScript', 'Tailwind'],
    problem:
      'Product and engineering teams struggled to locate up-to-date technical specifications spread across four separate SaaS documentation tools.',
    solution:
      'Created a fast, SEO-friendly Next.js portal with role-based permissions, incremental static regeneration, and unified ranking across synced markdown and PDF sources.',
    architectureStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Redis'],
    keyResults: [
      { metric: '0.8s', label: 'Search Response' },
      { metric: '12K+', label: 'Monthly Active Users' },
      { metric: '54%', label: 'Fewer Repeat Tickets' },
    ],
    liveUrl: 'https://example.com/case-study-knowledge-portal',
    repoUrl: 'https://github.com/navarajbot/knowledge-search-portal',
  },
  {
    id: 'realtime-event-pipeline',
    title: 'Real-Time Operations & Event Pipeline',
    category: 'Automation',
    year: '2025',
    client: 'Meridian Logistics',
    shortSummary:
      'Fault-tolerant event streaming backbone replacing slow nightly batch jobs with live shipment tracking and instant alerting.',
    thumbnail: '/src/assets/images/case_study_event_stream_1798189925670.jpg',
    thumbnailAlt: 'Placeholder visual for Real-Time Operations Event Pipeline showing precision aluminum rails',
    tags: ['Kafka', 'Node.js', 'AWS'],
    problem:
      'Legacy batch scripts lagged 90 minutes behind warehouse activity, creating delayed exception notices and frequent inventory mismatches.',
    solution:
      'Architected a partitioned Kafka ingestion layer with idempotent consumers, dead-letter recovery queues, and a live web dashboard for operations teams.',
    architectureStack: ['Apache Kafka', 'Go', 'Node.js', 'Next.js', 'PostgreSQL', 'AWS'],
    keyResults: [
      { metric: '140M+', label: 'Events / Day' },
      { metric: '38%', label: 'Cloud Cost Reduction' },
      { metric: '42ms', label: 'p99 Processing Delay' },
    ],
    liveUrl: 'https://example.com/case-study-event-pipeline',
    repoUrl: 'https://github.com/navarajbot/realtime-event-pipeline',
  },
  {
    id: 'workflow-integration-hub',
    title: 'Automated Workflow & API Integration Hub',
    category: 'Automation',
    year: '2025',
    client: 'Cedarline Financial Ops',
    shortSummary:
      'Modular integration service automating CRM syncing, invoice validation, and scheduled reporting across seven business tools.',
    thumbnail: '/src/assets/images/project_workflow_orchestrator_1798190503598.jpg',
    thumbnailAlt: 'Placeholder visual for Automated Workflow Integration Hub showing ceramic connectors on navy grid',
    tags: ['Python', 'APIs', 'Docker'],
    problem:
      'Finance and operations staff copied records manually between spreadsheets, billing software, and CRM databases, introducing weekly reconciliation errors.',
    solution:
      'Delivered an automated webhook and queue orchestrator with schema validation, retry logic, and a clean admin view showing sync history and instant replay buttons.',
    architectureStack: ['Python', 'FastAPI', 'Celery', 'Redis', 'Docker', 'PostgreSQL'],
    keyResults: [
      { metric: '32 hrs', label: 'Saved Every Week' },
      { metric: '99.4%', label: 'Sync Accuracy' },
      { metric: '7 Tools', label: 'Unified via One Hub' },
    ],
    liveUrl: 'https://example.com/case-study-workflow-hub',
    repoUrl: 'https://github.com/navarajbot/workflow-integration-hub',
  },
  {
    id: 'low-latency-inference-stack',
    title: 'Smart Product Ranking & Serving Stack',
    category: 'AI Software',
    year: '2025',
    client: 'Kestrel Commerce Labs',
    shortSummary:
      'Low-latency machine learning serving architecture powering personalized catalog ranking without slowing storefront page loads.',
    thumbnail: '/src/assets/images/case_study_inference_platform_1798189924450.jpg',
    thumbnailAlt: 'Placeholder visual for Smart Product Ranking Stack showing white and silver cooling hardware',
    tags: ['PyTorch', 'Redis', 'React'],
    problem:
      'Recommendation models timed out during seasonal traffic surges, hurting checkout conversion and doubling monthly GPU expenses.',
    solution:
      'Optimized model quantization with dynamic request batching, introduced two-tier Redis caching with instant lexical fallback, and tuned frontend asset budgets.',
    architectureStack: ['PyTorch', 'FastAPI', 'Redis', 'React', 'Kubernetes', 'AWS'],
    keyResults: [
      { metric: '4.2×', label: 'Peak Throughput' },
      { metric: '46%', label: 'GPU Cost Savings' },
      { metric: '+11.4%', label: 'Search Conversion' },
    ],
    liveUrl: 'https://example.com/case-study-ranking-stack',
    repoUrl: 'https://github.com/navarajbot/smart-ranking-stack',
  },
  {
    id: 'saas-analytics-web-platform',
    title: 'Executive SaaS Analytics Web App',
    category: 'Web Development',
    year: '2024',
    client: 'Vantage Metrics',
    shortSummary:
      'Responsive, accessible web application presenting real-time revenue trends, cohort retention, and one-click CSV reporting.',
    thumbnail: '/src/assets/images/project_analytics_web_app_1798190505087.jpg',
    thumbnailAlt: 'Placeholder visual for Executive SaaS Analytics Web App showing glass prisms on navy plinth',
    tags: ['React', 'TypeScript', 'PostgreSQL'],
    problem:
      'Leadership waited on weekly slide decks because existing BI tools loaded slowly on laptops and broke layouts on mobile devices.',
    solution:
      'Engineered a crisp, mobile-responsive React analytics application backed by materialized SQL views and pre-aggregated API endpoints for instant drill-downs.',
    architectureStack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'PostgreSQL'],
    keyResults: [
      { metric: '0.00', label: 'Layout Shift (CLS)' },
      { metric: '3.1×', label: 'Faster Report Load' },
      { metric: '96/100', label: 'Lighthouse Score' },
    ],
    liveUrl: 'https://example.com/case-study-saas-analytics',
    repoUrl: 'https://github.com/navarajbot/saas-analytics-webapp',
  },
];

/* ----------------------------------------------------------------------------
 * 5. SERVICES SECTION (3 x 4-col cards)
 * -------------------------------------------------------------------------- */
export const SERVICES: ServiceItem[] = [
  {
    id: 'ai-software-engineering',
    title: 'AI Software Engineering',
    icon: 'cpu',
    description:
      'Practical machine learning features, semantic document search, and intelligent recommendation APIs engineered with accuracy checks and predictable latency.',
    deliverables: [
      'Custom RAG & hybrid search pipelines',
      'Model serving APIs & evaluation suites',
      'Cost-efficient caching & fallbacks',
    ],
  },
  {
    id: 'fullstack-web-development',
    title: 'Full-Stack Web Development',
    icon: 'code',
    description:
      'Responsive, SEO-ready websites and scalable web applications crafted with React, Next.js, TypeScript, and resilient relational backends.',
    deliverables: [
      'Marketing sites & SaaS web platforms',
      'REST / GraphQL APIs & database schemas',
      'WCAG accessibility & Core Web Vitals tuning',
    ],
  },
  {
    id: 'workflow-automation',
    title: 'Workflow Automation & System Integration',
    icon: 'workflow',
    description:
      'Reliable bridges connecting CRMs, payment processors, internal databases, and third-party APIs so repetitive operational tasks run seamlessly.',
    deliverables: [
      'Webhook pipelines & scheduled sync jobs',
      'Fault-tolerant retries & dead-letter alerts',
      'Legacy API modernization & migrations',
    ],
  },
];

/* ----------------------------------------------------------------------------
 * 6. CERTIFICATIONS & CREDENTIALS (Replace with your verified certificates)
 * -------------------------------------------------------------------------- */
export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'google-ai-essentials',
    title: 'Google AI Essentials Certificate',
    issuer: 'Google Career Certificates',
    issuedDate: '2026',
    credentialId: 'CERT-2026-001 (Placeholder)',
    summary:
      'Practical specialization covering generative AI workflows, prompt engineering, productivity acceleration, and responsible technology use.',
    verifyUrl: 'https://www.credly.com/',
  },
  {
    id: 'meta-front-end-developer',
    title: 'Modern Web & Mobile App Foundations',
    issuer: 'Meta · Coursera',
    issuedDate: '2025',
    credentialId: 'META-WEB-2025 (Placeholder)',
    summary:
      'Responsive UI architecture, accessibility principles, modern component workflows, and user-centered web and mobile interface design.',
    verifyUrl: 'https://www.coursera.org/',
  },
  {
    id: 'aws-cloud-practitioner',
    title: 'Cloud Practitioner & Deployment Fundamentals',
    issuer: 'Amazon Web Services (AWS)',
    issuedDate: '2025',
    credentialId: 'AWS-CP-0000 (Placeholder)',
    summary:
      'Core cloud infrastructure, hosting security, scalable deployment patterns, and cost-efficient web service reliability.',
    verifyUrl: 'https://www.credly.com/',
  },
  {
    id: 'seo-web-performance',
    title: 'Technical SEO & Core Web Vitals Mastery',
    issuer: 'Google Digital Academy',
    issuedDate: '2024',
    credentialId: 'GDA-SEO-2024 (Placeholder)',
    summary:
      'Structured data, search visibility best practices, page-speed optimization, and inclusive WCAG accessibility standards.',
    verifyUrl: 'https://skillshop.withgoogle.com/',
  },
];

/**
 * Empty template for adding a new digital certificate later.
 * Fill in these fields and copy/append the entry into `CERTIFICATIONS` above
 * (or add it through the Admin Panel once ready).
 */
export const EMPTY_DIGITAL_CERTIFICATE_TEMPLATE: Omit<CertificationItem, 'id'> = {
  title: '',
  issuer: '',
  issuedDate: '',
  credentialId: '',
  summary: '',
  verifyUrl: '',
};

/**
 * Helper to generate additional blank certificate placeholder slots.
 */
export function createDigitalCertificateSlot(slotNumber: number): CertificationItem {
  return {
    id: `certificate-slot-${slotNumber}`,
    ...EMPTY_DIGITAL_CERTIFICATE_TEMPLATE,
  };
}

/**
 * Ready-to-fill placeholder digital certificates (empty fields).
 * Populate any slot and move/spread it into `CERTIFICATIONS` to publish it.
 */
export const DIGITAL_CERTIFICATE_PLACEHOLDERS: CertificationItem[] = [
  createDigitalCertificateSlot(1),
  createDigitalCertificateSlot(2),
  createDigitalCertificateSlot(3),
];

/* ----------------------------------------------------------------------------
 * 7. AI ASSISTANT QUICK-PROMPT KNOWLEDGE BASE (Bottom-Right Chat Widget)
 * -------------------------------------------------------------------------- */
export const ASSISTANT_TOPICS: AssistantTopic[] = [
  {
    id: 'services',
    chipLabel: 'View Services',
    keywords: ['service', 'offer', 'build', 'help', 'ai', 'web', 'automation', 'integration'],
    reply:
      'Navaraj offers three core services: AI Software Engineering (search, ranking & applied ML APIs), Full-Stack Web Development (React, Next.js, TypeScript & scalable backends), and Workflow Automation & System Integration.',
    jumpTarget: 'services',
    jumpLabel: 'Jump to Services',
  },
  {
    id: 'projects',
    chipLabel: 'Recent Projects',
    keywords: ['project', 'case', 'study', 'portfolio', 'work', 'example', 'doc', 'kafka'],
    reply:
      'Recent featured work includes an Enterprise Document Intelligence Platform (2.4M+ docs indexed), a Real-Time Operations Event Pipeline (140M+ events/day), and a Smart Product Ranking Stack (4.2× throughput). Click any card to inspect its full case study.',
    jumpTarget: 'projects',
    jumpLabel: 'Explore Case Studies',
  },
  {
    id: 'availability',
    chipLabel: 'Availability',
    keywords: ['available', 'availability', 'hire', 'schedule', 'timeline', 'book', 'role', 'freelance'],
    reply:
      'Navaraj is currently open for select consulting engagements, architecture reviews, and full-stack or AI software engineering roles. Most inquiries receive a reply within one business day.',
    jumpTarget: 'contact',
    jumpLabel: 'Start an Inquiry',
  },
  {
    id: 'contact',
    chipLabel: 'How to Contact',
    keywords: ['contact', 'email', 'reach', 'message', 'linkedin', 'github', 'talk'],
    reply:
      'You can email Navaraj directly at navarajbot@gmail.com or submit your project details using the contact form below—include your project type and target timeline for the fastest response.',
    jumpTarget: 'contact',
    jumpLabel: 'Go to Contact Form',
  },
];
