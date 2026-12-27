import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion, probeWebGL } from '../../lib/webglSupport';
import AICoreFallback from './AICoreFallback';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function safeFinite(val: number, fallback = 0): number {
  return Number.isFinite(val) ? val : fallback;
}

function safeDelta(delta: number): number {
  const d = safeFinite(delta, 0);
  return Math.min(Math.max(d, 0), 0.05);
}

interface OrbitRef {
  current: {
    userYaw: number;
    userPitch: number;
    hoverX: number;
    hoverY: number;
  };
}

function AICoreSculpture({ orbitRef }: { orbitRef: OrbitRef }) {
  const rootRef = useRef<THREE.Group>(null);
  const latticeRef = useRef<THREE.Group>(null);
  const nucleusRef = useRef<THREE.Mesh>(null);
  const nucleusMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const ringCrimsonRef = useRef<THREE.Mesh>(null);
  const ringSilverRef = useRef<THREE.Mesh>(null);
  const ringBlueRef = useRef<THREE.Mesh>(null);
  const satRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);

  const { cageEdges, strutGeo, uniqueVerts, nodeGeo } = useMemo(() => {
    const source = new THREE.IcosahedronGeometry(1.14, 0);
    const edges = new THREE.EdgesGeometry(source);
    source.dispose();

    const verts: THREE.Vector3[] = [];
    const seen = new Set<string>();
    const attr = edges.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < attr.count; i++) {
      const vx = attr.getX(i);
      const vy = attr.getY(i);
      const vz = attr.getZ(i);
      const key = `${Math.round(vx * 100)},${Math.round(vy * 100)},${Math.round(vz * 100)}`;
      if (!seen.has(key)) {
        seen.add(key);
        verts.push(new THREE.Vector3(vx, vy, vz));
      }
    }

    const sArr = new Float32Array(verts.length * 6);
    verts.forEach((v, idx) => {
      sArr[idx * 6] = v.x * 0.56;
      sArr[idx * 6 + 1] = v.y * 0.56;
      sArr[idx * 6 + 2] = v.z * 0.56;
      sArr[idx * 6 + 3] = v.x;
      sArr[idx * 6 + 4] = v.y;
      sArr[idx * 6 + 5] = v.z;
    });
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sArr, 3));

    return {
      cageEdges: edges,
      strutGeo: sGeo,
      uniqueVerts: verts,
      nodeGeo: new THREE.SphereGeometry(0.085, 10, 10),
    };
  }, []);

  useEffect(() => {
    const mesh = satRef.current;
    if (mesh) {
      uniqueVerts.forEach((v, i) => {
        _dummy.position.copy(v);
        _dummy.scale.setScalar(i % 3 === 0 ? 1.25 : 0.92);
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
        if (i % 3 === 0) _color.setHex(0xdc143c);
        else if (i % 3 === 1) _color.setHex(0x2563eb);
        else _color.setHex(0xe2e8f0);
        mesh.setColorAt(i, _color);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    return () => {
      cageEdges.dispose();
      strutGeo.dispose();
      nodeGeo.dispose();
    };
  }, [cageEdges, strutGeo, nodeGeo, uniqueVerts]);

  useFrame((_, delta) => {
    const dt = safeDelta(delta);
    timeRef.current += dt;
    const t = safeFinite(timeRef.current, 0);
    const o = orbitRef.current;
    const targetYaw = safeFinite(o.userYaw + o.hoverX, 0);
    const targetPitch = safeFinite(o.userPitch + o.hoverY, 0);

    if (rootRef.current) {
      rootRef.current.rotation.y = safeFinite(
        THREE.MathUtils.lerp(rootRef.current.rotation.y, targetYaw, 5.5 * dt),
      );
      rootRef.current.rotation.x = safeFinite(
        THREE.MathUtils.lerp(rootRef.current.rotation.x, targetPitch, 5.5 * dt),
      );
      rootRef.current.position.y = safeFinite(Math.sin(t * 1.15) * 0.08);
    }
    if (latticeRef.current) {
      latticeRef.current.rotation.y = safeFinite(t * 0.28, 0);
      latticeRef.current.rotation.x = safeFinite(Math.sin(t * 0.2) * 0.2, 0);
    }
    if (nucleusRef.current) {
      nucleusRef.current.rotation.y = safeFinite(-t * 0.9, 0);
      nucleusRef.current.rotation.z = safeFinite(t * 0.55, 0);
    }
    if (nucleusMatRef.current) {
      nucleusMatRef.current.emissiveIntensity = safeFinite(1.15 + Math.sin(t * 2.1) * 0.3, 1.15);
    }
    if (ringCrimsonRef.current) ringCrimsonRef.current.rotation.z = safeFinite(t * 0.52, 0);
    if (ringSilverRef.current) ringSilverRef.current.rotation.z = safeFinite(-t * 0.34, 0);
    if (ringBlueRef.current) {
      ringBlueRef.current.rotation.x = safeFinite(-Math.PI * 0.25 + Math.sin(t * 0.45) * 0.16, -Math.PI * 0.25);
      ringBlueRef.current.rotation.z = safeFinite(0.45 + t * 0.24, 0.45);
    }
  });

  return (
    <group ref={rootRef}>
      <group ref={latticeRef}>
        {/* 1. Brushed Silver Metallic Icosahedron Core */}
        <mesh>
          <icosahedronGeometry args={[0.76, 1]} />
          <meshPhysicalMaterial
            color={0xd0ddec}
            metalness={0.92}
            roughness={0.18}
            clearcoat={0.9}
            clearcoatRoughness={0.12}
            flatShading
          />
        </mesh>

        {/* 2. Geodesic Wireframe Shell */}
        <lineSegments geometry={cageEdges}>
          <lineBasicMaterial color={0x8cc2ff} transparent opacity={0.8} />
        </lineSegments>

        {/* 3. Instanced Neural Satellite Nodes */}
        <instancedMesh ref={satRef} args={[nodeGeo, undefined, uniqueVerts.length]}>
          <meshStandardMaterial color={0xffffff} metalness={0.78} roughness={0.22} />
        </instancedMesh>

        {/* 4. Meridian Struts */}
        <lineSegments geometry={strutGeo}>
          <lineBasicMaterial color={0xcedff2} transparent opacity={0.36} />
        </lineSegments>
      </group>

      {/* 5. Glowing Ruby Crystal Nucleus */}
      <mesh ref={nucleusRef}>
        <octahedronGeometry args={[0.36, 0]} />
        <meshPhysicalMaterial
          ref={nucleusMatRef}
          color={0xdc143c}
          emissive={0xdc143c}
          emissiveIntensity={1.35}
          metalness={0.3}
          roughness={0.18}
          clearcoat={1.0}
        />
      </mesh>

      {/* 6. Crimson Gyroscope Ring */}
      <mesh ref={ringCrimsonRef} rotation={[Math.PI * 0.34, Math.PI * 0.14, 0]}>
        <torusGeometry args={[1.36, 0.032, 10, 64]} />
        <meshPhysicalMaterial
          color={0xdc143c}
          emissive={0x7c0b22}
          emissiveIntensity={0.55}
          metalness={0.86}
          roughness={0.18}
          clearcoat={0.8}
        />
      </mesh>

      {/* 7. Silver Equatorial Orbital Ring */}
      <mesh ref={ringSilverRef} rotation={[Math.PI * 0.58, -Math.PI * 0.28, 0.2]}>
        <torusGeometry args={[1.5, 0.02, 10, 72]} />
        <meshPhysicalMaterial color={0xdbe6f2} metalness={0.95} roughness={0.14} clearcoat={0.6} />
      </mesh>

      {/* 8. Royal-Blue Precision Ring */}
      <mesh ref={ringBlueRef} rotation={[-Math.PI * 0.25, Math.PI * 0.4, 0.45]}>
        <torusGeometry args={[1.62, 0.026, 10, 72]} />
        <meshPhysicalMaterial
          color={0x1d63dc}
          emissive={0x003893}
          emissiveIntensity={0.6}
          metalness={0.82}
          roughness={0.2}
          clearcoat={0.85}
        />
      </mesh>
    </group>
  );
}

interface AICoreCanvas3DProps {
  className?: string;
}

export default function AICoreCanvas3D({ className = '' }: AICoreCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef({ userYaw: 0, userPitch: 0, hoverX: 0, hoverY: 0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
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

    const onWindowMove = (e: PointerEvent) => {
      if (dragRef.current.active) return;
      const vw = Math.max(safeFinite(window.innerWidth, 1), 1);
      const vh = Math.max(safeFinite(window.innerHeight, 1), 1);
      orbitRef.current.hoverX = safeFinite((safeFinite(e.clientX, 0) / vw - 0.5) * 0.6);
      orbitRef.current.hoverY = safeFinite((safeFinite(e.clientY, 0) / vh - 0.5) * 0.4);
    };

    const onVisibility = () => setIsTabActive(!document.hidden);

    window.addEventListener('pointermove', onWindowMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    const observer = new IntersectionObserver(
      (entries) => setIsVisible(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.05 },
    );
    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      window.removeEventListener('pointermove', onWindowMove);
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
    };
  }, []);

  if (!canRender) {
    return <AICoreFallback className={className} />;
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Interactive 3D AI core sculpture — drag to rotate"
      title="Drag to rotate"
      onPointerDown={(e) => {
        dragRef.current = {
          active: true,
          lastX: safeFinite(e.clientX, 0),
          lastY: safeFinite(e.clientY, 0),
        };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = safeFinite(e.clientX - dragRef.current.lastX, 0);
        const dy = safeFinite(e.clientY - dragRef.current.lastY, 0);
        dragRef.current.lastX = safeFinite(e.clientX, 0);
        dragRef.current.lastY = safeFinite(e.clientY, 0);
        orbitRef.current.userYaw = safeFinite(orbitRef.current.userYaw + dx * 0.015);
        orbitRef.current.userPitch = safeFinite(
          THREE.MathUtils.clamp(orbitRef.current.userPitch + dy * 0.012, -1.2, 1.2),
        );
      }}
      onPointerUp={(e) => {
        dragRef.current.active = false;
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }}
      onPointerCancel={() => {
        dragRef.current.active = false;
      }}
      className={`cursor-grab active:cursor-grabbing select-none touch-none ${className}`}
    >
      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 2]}
        frameloop={isVisible && isTabActive ? 'always' : 'demand'}
        camera={{ position: [0, 0, 5.2], fov: 36, near: 0.1, far: 30 }}
        gl={{
          alpha: true,
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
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
        <hemisphereLight args={[0xdbeafe, 0x0b1d3a, 1.0]} />
        <directionalLight position={[4, 5, 6]} intensity={2.1} color={0xffffff} />
        <directionalLight position={[-5, -2, 3]} intensity={1.6} color={0xdc143c} />
        <directionalLight position={[2, -4, -4]} intensity={1.5} color={0x2d74e8} />

        <Environment resolution={64} frames={1}>
          <Lightformer form="circle" intensity={2.2} position={[5, 5, 5]} scale={4} color="#ffffff" />
          <Lightformer form="ring" intensity={1.2} position={[-6, -2, 3]} scale={6} color="#dc143c" />
          <Lightformer form="rect" intensity={1.5} position={[3, -4, -5]} scale={[6, 6, 1]} color="#2563eb" />
        </Environment>

        <AICoreSculpture orbitRef={orbitRef} />
      </Canvas>
    </div>
  );
}
