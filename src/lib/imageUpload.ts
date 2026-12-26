const PORTRAIT_STORAGE_KEY = 'nb_custom_portrait_data_url';
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_OUTPUT_DIMENSION = 640;

/**
 * Validates and compresses a selected image file into a lightweight data URL
 * suitable for immediate avatar rendering and localStorage persistence.
 */
export async function processPortraitImageFile(file: File): Promise<string> {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (PNG, JPG, WebP, or GIF).');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Please choose an image smaller than 8 MB.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  // Resize/compress onto an offscreen canvas so localStorage stays well under quota
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode the selected image.'));
      el.src = rawDataUrl;
    });

    const scale = Math.min(1, MAX_OUTPUT_DIMENSION / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || MAX_OUTPUT_DIMENSION) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || MAX_OUTPUT_DIMENSION) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;

    ctx.drawImage(img, 0, 0, width, height);
    const webp = canvas.toDataURL('image/webp', 0.86);
    if (webp.startsWith('data:image/webp')) return webp;
    return canvas.toDataURL('image/jpeg', 0.86);
  } catch {
    // Fallback to original data URL if canvas compression isn't supported
    return rawDataUrl;
  }
}

export function loadLocalPortraitOverride(): string | null {
  try {
    const value = window.localStorage.getItem(PORTRAIT_STORAGE_KEY);
    if (value && value.startsWith('data:image/')) return value;
    return null;
  } catch {
    return null;
  }
}

export function saveLocalPortraitOverride(dataUrl: string): boolean {
  try {
    window.localStorage.setItem(PORTRAIT_STORAGE_KEY, dataUrl);
    return true;
  } catch {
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
