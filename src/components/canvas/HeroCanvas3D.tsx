import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion, probeWebGL } from '../../lib/webglSupport';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

interface RidgeLayerConfig {
  width: number;
  depth: number;
  z: number;
  baseY: number;
  heightScale: number;
  segmentsX: number;
  segmentsZ: number;
  seed: number;
  lowColor: number;
  midColor: number;
  peakColor: number;
  snowThreshold: number;
  roughness: number;
  metalness: number;
  opacity: number;
}

function ridgeHeight(xNorm: number, zNorm: number, seed: number): number {
  const s = seed * 1.731;
  const ridge1 = 1 - Math.abs(Math.sin(xNorm * 3.1 + s + Math.sin(zNorm * 2.2) * 0.6));
  const ridge2 = 1 - Math.abs(Math.sin(xNorm * 6.7 - s * 0.8 + zNorm * 1.7));
  const ridge3 = Math.sin(xNorm * 12.3 + zNorm * 5.4 + s) * 0.5 + 0.5;
  const peakEnvelope =
    0.55 +
    0.45 * Math.sin((xNorm + 0.35) * Math.PI * 1.45 + seed) * Math.cos(xNorm * 1.6);
  const depthFade = Math.sin(Math.min(1, Math.max(0, zNorm)) * Math.PI);
  return Math.max(
    0,
    (ridge1 * ridge1 * 0.62 + ridge2 * 0.28 + ridge3 * 0.14) *
      Math.max(0.28, peakEnvelope) *
      (0.35 + 0.65 * depthFade),
  );
}

function createRidgeGeometry(cfg: RidgeLayerConfig): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(cfg.width, cfg.depth, cfg.segmentsX, cfg.segmentsZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const lowC = new THREE.Color(cfg.lowColor);
  const midC = new THREE.Color(cfg.midColor);
  const peakC = new THREE.Color(cfg.peakColor);
  const heights = new Float32Array(pos.count);

  let maxH = 0.001;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const xNorm = x / (cfg.width * 0.5);
    const zNorm = (z + cfg.depth * 0.5) / cfg.depth;
    const h = ridgeHeight(xNorm, zNorm, cfg.seed) * cfg.heightScale;
    const skirtFactor = zNorm < 0.15 ? zNorm / 0.15 : 1;
    const finalY = h * (0.4 + 0.6 * skirtFactor);
    heights[i] = finalY;
    pos.setY(i, finalY);
    if (finalY > maxH) maxH = finalY;
  }

  for (let i = 0; i < pos.count; i++) {
    const normH = heights[i] / maxH;
    if (normH < cfg.snowThreshold) {
      const t = normH / Math.max(0.01, cfg.snowThreshold);
      _color.lerpColors(lowC, midC, t * t);
    } else {
      const t = Math.min(1, (normH - cfg.snowThreshold) / (1 - cfg.snowThreshold));
      _color.lerpColors(midC, peakC, Math.pow(t, 0.72));
    }
    colors[i * 3] = _color.r;
    colors[i * 3 + 1] = _color.g;
    colors[i * 3 + 2] = _color.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(220,238,255,0.72)');
    grad.addColorStop(1, 'rgba(180,210,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPetalGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.14);
  shape.bezierCurveTo(0.11, -0.08, 0.12, 0.1, 0, 0.16);
  shape.bezierCurveTo(-0.12, 0.1, -0.11, -0.08, 0, -0.14);
  const geo = new THREE.ShapeGeometry(shape, 5);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, Math.sin(x * 12) * 0.025 + Math.cos(y * 8) * 0.02);
  }
  geo.computeVertexNormals();
  return geo;
}

/* Custom GLSL Atmospheric Alpine Ribbon Shader (subtle, non-distracting depth glow) */
const AURORA_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const AURORA_FRAGMENT = `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float waveA = sin(vUv.x * 4.5 + uTime * 0.24) * 0.16;
    float waveB = cos(vUv.x * 3.1 - uTime * 0.18) * 0.12;
    float bandA = exp(-pow((vUv.y - 0.62 - waveA) * 5.2, 2.0));
    float bandB = exp(-pow((vUv.y - 0.48 + waveB) * 6.0, 2.0));

    vec3 royal = vec3(0.08, 0.34, 0.78);
    vec3 sky = vec3(0.45, 0.68, 0.9);
    vec3 crimson = vec3(0.86, 0.08, 0.24);

    vec3 col = mix(royal, sky, vUv.x) * bandA * 0.35 + crimson * bandB * 0.14;
    float alpha = (bandA * 0.16 + bandB * 0.09) * smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
    gl_FragColor = vec4(col, alpha);
  }
`;

interface SharedInputRef {
  current: {
    ptrX: number;
    ptrY: number;
    scrollNorm: number;
  };
}

function AuroraBackdrop({ inputRef }: { inputRef: SharedInputRef }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += Math.min(delta, 0.05) + inputRef.current.scrollNorm * 0.002;
    }
  });

  return (
    <mesh position={[0, 4.8, -28]} renderOrder={-1}>
      <planeGeometry args={[78, 22]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={AURORA_VERTEX}
        fragmentShader={AURORA_FRAGMENT}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function HimalayanRanges({ inputRef }: { inputRef: SharedInputRef }) {
  const farRef = useRef<THREE.Mesh>(null);
  const midRef = useRef<THREE.Mesh>(null);
  const nearRef = useRef<THREE.Mesh>(null);

  const farGeo = useMemo(
    () =>
      createRidgeGeometry({
        width: 68,
        depth: 12,
        z: -24,
        baseY: -4.2,
        heightScale: 10.6,
        segmentsX: 48,
        segmentsZ: 10,
        seed: 1.4,
        lowColor: 0x16365e,
        midColor: 0x416e9f,
        peakColor: 0xeaf2fb,
        snowThreshold: 0.56,
        roughness: 0.88,
        metalness: 0.05,
        opacity: 0.72,
      }),
    [],
  );

  const midGeo = useMemo(
    () =>
      createRidgeGeometry({
        width: 54,
        depth: 10,
        z: -14.5,
        baseY: -4.8,
        heightScale: 7.4,
        segmentsX: 40,
        segmentsZ: 8,
        seed: 3.1,
        lowColor: 0x0e2547,
        midColor: 0x204775,
        peakColor: 0x99b8db,
        snowThreshold: 0.68,
        roughness: 0.84,
        metalness: 0.08,
        opacity: 0.84,
      }),
    [],
  );

  const nearGeo = useMemo(
    () =>
      createRidgeGeometry({
        width: 44,
        depth: 8,
        z: -7,
        baseY: -5.3,
        heightScale: 4.5,
        segmentsX: 34,
        segmentsZ: 6,
        seed: 5.7,
        lowColor: 0x071429,
        midColor: 0x0f2546,
        peakColor: 0x355c8a,
        snowThreshold: 0.78,
        roughness: 0.82,
        metalness: 0.1,
        opacity: 0.92,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      farGeo.dispose();
      midGeo.dispose();
      nearGeo.dispose();
    };
  }, [farGeo, midGeo, nearGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = inputRef.current.scrollNorm;
    if (farRef.current) {
      farRef.current.position.y = THREE.MathUtils.lerp(farRef.current.position.y, -4.2 - s * 0.35, 4 * dt);
    }
    if (midRef.current) {
      midRef.current.position.y = THREE.MathUtils.lerp(midRef.current.position.y, -4.8 - s * 0.85, 4 * dt);
    }
    if (nearRef.current) {
      nearRef.current.position.y = THREE.MathUtils.lerp(nearRef.current.position.y, -5.3 - s * 1.45, 4 * dt);
    }
  });

  return (
    <group>
      <mesh ref={farRef} geometry={farGeo} position={[0, -4.2, -24]}>
        <meshStandardMaterial vertexColors roughness={0.88} metalness={0.05} flatShading transparent opacity={0.72} />
      </mesh>
      <mesh ref={midRef} geometry={midGeo} position={[0, -4.8, -14.5]}>
        <meshStandardMaterial vertexColors roughness={0.84} metalness={0.08} flatShading transparent opacity={0.84} />
      </mesh>
      <mesh ref={nearRef} geometry={nearGeo} position={[0, -5.3, -7]}>
        <meshStandardMaterial vertexColors roughness={0.82} metalness={0.1} flatShading transparent opacity={0.92} />
      </mesh>
    </group>
  );
}

function SnowAndNeuralConstellation() {
  const particleCount = 120;
  const nodeCount = 24;

  const { particleGeo, speeds, phases, softTex } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const sp = new Float32Array(particleCount);
    const ph = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 32;
      pos[i * 3 + 1] = (Math.random() - 0.3) * 14;
      pos[i * 3 + 2] = -2 - Math.random() * 20;
      sp[i] = 0.16 + Math.random() * 0.28;
      ph[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { particleGeo: geo, speeds: sp, phases: ph, softTex: createSoftGlowTexture() };
  }, []);

  const { nodeGeo, nodes, lineGeo, pairs, curX, curY } = useMemo(() => {
    const nGeo = new THREE.SphereGeometry(0.085, 8, 8);
    const list = Array.from({ length: nodeCount }, () => ({
      x: (Math.random() - 0.5) * 24,
      y: 0.4 + Math.random() * 6.8,
      z: -6 - Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
    }));
    const p: [number, number][] = [];
    for (let i = 0; i < nodeCount && p.length < 48; i++) {
      for (let j = i + 1; j < nodeCount && p.length < 48; j++) {
        const dx = list[i].x - list[j].x;
        const dy = list[i].y - list[j].y;
        const dz = list[i].z - list[j].z;
        if (dx * dx + dy * dy + dz * dz < 34) p.push([i, j]);
      }
    }
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p.length * 6), 3));
    return {
      nodeGeo: nGeo,
      nodes: list,
      lineGeo: lGeo,
      pairs: p,
      curX: new Float32Array(nodeCount),
      curY: new Float32Array(nodeCount),
    };
  }, []);

  const nodeMeshRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const mesh = nodeMeshRef.current;
    if (mesh) {
      nodes.forEach((n, i) => {
        _dummy.position.set(n.x, n.y, n.z);
        _dummy.scale.setScalar(0.85);
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
        if (i % 5 === 0) _color.setHex(0xdc143c);
        else if (i % 3 === 0) _color.setHex(0x66a3ff);
        else _color.setHex(0xdbeafe);
        mesh.setColorAt(i, _color);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    return () => {
      particleGeo.dispose();
      softTex.dispose();
      nodeGeo.dispose();
      lineGeo.dispose();
    };
  }, [particleGeo, softTex, nodeGeo, lineGeo, nodes]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    timeRef.current += dt;
    const t = timeRef.current;

    const pArr = particleGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < particleCount; i++) {
      let px = pArr.getX(i);
      let py = pArr.getY(i) - speeds[i] * dt * 0.65;
      const pz = pArr.getZ(i);
      px += Math.sin(t * 0.4 + phases[i]) * dt * 0.14;
      if (py < -4.2) {
        py = 9.8;
        px = (Math.random() - 0.5) * 32;
      }
      pArr.setXYZ(i, px, py, pz);
    }
    pArr.needsUpdate = true;

    const mesh = nodeMeshRef.current;
    if (mesh) {
      for (let i = 0; i < nodeCount; i++) {
        const nb = nodes[i];
        const nx = nb.x + Math.sin(t * 0.28 + nb.phase) * 0.45;
        const ny = nb.y + Math.cos(t * 0.22 + nb.phase * 1.3) * 0.32;
        curX[i] = nx;
        curY[i] = ny;
        _dummy.position.set(nx, ny, nb.z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.setScalar(0.85 + 0.18 * Math.sin(t * 1.1 + nb.phase));
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;

      const lAttr = lineGeo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < pairs.length; k++) {
        const [a, b] = pairs[k];
        lAttr.setXYZ(k * 2, curX[a], curY[a], nodes[a].z);
        lAttr.setXYZ(k * 2 + 1, curX[b], curY[b], nodes[b].z);
      }
      lAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      <points geometry={particleGeo}>
        <pointsMaterial
          color={0xe6f2ff}
          map={softTex}
          size={0.26}
          sizeAttenuation
          transparent
          opacity={0.62}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <instancedMesh ref={nodeMeshRef} args={[nodeGeo, undefined, nodeCount]} frustumCulled={false}>
        <meshBasicMaterial color={0xffffff} transparent opacity={0.58} />
      </instancedMesh>
      <lineSegments geometry={lineGeo} frustumCulled={false}>
        <lineBasicMaterial color={0x8dbce8} transparent opacity={0.22} depthWrite={false} />
      </lineSegments>
    </group>
  );
}

function RhododendronPetals({ inputRef }: { inputRef: SharedInputRef }) {
  const count = 34;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);

  const { petalGeo, meta } = useMemo(() => {
    const geo = createPetalGeometry();
    const palette = [0xdc143c, 0xf43f5e, 0xfb7185, 0xb01030];
    const list = Array.from({ length: count }, (_, i) => ({
      xBase: (Math.random() - 0.5) * 28,
      yBase: -1 + Math.random() * 10,
      z: 2.2 - Math.random() * 13,
      speedX: 0.52 + Math.random() * 0.58,
      speedY: 0.16 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
      scale: 0.92 + Math.random() * 0.78,
      hex: palette[i % palette.length],
    }));
    return { petalGeo: geo, meta: list };
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (mesh) {
      meta.forEach((p, i) => {
        _color.setHex(p.hex);
        mesh.setColorAt(i, _color);
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    return () => petalGeo.dispose();
  }, [petalGeo, meta]);

  useFrame((_, delta) => {
    timeRef.current += Math.min(delta, 0.05);
    const t = timeRef.current;
    const s = inputRef.current.scrollNorm;
    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < count; i++) {
      const pm = meta[i];
      const px = (((pm.xBase + t * pm.speedX + s * 4.5 + 16) % 32) + 32) % 32 - 16;
      const py = (((pm.yBase - t * pm.speedY - s * 2.1 + 5.8) % 11.5) + 11.5) % 11.5 - 4.4;
      _dummy.position.set(px + Math.sin(t * 1.1 + pm.phase) * 0.65, py + Math.cos(t * 0.8 + pm.phase) * 0.22, pm.z);
      _dummy.rotation.set(t * 0.9 + pm.phase, t * 0.7 + pm.phase * 1.3, Math.sin(t * 1.6 + pm.phase) * 0.75);
      _dummy.scale.setScalar(pm.scale);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[petalGeo, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial color={0xffffff} roughness={0.55} metalness={0.04} side={THREE.DoubleSide} transparent opacity={0.94} />
    </instancedMesh>
  );
}

function CameraRig({ inputRef }: { inputRef: SharedInputRef }) {
  const { camera } = useThree();
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { ptrX, ptrY, scrollNorm } = inputRef.current;
    const targetX = ptrX * 0.9;
    const targetY = 2.2 - ptrY * 0.42 - scrollNorm * 0.55;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 3.2 * dt);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 3.2 * dt);
    camera.lookAt(camera.position.x * 0.25, 1.05 - scrollNorm * 0.6, -12);
  });
  return null;
}

interface HeroCanvas3DProps {
  className?: string;
}

export default function HeroCanvas3D({ className = '' }: HeroCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef({ ptrX: 0, ptrY: 0, scrollNorm: 0 });
  const [canRender, setCanRender] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabActive, setIsTabActive] = useState(true);
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);

  useEffect(() => {
    const probe = probeWebGL();
    if (!probe.supported || prefersReducedMotion()) {
      setCanRender(false);
      return;
    }
    setIsSoftwareGl(probe.isSoftwareGl);

    const onPointerMove = (e: PointerEvent) => {
      inputRef.current.ptrX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      inputRef.current.ptrY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
        inputRef.current.ptrX = THREE.MathUtils.clamp(e.gamma / 32, -1, 1);
        inputRef.current.ptrY = THREE.MathUtils.clamp((e.beta - 35) / 35, -1, 1);
      }
    };

    const onScroll = () => {
      const h = Math.max(containerRef.current?.clientHeight || window.innerHeight, 1);
      inputRef.current.scrollNorm = THREE.MathUtils.clamp(window.scrollY / h, 0, 1.4);
    };

    const onVisibility = () => setIsTabActive(!document.hidden);

    onScroll();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    const observer = new IntersectionObserver(
      (entries) => setIsVisible(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.02 },
    );
    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('deviceorientation', onOrientation);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
    };
  }, []);

  if (!canRender) {
    return (
      <div
        aria-hidden="true"
        className={`hero-webgl-fallback pointer-events-none absolute inset-0 ${className}`}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 2]}
        frameloop={isVisible && isTabActive ? 'always' : 'demand'}
        camera={{ position: [0, 2.2, 13.5], fov: 42, near: 0.2, far: 90 }}
        gl={{
          alpha: true,
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              setCanRender(false);
            },
            false,
          );
        }}
      >
        <fogExp2 attach="fog" args={[0x163961, 0.023]} />
        <hemisphereLight args={[0xa4c9f0, 0x0b1d3a, 1.1]} />
        <directionalLight position={[10, 14, -8]} intensity={1.65} color={0xfff1e0} />
        <directionalLight position={[-8, 5, 14]} intensity={0.65} color={0x74a9e3} />
        <directionalLight position={[-14, 4, -6]} intensity={0.35} color={0xdc143c} />

        {/* Procedural local studio environment (zero external HDR network fetches) */}
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={1.6} position={[0, 8, -10]} scale={[20, 8, 1]} color="#dceeff" />
          <Lightformer form="ring" intensity={0.8} position={[-10, 4, 6]} scale={10} color="#dc143c" />
          <Lightformer form="rect" intensity={1.0} position={[12, 2, 8]} scale={[12, 6, 1]} color="#3a7bd5" />
        </Environment>

        <AuroraBackdrop inputRef={inputRef} />
        <SnowAndNeuralConstellation />
        <RhododendronPetals inputRef={inputRef} />
        <CameraRig inputRef={inputRef} />
      </Canvas>
    </div>
  );
}
