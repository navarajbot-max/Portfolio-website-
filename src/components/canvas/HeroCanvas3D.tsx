import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion, probeWebGL } from '../../lib/webglSupport';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function safeFinite(val: number, fallback = 0): number {
  return Number.isFinite(val) ? val : fallback;
}

function safeDelta(delta: number): number {
  const d = safeFinite(delta, 0);
  return Math.min(Math.max(d, 0), 0.05);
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
    const x = safeFinite(pos.getX(i), 0);
    const y = safeFinite(pos.getY(i), 0);
    pos.setZ(i, safeFinite(Math.sin(x * 12) * 0.025 + Math.cos(y * 8) * 0.02, 0));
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
      const dt = safeDelta(delta);
      const scroll = safeFinite(inputRef.current.scrollNorm, 0);
      matRef.current.uniforms.uTime.value += dt + scroll * 0.002;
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
    const dt = safeDelta(delta);
    timeRef.current += dt;
    const t = safeFinite(timeRef.current, 0);

    const pArr = particleGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < particleCount; i++) {
      let px = safeFinite(pArr.getX(i), 0);
      let py = safeFinite(pArr.getY(i) - speeds[i] * dt * 0.65, 0);
      const pz = safeFinite(pArr.getZ(i), -10);
      px = safeFinite(px + Math.sin(t * 0.4 + phases[i]) * dt * 0.14, 0);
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
        const nx = safeFinite(nb.x + Math.sin(t * 0.28 + nb.phase) * 0.45, nb.x);
        const ny = safeFinite(nb.y + Math.cos(t * 0.22 + nb.phase * 1.3) * 0.32, nb.y);
        curX[i] = nx;
        curY[i] = ny;
        _dummy.position.set(nx, ny, safeFinite(nb.z, -10));
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.setScalar(safeFinite(0.85 + 0.18 * Math.sin(t * 1.1 + nb.phase), 0.85));
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;

      const lAttr = lineGeo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < pairs.length; k++) {
        const [a, b] = pairs[k];
        lAttr.setXYZ(k * 2, safeFinite(curX[a]), safeFinite(curY[a]), safeFinite(nodes[a].z, -10));
        lAttr.setXYZ(k * 2 + 1, safeFinite(curX[b]), safeFinite(curY[b]), safeFinite(nodes[b].z, -10));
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
    timeRef.current += safeDelta(delta);
    const t = safeFinite(timeRef.current, 0);
    const s = safeFinite(inputRef.current.scrollNorm, 0);
    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < count; i++) {
      const pm = meta[i];
      const px = safeFinite((((pm.xBase + t * pm.speedX + s * 4.5 + 16) % 32) + 32) % 32 - 16, 0);
      const py = safeFinite((((pm.yBase - t * pm.speedY - s * 2.1 + 5.8) % 11.5) + 11.5) % 11.5 - 4.4, 0);
      _dummy.position.set(
        safeFinite(px + Math.sin(t * 1.1 + pm.phase) * 0.65),
        safeFinite(py + Math.cos(t * 0.8 + pm.phase) * 0.22),
        safeFinite(pm.z),
      );
      _dummy.rotation.set(
        safeFinite(t * 0.9 + pm.phase),
        safeFinite(t * 0.7 + pm.phase * 1.3),
        safeFinite(Math.sin(t * 1.6 + pm.phase) * 0.75),
      );
      _dummy.scale.setScalar(safeFinite(pm.scale, 1));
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
    const dt = safeDelta(delta);
    const ptrX = safeFinite(inputRef.current.ptrX, 0);
    const ptrY = safeFinite(inputRef.current.ptrY, 0);
    const scrollNorm = safeFinite(inputRef.current.scrollNorm, 0);
    const targetX = ptrX * 0.9;
    const targetY = 2.2 - ptrY * 0.42 - scrollNorm * 0.55;
    camera.position.x = safeFinite(THREE.MathUtils.lerp(camera.position.x, targetX, 3.2 * dt), 0);
    camera.position.y = safeFinite(THREE.MathUtils.lerp(camera.position.y, targetY, 3.2 * dt), 2.2);
    camera.lookAt(
      safeFinite(camera.position.x * 0.25, 0),
      safeFinite(1.05 - scrollNorm * 0.6, 1.05),
      -12,
    );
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
      const vw = Math.max(safeFinite(window.innerWidth, 1), 1);
      const vh = Math.max(safeFinite(window.innerHeight, 1), 1);
      inputRef.current.ptrX = safeFinite((safeFinite(e.clientX, 0) / vw - 0.5) * 2);
      inputRef.current.ptrY = safeFinite((safeFinite(e.clientY, 0) / vh - 0.5) * 2);
    };

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
        inputRef.current.ptrX = safeFinite(THREE.MathUtils.clamp(safeFinite(e.gamma) / 32, -1, 1));
        inputRef.current.ptrY = safeFinite(
          THREE.MathUtils.clamp((safeFinite(e.beta) - 35) / 35, -1, 1),
        );
      }
    };

    const onScroll = () => {
      const h = Math.max(safeFinite(containerRef.current?.clientHeight || window.innerHeight, 1), 1);
      inputRef.current.scrollNorm = safeFinite(
        THREE.MathUtils.clamp(safeFinite(window.scrollY, 0) / h, 0, 1.4),
      );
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
