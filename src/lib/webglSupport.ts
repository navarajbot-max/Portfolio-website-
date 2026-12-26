import type * as THREE from 'three';

export interface WebGLProbeResult {
  supported: boolean;
  isSoftwareGl: boolean;
}

let cachedProbe: WebGLProbeResult | null = null;

/**
 * Safely probes WebGL2/WebGL support and detects software renderers
 * (SwiftShader, llvmpipe, WARP) from the GPU renderer string.
 * Immediately releases the probe context so browser context slots stay free.
 */
export function probeWebGL(): WebGLProbeResult {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: true };
  }
  if (cachedProbe) return cachedProbe;

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);

    if (!gl) {
      cachedProbe = { supported: false, isSoftwareGl: true };
      return cachedProbe;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedProbe = { supported: true, isSoftwareGl };
    return cachedProbe;
  } catch {
    cachedProbe = { supported: false, isSoftwareGl: true };
    return cachedProbe;
  }
}

/**
 * Schedules the next animation frame after software WebGL finishes rasterizing
 * so CPU-rendered drivers never starve main-thread scrolling or UI input.
 */
export function afterDraw(
  renderer: THREE.WebGLRenderer,
  callback: () => void,
  setTimer: (id: number) => void,
): void {
  const rawGl = renderer.getContext();
  const isWebGL2 =
    typeof WebGL2RenderingContext !== 'undefined' && rawGl instanceof WebGL2RenderingContext;

  if (!isWebGL2) {
    setTimer(window.setTimeout(callback, 90));
    return;
  }

  const sync = rawGl.fenceSync(rawGl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  rawGl.flush();

  const poll = () => {
    const state = sync ? rawGl.getSyncParameter(sync, rawGl.SYNC_STATUS) : null;
    if (state === rawGl.UNSIGNALED) {
      setTimer(window.setTimeout(poll, 6));
    } else {
      if (sync) rawGl.deleteSync(sync);
      setTimer(window.setTimeout(callback, 80));
    }
  };

  setTimer(window.setTimeout(poll, 6));
}

function disposeMaterial(material: THREE.Material): void {
  const record = material as unknown as Record<string, unknown>;
  const textureKeys = [
    'map',
    'alphaMap',
    'aoMap',
    'bumpMap',
    'displacementMap',
    'emissiveMap',
    'envMap',
    'lightMap',
    'metalnessMap',
    'normalMap',
    'roughnessMap',
    'specularMap',
  ];

  for (const key of textureKeys) {
    const val = record[key];
    if (val && typeof val === 'object' && 'isTexture' in val && 'dispose' in val) {
      (val as THREE.Texture).dispose();
    }
  }
  material.dispose();
}

/**
 * Recursively disposes geometries, materials, and texture maps on a Three.js subtree.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((node) => {
    const renderable = node as THREE.Mesh & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (renderable.geometry) {
      renderable.geometry.dispose();
    }
    if (Array.isArray(renderable.material)) {
      renderable.material.forEach(disposeMaterial);
    } else if (renderable.material) {
      disposeMaterial(renderable.material);
    }
  });
}

/**
 * Checks whether the user prefers reduced motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
