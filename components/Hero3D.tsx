'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { products } from '@/lib/products';
import { useProductStore } from '@/store/useProductStore';

/** Mouse position over the whole window, -1..1, shared by the scene */
const pointer = { x: 0, y: 0 };

function usePointerTracking() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
}

function Rig({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.x * 0.6, 3, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.y * 0.35, 3, delta);
  });
  return <group ref={group}>{children}</group>;
}

function Core({ color }: { color: string }) {
  const [hovered, setHovered] = useState(false);
  const [pulse, setPulse] = useState(false);
  const material = useRef<React.ComponentRef<typeof MeshDistortMaterial>>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const target = useRef(new THREE.Color(color));

  useEffect(() => {
    target.current.set(color);
  }, [color]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  useFrame((_, delta) => {
    if (material.current) {
      const goal = pulse ? 0.75 : hovered ? 0.5 : 0.32;
      material.current.distort = THREE.MathUtils.damp(material.current.distort, goal, 4, delta);
      material.current.color.lerp(target.current, 1 - Math.exp(-3 * delta));
    }
    if (mesh.current) {
      const s = THREE.MathUtils.damp(mesh.current.scale.x, hovered ? 1.12 : 1, 5, delta);
      mesh.current.scale.setScalar(s);
    }
  });

  const handleClick = () => {
    setPulse(true);
    setTimeout(() => setPulse(false), 450);
    const { selected, select } = useProductStore.getState();
    const i = products.findIndex((p) => p.slug === selected);
    select(products[(i + 1) % products.length].slug);
  };

  return (
    <Float speed={1.4} rotationIntensity={0.6} floatIntensity={1.2}>
      <mesh
        ref={mesh}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={handleClick}
      >
        <icosahedronGeometry args={[1.35, 48]} />
        <MeshDistortMaterial
          ref={material}
          color={color}
          distort={0.32}
          speed={2}
          emissive={color}
          emissiveIntensity={0.18}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>
    </Float>
  );
}

function Orbiter({ index, color, active }: { index: number; color: string; active: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const radius = 2.5 + (index % 2) * 0.35;
  const speed = 0.35 + index * 0.06;
  const offset = (index / products.length) * Math.PI * 2;

  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed + offset;
    ref.current.position.set(Math.cos(t) * radius, Math.sin(t * 1.4) * 0.7, Math.sin(t) * radius);
    ref.current.rotation.x += delta * 0.8;
    ref.current.rotation.y += delta * 0.6;
    const s = THREE.MathUtils.damp(ref.current.scale.x, active ? 1.6 : 1, 6, delta);
    ref.current.scale.setScalar(s);
  });

  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[0.22, 0]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={active ? 0.9 : 0.35}
        roughness={0.25}
        metalness={0.5}
      />
    </mesh>
  );
}

function Scene() {
  const selected = useProductStore((s) => s.selected);
  const active = products.find((p) => p.slug === selected) ?? products[0];

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[5, 6, 4]} intensity={1.4} />
      <pointLight position={[-6, -3, -4]} intensity={30} color="#818cf8" />
      <pointLight position={[4, -4, 4]} intensity={20} color={active.hex} />
      <Rig>
        <Core color={active.hex} />
        {products.map((p, i) => (
          <Orbiter key={p.slug} index={i} color={p.hex} active={p.slug === selected} />
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.65, 0.006, 8, 160]} />
          <meshBasicMaterial color="#a5b4fc" transparent opacity={0.35} />
        </mesh>
      </Rig>
      <Sparkles count={70} scale={[9, 6, 6]} size={2.2} speed={0.35} color="#c7d2fe" />
    </>
  );
}

export default function Hero3D() {
  const reduceMotion = useReducedMotion();
  usePointerTracking();

  return (
    <Canvas
      camera={{ position: [0, 0, 7.5], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      frameloop={reduceMotion ? 'demand' : 'always'}
      aria-label="Interactive 3D orb. Click it to cycle through MouseApps products."
    >
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
    </Canvas>
  );
}
