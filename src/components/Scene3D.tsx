"use client";
import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial, Environment } from "@react-three/drei";
import * as THREE from "three";

/* ── Deterministic pseudo-random (seeded) ── */
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ── Floating glass sphere ── */
function GlassSphere({ position, scale = 1, speed = 1 }: { position: [number, number, number]; scale?: number; speed?: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * speed * 0.3) * 0.1;
    ref.current.rotation.y = state.clock.elapsedTime * speed * 0.15;
  });
  return (
    <Float speed={speed} rotationIntensity={0.2} floatIntensity={0.5} floatingRange={[-0.1, 0.1]}>
      <mesh ref={ref} position={position} scale={scale}>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshTransmissionMaterial
          backside
          samples={6}
          thickness={0.4}
          chromaticAberration={0.15}
          anisotropy={0.2}
          distortion={0.3}
          distortionScale={0.4}
          temporalDistortion={0.1}
          ior={1.5}
          color="#f8c0d8"
          roughness={0.05}
        />
      </mesh>
    </Float>
  );
}

/* ── Floating torus (ring) ── */
function GlassRing({ position, scale = 1, speed = 0.8 }: { position: [number, number, number]; scale?: number; speed?: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * speed * 0.5) * 0.3;
    ref.current.rotation.z = state.clock.elapsedTime * speed * 0.2;
  });
  return (
    <Float speed={speed} rotationIntensity={0.3} floatIntensity={0.4} floatingRange={[-0.08, 0.08]}>
      <mesh ref={ref} position={position} scale={scale}>
        <torusGeometry args={[1, 0.35, 32, 64]} />
        <MeshTransmissionMaterial
          backside
          samples={6}
          thickness={0.3}
          chromaticAberration={0.1}
          anisotropy={0.1}
          distortion={0.2}
          distortionScale={0.3}
          temporalDistortion={0.08}
          ior={1.4}
          color="#d8b4fe"
          roughness={0.05}
        />
      </mesh>
    </Float>
  );
}

/* ── Ambient particles ── */
function Particles({ count = 80 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const rng = seededRandom(42);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rng() - 0.5) * 20;
      pos[i * 3 + 1] = (rng() - 0.5) * 14;
      pos[i * 3 + 2] = (rng() - 0.5) * 10;
    }
    return pos;
  }, [count]);

  useFrame((state) => {
    ref.current.rotation.y = state.clock.elapsedTime * 0.02;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.01) * 0.05;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#e8458b" transparent opacity={0.4} sizeAttenuation />
    </points>
  );
}

/* ── Main scene ── */
export default function Scene3D() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} />
        <pointLight position={[-5, 3, 2]} intensity={0.4} color="#e8458b" />
        <pointLight position={[4, -2, 3]} intensity={0.3} color="#7c3aed" />

        <GlassSphere position={[-4.5, 2.5, -2]} scale={0.7} speed={0.6} />
        <GlassSphere position={[5, -1.5, -3]} scale={0.5} speed={0.8} />
        <GlassSphere position={[2, 3.5, -4]} scale={0.4} speed={1} />
        <GlassRing position={[-3, -2, -1.5]} scale={0.55} speed={0.5} />
        <GlassRing position={[4.5, 2, -2.5]} scale={0.35} speed={0.7} />

        <Particles count={60} />

        <Environment preset="city" environmentIntensity={0.3} />
      </Canvas>
    </div>
  );
}
