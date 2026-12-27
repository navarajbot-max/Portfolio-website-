/**
 * Shared validation constants synchronized with firebase-blueprint.json
 * and firestore.rules.
 */

export const BOOTSTRAPPED_ADMIN_EMAIL = 'navarajbot@gmail.com';

export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LIMITS = {
  id: 128,
  name: 100,
  initials: 6,
  role: 140,
  education: 200,
  heroHeadline: 200,
  heroSubtitle: 600,
  url: 500,
  alt: 240,
  email: 200,
  location: 160,
  availability: 200,
  responseTime: 120,
  eyebrow: 80,
  heading: 200,
  paragraphsMax: 6,
  paragraphLen: 1200,
  highlightsMax: 8,
  highlightLen: 240,
  skillGroupsMax: 6,
  statsMax: 6,
  siteTitle: 120,
  seoDescription: 320,
  announcementText: 220,
  assistantText: 500,
  footerTagline: 260,
  projectTitle: 140,
  projectYear: 10,
  projectClient: 120,
  projectSummary: 400,
  projectBody: 1600,
  tagsMax: 8,
  tagLen: 40,
  stackMax: 12,
  stackLen: 48,
  keyResultsMax: 6,
  serviceTitle: 120,
  serviceDesc: 600,
  deliverablesMax: 8,
  deliverableLen: 160,
  certTitle: 160,
  certIssuer: 120,
  certDate: 40,
  certId: 120,
  certSummary: 500,
  inquiryName: 120,
  inquiryProjectType: 100,
  inquiryMessageMin: 15,
  inquiryMessageMax: 3000,
  inquiryNotesMax: 1500,
  languageMax: 40,
  questionMax: 400,
  topicMax: 80,
} as const;

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed === '') return true;
  if (trimmed.length > LIMITS.url) return false;
  if (/^\/[a-zA-Z0-9_./-]+$/.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeSafeUrl(url: string): string {
  const trimmed = url.trim();
  return isSafeUrl(trimmed) ? trimmed.slice(0, LIMITS.url) : '';
}

export function isLocalImageSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) return true;
  return /^\/[a-zA-Z0-9_./-]+$/.test(trimmed) && trimmed.length <= LIMITS.url;
}

export function sanitizeLocalImageSrc(src: string): string {
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (/^\/[a-zA-Z0-9_./-]+$/.test(trimmed) && trimmed.length <= LIMITS.url) {
    return trimmed;
  }
  return '';
}

export function createSafeDocId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'item';
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${cleanPrefix}-${rand}`.slice(0, LIMITS.id);
}

export function slugifyDocId(input: string, fallbackPrefix = 'item'): string {
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (slug && ID_REGEX.test(slug)) return slug;
  return createSafeDocId(fallbackPrefix);
}
