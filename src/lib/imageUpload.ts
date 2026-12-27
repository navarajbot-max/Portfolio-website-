const PORTRAIT_STORAGE_KEY = 'nb_custom_portrait_data_url';
const PROJECT_THUMBNAILS_STORAGE_KEY = 'nb_custom_project_thumbnails_v1';
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_PORTRAIT_DIMENSION = 640;
const MAX_THUMBNAIL_DIMENSION = 960;

export function isLocalDataImage(value: string): boolean {
  return value.startsWith('data:image/');
}

/**
 * Validates and compresses a selected local image file into a lightweight data URL
 * suitable for immediate rendering and localStorage persistence.
 */
export async function processImageFile(
  file: File,
  maxDimension: number = MAX_PORTRAIT_DIMENSION,
): Promise<string> {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Please select a valid local image file (PNG, JPG, WebP, or GIF).');
  }
  const safeSize = Number.isFinite(file.size) && file.size >= 0 ? file.size : Infinity;
  if (safeSize > MAX_UPLOAD_BYTES) {
    throw new Error('Please choose an image smaller than 8 MB.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });

  // Resize/compress onto an offscreen canvas so localStorage stays well under quota
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode the selected image file.'));
      el.src = rawDataUrl;
    });

    const natW = Number.isFinite(img.naturalWidth) && img.naturalWidth > 0 ? img.naturalWidth : maxDimension;
    const natH = Number.isFinite(img.naturalHeight) && img.naturalHeight > 0 ? img.naturalHeight : maxDimension;
    const safeMax = Number.isFinite(maxDimension) && maxDimension > 0 ? maxDimension : MAX_PORTRAIT_DIMENSION;
    const denom = Math.max(natW, natH, 1);
    const rawScale = safeMax / denom;
    const scale = Number.isFinite(rawScale) ? Math.min(1, Math.max(0.05, rawScale)) : 1;
    const width = Math.max(1, Math.round(Number.isFinite(natW * scale) ? natW * scale : safeMax));
    const height = Math.max(1, Math.round(Number.isFinite(natH * scale) ? natH * scale : safeMax));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;

    ctx.drawImage(img, 0, 0, width, height);
    const webp = canvas.toDataURL('image/webp', 0.84);
    if (webp.startsWith('data:image/webp')) return webp;
    return canvas.toDataURL('image/jpeg', 0.84);
  } catch {
    // Fallback to original data URL if canvas compression isn't supported
    return rawDataUrl;
  }
}

export async function processPortraitImageFile(file: File): Promise<string> {
  return processImageFile(file, MAX_PORTRAIT_DIMENSION);
}

export async function processProjectImageFile(file: File): Promise<string> {
  return processImageFile(file, MAX_THUMBNAIL_DIMENSION);
}

export function loadLocalPortraitOverride(): string | null {
  try {
    const value = window.localStorage.getItem(PORTRAIT_STORAGE_KEY);
    if (value && isLocalDataImage(value)) return value;
    return null;
  } catch {
    return null;
  }
}

function isQuotaExceededError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { name?: string; code?: number };
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014
  );
}

export function saveLocalPortraitOverride(dataUrl: string): boolean {
  if (!isLocalDataImage(dataUrl)) return false;
  try {
    window.localStorage.setItem(PORTRAIT_STORAGE_KEY, dataUrl);
    return true;
  } catch (error) {
    if (isQuotaExceededError(error)) {
      console.warn('localStorage quota exceeded while saving portrait image.');
    }
    return false;
  }
}

export function clearLocalPortraitOverride(): void {
  try {
    window.localStorage.removeItem(PORTRAIT_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function loadLocalProjectThumbnails(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(PROJECT_THUMBNAILS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: Record<string, string> = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (typeof val === 'string' && isLocalDataImage(val)) {
        result[key] = val;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function saveLocalProjectThumbnail(projectId: string, dataUrl: string): boolean {
  if (!projectId || !isLocalDataImage(dataUrl)) return false;
  try {
    const current = loadLocalProjectThumbnails();
    const next = { ...current, [projectId]: dataUrl };
    window.localStorage.setItem(PROJECT_THUMBNAILS_STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch (error) {
    if (isQuotaExceededError(error)) {
      console.warn('localStorage quota exceeded while saving project thumbnail.');
    }
    return false;
  }
}

export function clearLocalProjectThumbnail(projectId: string): void {
  try {
    const current = loadLocalProjectThumbnails();
    if (!(projectId in current)) return;
    const { [projectId]: _removed, ...rest } = current;
    window.localStorage.setItem(PROJECT_THUMBNAILS_STORAGE_KEY, JSON.stringify(rest));
  } catch {
    // ignore storage errors
  }
}
