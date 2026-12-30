import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ABOUT_CONTENT,
  CERTIFICATIONS,
  IMPACT_STATS,
  PROFILE,
  PROJECTS,
  SERVICES,
  SKILL_GROUPS,
  type CertificationItem,
  type ProjectCaseStudy,
  type ServiceItem,
  type SkillGroup,
  type StatItem,
} from '../data/siteContent';
import {
  auth,
  db,
  ensureFirestoreNetwork,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  createSafeDocId,
  LIMITS,
  sanitizeLocalImageSrc,
  sanitizeSafeUrl,
  sanitizeText,
  slugifyDocId,
} from './validation';

export interface SiteProfileData {
  name: string;
  initials: string;
  role: string;
  education: string;
  heroHeadline: string;
  heroSubtitle: string;
  headshotSrc: string;
  headshotAlt: string;
  email: string;
  location: string;
  availability: string;
  responseTime: string;
  githubUrl: string;
  linkedinUrl: string;
  xUrl: string;
  dribbbleUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  facebookUrl: string;
}

export interface SiteAboutData {
  eyebrow: string;
  heading: string;
  paragraphs: string[];
  highlights: string[];
  skillGroups: SkillGroup[];
}

export interface SiteSettingsData {
  siteTitle: string;
  seoDescription: string;
  showAnnouncement: boolean;
  announcementText: string;
  showAssistant: boolean;
  assistantGreeting: string;
  assistantFallback: string;
  footerTagline: string;
}

export interface ManagedProject extends ProjectCaseStudy {
  sortOrder: number;
  published: boolean;
}

export interface ManagedService extends ServiceItem {
  sortOrder: number;
}

export interface ManagedCertification extends CertificationItem {
  sortOrder: number;
}

export type InquiryStatus = 'new' | 'in_review' | 'replied' | 'archived';

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  projectType: string;
  message: string;
  language: string;
  status: InquiryStatus;
  adminNotes: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AssistantInteractionRecord {
  id: string;
  question: string;
  matchedTopic: string;
  language: string;
  createdAt?: Timestamp | null;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  label: string;
  addedBy: string;
  createdAt?: Timestamp | null;
}

export interface CuratedMediaItem {
  id: string;
  label: string;
  category: 'Portrait' | 'Case Study';
  src: string;
  alt: string;
}

export const CURATED_MEDIA_LIBRARY: CuratedMediaItem[] = [
  {
    id: 'doc-intel',
    label: 'Document Intelligence Visual',
    category: 'Case Study',
    src: '/src/assets/images/case_study_doc_intel_1798189924261.jpg',
    alt: 'Layered archival documents visual for Enterprise Document Intelligence Platform',
  },
  {
    id: 'knowledge-portal',
    label: 'Knowledge Portal Visual',
    category: 'Case Study',
    src: '/src/assets/images/project_knowledge_portal_1798190502298.jpg',
    alt: 'Minimal white panels visual for Unified Knowledge Search Portal',
  },
  {
    id: 'event-stream',
    label: 'Event Pipeline Visual',
    category: 'Case Study',
    src: '/src/assets/images/case_study_event_stream_1798189925670.jpg',
    alt: 'Precision rails visual for Real-Time Operations & Event Pipeline',
  },
  {
    id: 'workflow-hub',
    label: 'Workflow Hub Visual',
    category: 'Case Study',
    src: '/src/assets/images/project_workflow_orchestrator_1798190503598.jpg',
    alt: 'Ceramic connectors visual for Automated Workflow & API Integration Hub',
  },
  {
    id: 'inference-stack',
    label: 'Ranking Stack Visual',
    category: 'Case Study',
    src: '/src/assets/images/case_study_inference_platform_1798189924450.jpg',
    alt: 'Cooling hardware visual for Smart Product Ranking & Serving Stack',
  },
  {
    id: 'analytics-app',
    label: 'SaaS Analytics Visual',
    category: 'Case Study',
    src: '/src/assets/images/project_analytics_web_app_1798190505087.jpg',
    alt: 'Glass prisms visual for Executive SaaS Analytics Web App',
  },
];

export const DEFAULT_PROFILE_DATA: SiteProfileData = {
  name: PROFILE.name,
  initials: PROFILE.initials,
  role: PROFILE.role,
  education: PROFILE.education,
  heroHeadline: PROFILE.heroHeadline,
  heroSubtitle: PROFILE.heroSubtitle,
  headshotSrc: PROFILE.headshotSrc,
  headshotAlt: PROFILE.headshotAlt,
  email: PROFILE.email,
  location: PROFILE.location,
  availability: PROFILE.availability,
  responseTime: PROFILE.responseTime,
  githubUrl: PROFILE.socials.github,
  linkedinUrl: PROFILE.socials.linkedin,
  xUrl: PROFILE.socials.x,
  dribbbleUrl: PROFILE.socials.dribbble,
  youtubeUrl: PROFILE.socials.youtube,
  instagramUrl: PROFILE.socials.instagram,
  facebookUrl: PROFILE.socials.facebook,
};

export const DEFAULT_ABOUT_DATA: SiteAboutData = {
  eyebrow: ABOUT_CONTENT.eyebrow,
  heading: ABOUT_CONTENT.heading,
  paragraphs: [...ABOUT_CONTENT.paragraphs],
  highlights: [...ABOUT_CONTENT.highlights],
  skillGroups: SKILL_GROUPS.map((g) => ({ category: g.category, items: [...g.items] })),
};

export const DEFAULT_STATS_DATA: StatItem[] = IMPACT_STATS.map((s) => ({ ...s }));

export const DEFAULT_SETTINGS_DATA: SiteSettingsData = {
  siteTitle: 'Navaraj Bot — AI Software Engineer & Web Developer',
  seoDescription:
    'Portfolio of Navaraj Bot, an AI Software Engineer & Web Developer building modern, scalable web applications and mobile apps.',
  showAnnouncement: false,
  announcementText: 'Currently open for select web and mobile app projects.',
  showAssistant: true,
  assistantGreeting:
    "Hi! I'm Navaraj's AI Assistant. Ask about services, projects, availability, or how to get in touch.",
  assistantFallback:
    'Thanks for your question! For project-specific details, please use the contact form below.',
  footerTagline:
    'AI Software Engineer & Web Developer crafting modern, reliable web and mobile experiences.',
};

export const DEFAULT_MANAGED_PROJECTS: ManagedProject[] = PROJECTS.map((p, idx) => ({
  ...p,
  tags: [...p.tags],
  architectureStack: [...p.architectureStack],
  keyResults: p.keyResults.map((kr) => ({ ...kr })),
  sortOrder: idx,
  published: true,
}));

export const DEFAULT_MANAGED_SERVICES: ManagedService[] = SERVICES.map((s, idx) => ({
  ...s,
  deliverables: [...s.deliverables],
  sortOrder: idx,
}));

export const DEFAULT_MANAGED_CERTIFICATIONS: ManagedCertification[] = CERTIFICATIONS.map(
  (c, idx) => ({
    ...c,
    sortOrder: idx,
  }),
);

function currentUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must be signed in as an administrator to save changes.');
  }
  return uid;
}

function safeSortOrder(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) ? Math.max(0, Math.min(1000, Math.round(num))) : 0;
}

/* ----------------------------------------------------------------------------
 * Public Read Loaders (quota-efficient one-time reads, bounded with limit)
 * -------------------------------------------------------------------------- */
export async function fetchPublicPortfolioData(includeUnpublished = false) {
  const [profileSnap, aboutSnap, statsSnap, settingsSnap, projectsSnap, servicesSnap, certsSnap] =
    await Promise.allSettled([
      getDoc(doc(db, 'siteContent', 'profile')),
      getDoc(doc(db, 'siteContent', 'about')),
      getDoc(doc(db, 'siteContent', 'stats')),
      getDoc(doc(db, 'siteContent', 'settings')),
      getDocs(
        includeUnpublished
          ? query(collection(db, 'projects'), limit(50))
          : query(collection(db, 'projects'), where('published', '==', true), limit(50)),
      ),
      getDocs(query(collection(db, 'services'), limit(20))),
      getDocs(query(collection(db, 'certifications'), limit(30))),
    ]);

  let profile: SiteProfileData | null = null;
  if (profileSnap.status === 'fulfilled' && profileSnap.value.exists()) {
    const d = profileSnap.value.data();
    profile = {
      name: String(d.name ?? DEFAULT_PROFILE_DATA.name),
      initials: String(d.initials ?? DEFAULT_PROFILE_DATA.initials),
      role: String(d.role ?? DEFAULT_PROFILE_DATA.role),
      education: String(d.education ?? DEFAULT_PROFILE_DATA.education),
      heroHeadline: String(d.heroHeadline ?? DEFAULT_PROFILE_DATA.heroHeadline),
      heroSubtitle: String(d.heroSubtitle ?? DEFAULT_PROFILE_DATA.heroSubtitle),
      headshotSrc: sanitizeLocalImageSrc(String(d.headshotSrc ?? DEFAULT_PROFILE_DATA.headshotSrc)),
      headshotAlt: String(d.headshotAlt ?? DEFAULT_PROFILE_DATA.headshotAlt),
      email: String(d.email ?? DEFAULT_PROFILE_DATA.email),
      location: String(d.location ?? DEFAULT_PROFILE_DATA.location),
      availability: String(d.availability ?? DEFAULT_PROFILE_DATA.availability),
      responseTime: String(d.responseTime ?? DEFAULT_PROFILE_DATA.responseTime),
      githubUrl: sanitizeSafeUrl(String(d.githubUrl ?? DEFAULT_PROFILE_DATA.githubUrl)),
      linkedinUrl: sanitizeSafeUrl(String(d.linkedinUrl ?? DEFAULT_PROFILE_DATA.linkedinUrl)),
      xUrl: sanitizeSafeUrl(String(d.xUrl ?? DEFAULT_PROFILE_DATA.xUrl)),
      dribbbleUrl: sanitizeSafeUrl(String(d.dribbbleUrl ?? DEFAULT_PROFILE_DATA.dribbbleUrl)),
      youtubeUrl: sanitizeSafeUrl(String(d.youtubeUrl ?? DEFAULT_PROFILE_DATA.youtubeUrl)),
      instagramUrl: sanitizeSafeUrl(String(d.instagramUrl ?? DEFAULT_PROFILE_DATA.instagramUrl)),
      facebookUrl: sanitizeSafeUrl(String(d.facebookUrl ?? DEFAULT_PROFILE_DATA.facebookUrl)),
    };
  }

  let about: SiteAboutData | null = null;
  if (aboutSnap.status === 'fulfilled' && aboutSnap.value.exists()) {
    const d = aboutSnap.value.data();
    about = {
      eyebrow: String(d.eyebrow ?? DEFAULT_ABOUT_DATA.eyebrow),
      heading: String(d.heading ?? DEFAULT_ABOUT_DATA.heading),
      paragraphs: Array.isArray(d.paragraphs) ? d.paragraphs.map(String) : DEFAULT_ABOUT_DATA.paragraphs,
      highlights: Array.isArray(d.highlights) ? d.highlights.map(String) : DEFAULT_ABOUT_DATA.highlights,
      skillGroups: Array.isArray(d.skillGroups)
        ? d.skillGroups.map((g: SkillGroup) => ({
            category: String(g?.category ?? ''),
            items: Array.isArray(g?.items) ? g.items.map(String) : [],
          }))
        : DEFAULT_ABOUT_DATA.skillGroups,
    };
  }

  let stats: StatItem[] | null = null;
  if (statsSnap.status === 'fulfilled' && statsSnap.value.exists()) {
    const d = statsSnap.value.data();
    if (Array.isArray(d.items) && d.items.length > 0) {
      stats = d.items.map((item: StatItem) => ({
        value: String(item?.value ?? ''),
        label: String(item?.label ?? ''),
        detail: String(item?.detail ?? ''),
      }));
    }
  }

  let settings: SiteSettingsData | null = null;
  if (settingsSnap.status === 'fulfilled' && settingsSnap.value.exists()) {
    const d = settingsSnap.value.data();
    settings = {
      siteTitle: String(d.siteTitle ?? DEFAULT_SETTINGS_DATA.siteTitle),
      seoDescription: String(d.seoDescription ?? DEFAULT_SETTINGS_DATA.seoDescription),
      showAnnouncement: Boolean(d.showAnnouncement),
      announcementText: String(d.announcementText ?? DEFAULT_SETTINGS_DATA.announcementText),
      showAssistant: d.showAssistant !== false,
      assistantGreeting: String(d.assistantGreeting ?? DEFAULT_SETTINGS_DATA.assistantGreeting),
      assistantFallback: String(d.assistantFallback ?? DEFAULT_SETTINGS_DATA.assistantFallback),
      footerTagline: String(d.footerTagline ?? DEFAULT_SETTINGS_DATA.footerTagline),
    };
  }

  let projects: ManagedProject[] | null = null;
  if (projectsSnap.status === 'fulfilled' && !projectsSnap.value.empty) {
    projects = projectsSnap.value.docs
      .map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          title: String(d.title ?? ''),
          category: (d.category as ProjectCaseStudy['category']) || 'Web Development',
          year: String(d.year ?? '2026'),
          client: String(d.client ?? ''),
          shortSummary: String(d.shortSummary ?? ''),
          thumbnail: sanitizeLocalImageSrc(String(d.thumbnail ?? '')),
          thumbnailAlt: String(d.thumbnailAlt ?? ''),
          tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
          problem: String(d.problem ?? ''),
          solution: String(d.solution ?? ''),
          architectureStack: Array.isArray(d.architectureStack)
            ? d.architectureStack.map(String)
            : [],
          keyResults: Array.isArray(d.keyResults)
            ? d.keyResults.map((kr: { metric: string; label: string }) => ({
                metric: String(kr?.metric ?? ''),
                label: String(kr?.label ?? ''),
              }))
            : [],
          liveUrl: sanitizeSafeUrl(String(d.liveUrl ?? '')),
          repoUrl: sanitizeSafeUrl(String(d.repoUrl ?? '')),
          sortOrder: safeSortOrder(d.sortOrder),
          published: d.published !== false,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  let services: ManagedService[] | null = null;
  if (servicesSnap.status === 'fulfilled' && !servicesSnap.value.empty) {
    services = servicesSnap.value.docs
      .map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          title: String(d.title ?? ''),
          icon: (d.icon as ServiceItem['icon']) || 'code',
          description: String(d.description ?? ''),
          deliverables: Array.isArray(d.deliverables) ? d.deliverables.map(String) : [],
          sortOrder: safeSortOrder(d.sortOrder),
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  let certifications: ManagedCertification[] | null = null;
  if (certsSnap.status === 'fulfilled' && !certsSnap.value.empty) {
    certifications = certsSnap.value.docs
      .map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          title: String(d.title ?? ''),
          issuer: String(d.issuer ?? ''),
          issuedDate: String(d.issuedDate ?? ''),
          credentialId: String(d.credentialId ?? ''),
          summary: String(d.summary ?? ''),
          verifyUrl: sanitizeSafeUrl(String(d.verifyUrl ?? '')),
          sortOrder: safeSortOrder(d.sortOrder),
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  return { profile, about, stats, settings, projects, services, certifications };
}

/* ----------------------------------------------------------------------------
 * Admin Write Operations (Strictly sanitized & validated to match rules)
 * -------------------------------------------------------------------------- */
export async function saveProfile(data: SiteProfileData): Promise<void> {
  const path = 'siteContent/profile';
  try {
    await ensureFirestoreNetwork();
    await setDoc(doc(db, 'siteContent', 'profile'), {
      name: sanitizeText(data.name, LIMITS.name),
      initials: sanitizeText(data.initials, LIMITS.initials),
      role: sanitizeText(data.role, LIMITS.role),
      education: sanitizeText(data.education, LIMITS.education),
      heroHeadline: sanitizeText(data.heroHeadline, LIMITS.heroHeadline),
      heroSubtitle: sanitizeText(data.heroSubtitle, LIMITS.heroSubtitle),
      headshotSrc: sanitizeLocalImageSrc(data.headshotSrc),
      headshotAlt: sanitizeText(data.headshotAlt, LIMITS.alt),
      email: sanitizeText(data.email, LIMITS.email),
      location: sanitizeText(data.location, LIMITS.location),
      availability: sanitizeText(data.availability, LIMITS.availability),
      responseTime: sanitizeText(data.responseTime, LIMITS.responseTime),
      githubUrl: sanitizeSafeUrl(data.githubUrl),
      linkedinUrl: sanitizeSafeUrl(data.linkedinUrl),
      xUrl: sanitizeSafeUrl(data.xUrl),
      dribbbleUrl: sanitizeSafeUrl(data.dribbbleUrl),
      youtubeUrl: sanitizeSafeUrl(data.youtubeUrl),
      instagramUrl: sanitizeSafeUrl(data.instagramUrl),
      facebookUrl: sanitizeSafeUrl(data.facebookUrl),
      updatedAt: serverTimestamp(),
      updatedBy: currentUid(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAbout(data: SiteAboutData): Promise<void> {
  const path = 'siteContent/about';
  try {
    await ensureFirestoreNetwork();
    await setDoc(doc(db, 'siteContent', 'about'), {
      eyebrow: sanitizeText(data.eyebrow, LIMITS.eyebrow),
      heading: sanitizeText(data.heading, LIMITS.heading),
      paragraphs: data.paragraphs
        .map((p) => sanitizeText(p, LIMITS.paragraphLen))
        .filter(Boolean)
        .slice(0, LIMITS.paragraphsMax),
      highlights: data.highlights
        .map((h) => sanitizeText(h, LIMITS.highlightLen))
        .filter(Boolean)
        .slice(0, LIMITS.highlightsMax),
      skillGroups: data.skillGroups
        .map((g) => ({
          category: sanitizeText(g.category, 60),
          items: g.items
            .map((i) => sanitizeText(i, 40))
            .filter(Boolean)
            .slice(0, 12),
        }))
        .filter((g) => g.category.length > 0)
        .slice(0, LIMITS.skillGroupsMax),
      updatedAt: serverTimestamp(),
      updatedBy: currentUid(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveStats(items: StatItem[]): Promise<void> {
  const path = 'siteContent/stats';
  try {
    await ensureFirestoreNetwork();
    await setDoc(doc(db, 'siteContent', 'stats'), {
      items: items.slice(0, LIMITS.statsMax).map((s) => ({
        value: sanitizeText(s.value, 24),
        label: sanitizeText(s.label, 60),
        detail: sanitizeText(s.detail, 120),
      })),
      updatedAt: serverTimestamp(),
      updatedBy: currentUid(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSettings(data: SiteSettingsData): Promise<void> {
  const path = 'siteContent/settings';
  try {
    await ensureFirestoreNetwork();
    await setDoc(doc(db, 'siteContent', 'settings'), {
      siteTitle: sanitizeText(data.siteTitle, LIMITS.siteTitle),
      seoDescription: sanitizeText(data.seoDescription, LIMITS.seoDescription),
      showAnnouncement: Boolean(data.showAnnouncement),
      announcementText: sanitizeText(data.announcementText, LIMITS.announcementText),
      showAssistant: Boolean(data.showAssistant),
      assistantGreeting: sanitizeText(data.assistantGreeting, LIMITS.assistantText),
      assistantFallback: sanitizeText(data.assistantFallback, LIMITS.assistantText),
      footerTagline: sanitizeText(data.footerTagline, LIMITS.footerTagline),
      updatedAt: serverTimestamp(),
      updatedBy: currentUid(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveProject(project: ManagedProject): Promise<string> {
  const id = project.id && /^[a-zA-Z0-9_-]{1,128}$/.test(project.id)
    ? project.id
    : slugifyDocId(project.title, 'project');
  const path = `projects/${id}`;
  try {
    await ensureFirestoreNetwork();
    await setDoc(doc(db, 'projects', id), {
      title: sanitizeText(project.title, LIMITS.projectTitle),
      category: project.category,
      year: sanitizeText(project.year, LIMITS.projectYear),
      client: sanitizeText(project.client, LIMITS.projectClient),
      shortSummary: sanitizeText(project.shortSummary, LIMITS.projectSummary),
      thumbnail: sanitizeLocalImageSrc(project.thumbnail),
      thumbnailAlt: sanitizeText(project.thumbnailAlt, LIMITS.alt),
      tags: project.tags
        .map((t) => sanitizeText(t, LIMITS.tagLen))
        .filter(Boolean)
        .slice(0, LIMITS.tagsMax),
      problem: sanitizeText(project.problem, LIMITS.projectBody),
      solution: sanitizeText(project.solution, LIMITS.projectBody),
      architectureStack: project.architectureStack
        .map((s) => sanitizeText(s, LIMITS.stackLen))
        .filter(Boolean)
        .slice(0, LIMITS.stackMax),
      keyResults: project.keyResults.slice(0, LIMITS.keyResultsMax).map((kr) => ({
        metric: sanitizeText(kr.metric, 32),
        label: sanitizeText(kr.label, 64),
      })),
      liveUrl: sanitizeSafeUrl(project.liveUrl),
      repoUrl: sanitizeSafeUrl(project.repoUrl),
      sortOrder: safeSortOrder(project.sortOrder),
      published: Boolean(project.published),
      updatedAt: serverTimestamp(),
      updatedBy: currentUid(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await ensureFirestoreNetwork();
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveService(service: ManagedService): Promise<string> {
  const id = service.id && /^[a-zA-Z0-9_-]{1,128}$/.test(service.id)
    ? service.id
    : slugifyDocId(service.title, 'service');
  const path = `services/${id}`;
  try {
    await ensureFirestoreNetwork();
    await setDoc(doc(db, 'services', id), {
      title: sanitizeText(service.title, LIMITS.serviceTitle),
      icon: service.icon,
      description: sanitizeText(service.description, LIMITS.serviceDesc),
      deliverables: service.deliverables
        .map((d) => sanitizeText(d, LIMITS.deliverableLen))
        .filter(Boolean)
        .slice(0, LIMITS.deliverablesMax),
      sortOrder: safeSortOrder(service.sortOrder),
      updatedAt: serverTimestamp(),
      updatedBy: currentUid(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteService(serviceId: string): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await ensureFirestoreNetwork();
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCertification(cert: ManagedCertification): Promise<string> {
  const id = cert.id && /^[a-zA-Z0-9_-]{1,128}$/.test(cert.id)
    ? cert.id
    : slugifyDocId(cert.title, 'cert');
  const path = `certifications/${id}`;
  try {
    await ensureFirestoreNetwork();
    await setDoc(doc(db, 'certifications', id), {
      title: sanitizeText(cert.title, LIMITS.certTitle),
      issuer: sanitizeText(cert.issuer, LIMITS.certIssuer),
      issuedDate: sanitizeText(cert.issuedDate, LIMITS.certDate),
      credentialId: sanitizeText(cert.credentialId, LIMITS.certId),
      summary: sanitizeText(cert.summary, LIMITS.certSummary),
      verifyUrl: sanitizeSafeUrl(cert.verifyUrl),
      sortOrder: safeSortOrder(cert.sortOrder),
      updatedAt: serverTimestamp(),
      updatedBy: currentUid(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCertification(certId: string): Promise<void> {
  const path = `certifications/${certId}`;
  try {
    await ensureFirestoreNetwork();
    await deleteDoc(doc(db, 'certifications', certId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Explicit admin-triggered seed action to import the default portfolio items
 * into Firestore so everything becomes editable from the dashboard right away.
 */
export async function importDefaultsToFirestore(): Promise<void> {
  await saveProfile(DEFAULT_PROFILE_DATA);
  await saveAbout(DEFAULT_ABOUT_DATA);
  await saveStats(DEFAULT_STATS_DATA);
  await saveSettings(DEFAULT_SETTINGS_DATA);

  await Promise.all([
    ...DEFAULT_MANAGED_PROJECTS.map((p) => saveProject(p)),
    ...DEFAULT_MANAGED_SERVICES.map((s) => saveService(s)),
    ...DEFAULT_MANAGED_CERTIFICATIONS.map((c) => saveCertification(c)),
  ]);
}

/* ----------------------------------------------------------------------------
 * Public Submissions & Anonymous Interaction Logs
 * -------------------------------------------------------------------------- */
export async function submitPublicInquiry(input: {
  name: string;
  email: string;
  projectType: string;
  message: string;
  language: string;
}): Promise<string> {
  const id = createSafeDocId('inq');
  const path = `inquiries/${id}`;
  try {
    await ensureFirestoreNetwork();
    await setDoc(doc(db, 'inquiries', id), {
      name: sanitizeText(input.name, LIMITS.inquiryName),
      email: sanitizeText(input.email, LIMITS.email),
      projectType: sanitizeText(input.projectType, LIMITS.inquiryProjectType),
      message: sanitizeText(input.message, LIMITS.inquiryMessageMax),
      language: sanitizeText(input.language || 'en', LIMITS.languageMax),
      status: 'new',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function logAssistantInteraction(input: {
  question: string;
  matchedTopic: string;
  language: string;
}): Promise<void> {
  const id = createSafeDocId('chat');
  try {
    await setDoc(doc(db, 'assistantInteractions', id), {
      question: sanitizeText(input.question, LIMITS.questionMax),
      matchedTopic: sanitizeText(input.matchedTopic || 'general', LIMITS.topicMax),
      language: sanitizeText(input.language || 'en', LIMITS.languageMax),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking anonymous analytics; never interrupt visitor chat UX
  }
}

/* ----------------------------------------------------------------------------
 * Admin Interaction Inbox & Team Management
 * -------------------------------------------------------------------------- */
export async function fetchInquiries(): Promise<InquiryRecord[]> {
  const path = 'inquiries';
  try {
    await ensureFirestoreNetwork();
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        name: String(d.name ?? ''),
        email: String(d.email ?? ''),
        projectType: String(d.projectType ?? ''),
        message: String(d.message ?? ''),
        language: String(d.language ?? 'en'),
        status: (d.status as InquiryStatus) || 'new',
        adminNotes: String(d.adminNotes ?? ''),
        createdAt: (d.createdAt as Timestamp) ?? null,
        updatedAt: (d.updatedAt as Timestamp) ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiry(
  inquiryId: string,
  updates: { status: InquiryStatus; adminNotes: string },
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await ensureFirestoreNetwork();
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status: updates.status,
      adminNotes: sanitizeText(updates.adminNotes, LIMITS.inquiryNotesMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiry(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await ensureFirestoreNetwork();
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAssistantInteractions(): Promise<AssistantInteractionRecord[]> {
  const path = 'assistantInteractions';
  try {
    await ensureFirestoreNetwork();
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        question: String(d.question ?? ''),
        matchedTopic: String(d.matchedTopic ?? 'general'),
        language: String(d.language ?? 'en'),
        createdAt: (d.createdAt as Timestamp) ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteAssistantInteraction(interactionId: string): Promise<void> {
  const path = `assistantInteractions/${interactionId}`;
  try {
    await ensureFirestoreNetwork();
    await deleteDoc(doc(db, 'assistantInteractions', interactionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkIsCoAdmin(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  const path = 'admins';
  try {
    await ensureFirestoreNetwork();
    const snap = await getDocs(query(collection(db, path), limit(25)));
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        uid: String(d.uid ?? docSnap.id),
        email: String(d.email ?? ''),
        label: String(d.label ?? 'Admin'),
        addedBy: String(d.addedBy ?? ''),
        createdAt: (d.createdAt as Timestamp) ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminUser(input: {
  uid: string;
  email: string;
  label: string;
}): Promise<void> {
  const cleanUid = input.uid.trim();
  const path = `admins/${cleanUid}`;
  try {
    await ensureFirestoreNetwork();
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: sanitizeText(input.email, LIMITS.email),
      label: sanitizeText(input.label || 'Co-Admin', 100),
      addedBy: currentUid(),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminUser(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await ensureFirestoreNetwork();
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
