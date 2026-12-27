"use client";

import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function ReactorCoreMesh({ charge }: { charge: number }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const innerCageRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ringCRef = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const particlePositions = useMemo(() => {
    const count = 180;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.6 + Math.random() * 1.45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.55;
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const speed = 0.65 + charge * 0.9;

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.8 * speed;
      coreRef.current.rotation.x += delta * 0.45 * speed;
      const s = 0.82 + Math.sin(t * 3.1) * 0.08 + charge * 0.16;
      coreRef.current.scale.setScalar(s);
    }
    if (innerCageRef.current) {
      innerCageRef.current.rotation.y -= delta * 0.55 * speed;
      innerCageRef.current.rotation.z += delta * 0.35 * speed;
    }
    if (ringARef.current) {
      ringARef.current.rotation.x += delta * 0.42 * speed;
      ringARef.current.rotation.y += delta * 0.25 * speed;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y -= delta * 0.65 * speed;
      ringBRef.current.rotation.z += delta * 0.22 * speed;
    }
    if (ringCRef.current) {
      ringCRef.current.rotation.z -= delta * 0.38 * speed;
      ringCRef.current.rotation.x = Math.PI * 0.32 + Math.sin(t * 0.5) * 0.18;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.22 * speed;
    }
  });

  return (
    <group>
      {/* Glowing singularity core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial
          color="#b9ffdf"
          emissive="#00D878"
          emissiveIntensity={2.1 + charge * 1.4}
          roughness={0.18}
          metalness={0.25}
          flatShading
        />
      </mesh>

      {/* Wireframe sacred icosahedron cage */}
      <mesh ref={innerCageRef}>
        <icosahedronGeometry args={[1.05, 0]} />
        <meshBasicMaterial color="#00D878" wireframe transparent opacity={0.48} />
      </mesh>

      {/* Three counter-rotating metallic gyroscopic rings */}
      <mesh ref={ringARef}>
        <torusGeometry args={[1.38, 0.045, 16, 64]} />
        <meshStandardMaterial
          color="#BFC6C5"
          metalness={0.92}
          roughness={0.24}
          emissive="#003B27"
          emissiveIntensity={0.6}
        />
      </mesh>

      <mesh ref={ringBRef}>
        <torusGeometry args={[1.76, 0.036, 16, 72]} />
        <meshStandardMaterial
          color="#303938"
          metalness={0.88}
          roughness={0.3}
          emissive="#00D878"
          emissiveIntensity={0.45 + charge * 0.6}
        />
      </mesh>

      <mesh ref={ringCRef}>
        <torusGeometry args={[2.12, 0.022, 12, 80]} />
        <meshStandardMaterial
          color="#9A7841"
          metalness={0.9}
          roughness={0.28}
          emissive="#003B27"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Orbiting emerald energy particles */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#00D878"
          size={0.075}
          transparent
          opacity={0.85}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

interface EnergyCoreProps {
  /** 0..1 scroll activation intensity */
  charge: number;
}

export function EnergyCore({ charge }: EnergyCoreProps) {
  const [webglError, setWebglError] = useState(false);

  return (
    <div className="relative mx-auto flex h-[280px] w-[280px] items-center justify-center sm:h-[340px] sm:w-[340px]">
      {/* Volumetric ambient glow directly behind the 3D reactor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full blur-[65px] transition-opacity duration-700"
        style={{
          opacity: 0.45 + charge * 0.5,
          background:
            "radial-gradient(circle, rgba(0,216,120,0.45) 0%, rgba(0,59,39,0.28) 48%, transparent 74%)",
        }}
      />

      {!webglError ? (
        <div className="h-full w-full">
          <Canvas
            camera={{ position: [0, 0, 5.4], fov: 44 }}
            dpr={[1, 1.75]}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (e) => {
                e.preventDefault();
                setWebglError(true);
              });
            }}
          >
            <ambientLight intensity={0.35} color="#003B27" />
            <pointLight position={[0, 0, 0]} intensity={2.6 + charge * 2} distance={10} color="#00D878" />
            <pointLight position={[3, 4, 3]} intensity={1.6} color="#BFC6C5" />
            <pointLight position={[-3, -2, 2]} intensity={0.9} color="#9A7841" />
            <ReactorCoreMesh charge={charge} />
          </Canvas>
        </div>
      ) : (
        /* Graceful non-WebGL CSS geometric reactor fallback */
        <div className="relative flex h-56 w-56 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#00D878]/50 [animation-duration:10s]" />
          <div className="absolute inset-5 animate-spin rounded-full border border-[#BFC6C5]/40 [animation-direction:reverse] [animation-duration:7s]" />
          <div className="absolute inset-12 rotate-45 border border-[#9A7841]/60" />
          <div className="h-16 w-16 rounded-full bg-[#00D878] shadow-[0_0_50px_#00D878]" />
        </div>
      )}

      {/* Subtle status reticle below core */}
      <div className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.34em] text-[#00D878]/85 uppercase">
        Core Output // {Math.round(28 + charge * 72)}%
      </div>
    </div>
  );
}
