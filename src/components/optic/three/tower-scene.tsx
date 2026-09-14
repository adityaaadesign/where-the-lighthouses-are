"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Lighthouse, TowerShape } from "@/lib/lighthouses";
import { buildSegments, intensityAt, parseCharacteristic } from "@/lib/lights";

/** Base and top radius per shape, as fractions of the drawn height. */
const PROFILE: Record<TowerShape, { base: number; top: number }> = {
  cylindrical: { base: 0.115, top: 0.1 },
  conical: { base: 0.145, top: 0.075 },
  tapered: { base: 0.16, top: 0.068 },
  triangular: { base: 0.175, top: 0.05 },
  masonry: { base: 0.175, top: 0.14 },
};

/** Real metres mapped to a drawn height that keeps the fifteen comparable. */
function drawnHeight(m: number) {
  const t = Math.min(Math.max((m - 18) / 30, 0), 1);
  return 5.4 + t * 4.2;
}

function Tower({ l, tint }: { l: Lighthouse; tint: string }) {
  const spin = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const beam = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);

  const char = useMemo(() => parseCharacteristic(l.characteristic), [l.characteristic]);
  const segs = useMemo(() => buildSegments(char), [char]);
  const colour = useMemo(() => new THREE.Color(tint), [tint]);

  const h = drawnHeight(l.towerHeight);
  const p = PROFILE[l.shape];
  const rb = h * p.base;
  const rt = h * p.top;
  const panels = char.kind === "Iso" ? 1 : (char.groups[0] ?? 1);

  /* Daymark banding, straight off the record. A horizontal band is a ring; a
     spiral is the same ring tilted and stepped round as it climbs. */
  const bands = useMemo(() => {
    if (l.band === "plain") return [];
    const n = l.band === "spiral" ? 7 : 3;
    return Array.from({ length: n }, (_, i) => {
      const f = (i + 0.8) / (n + 0.6);
      const y = -h / 2 + f * h;
      const r = rb + (rt - rb) * f;
      return {
        y,
        r: r * 1.012,
        tilt: l.band === "spiral" ? 0.34 : 0,
        turn: l.band === "spiral" ? (i * Math.PI) / 3 : 0,
        height: l.band === "spiral" ? h * 0.1 : h * 0.075,
      };
    });
  }, [l.band, h, rb, rt]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const v = intensityAt(segs, char.period, t);
    const lm = lamp.current?.material as THREE.MeshBasicMaterial | undefined;
    const hm = halo.current?.material as THREE.MeshBasicMaterial | undefined;
    if (lm) lm.opacity = 0.4 + v * 0.6;
    if (hm) hm.opacity = v * 0.5;
    if (light.current) light.current.intensity = 2 + v * 26;
    if (beam.current) beam.current.rotation.y = ((t / char.period) % 1) * Math.PI * 2;
    // A slow turn, so you can see it is a solid thing and not a picture.
    if (spin.current) spin.current.rotation.y = t * 0.16;
  });

  const lampY = h / 2 + h * 0.1;

  return (
    <group ref={spin} position={[0, -0.4, 0]}>
      {/* shaft */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[rt, rb, h, 44, 1]} />
        <meshStandardMaterial color="#e8edf2" roughness={0.72} metalness={0.04} />
      </mesh>

      {bands.map((b, i) => (
        <mesh key={i} position={[0, b.y, 0]} rotation={[b.tilt, b.turn, 0]}>
          <cylinderGeometry args={[b.r, b.r, b.height, 44, 1, true]} />
          <meshStandardMaterial
            color={l.bandColour}
            roughness={0.8}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* gallery */}
      <mesh position={[0, h / 2 + h * 0.012, 0]}>
        <cylinderGeometry args={[rt * 1.6, rt * 1.6, h * 0.035, 44]} />
        <meshStandardMaterial color="#7d8894" roughness={0.6} metalness={0.35} />
      </mesh>
      {/* lantern glazing */}
      <mesh position={[0, lampY, 0]}>
        <cylinderGeometry args={[rt * 1.15, rt * 1.15, h * 0.17, 22, 1, true]} />
        <meshStandardMaterial
          color="#9fd6e8"
          roughness={0.15}
          metalness={0.6}
          transparent
          opacity={0.34}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* dome */}
      <mesh position={[0, lampY + h * 0.115, 0]}>
        <coneGeometry args={[rt * 1.35, h * 0.09, 22]} />
        <meshStandardMaterial color="#2c3a48" roughness={0.5} metalness={0.45} />
      </mesh>

      {/* the lamp, and the beams it throws */}
      <mesh ref={lamp} position={[0, lampY, 0]}>
        <sphereGeometry args={[rt * 0.6, 18, 18]} />
        <meshBasicMaterial color={colour} transparent opacity={0.5} toneMapped={false} />
      </mesh>
      <mesh ref={halo} position={[0, lampY, 0]}>
        <sphereGeometry args={[rt * 1.7, 18, 18]} />
        <meshBasicMaterial
          color={colour}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <pointLight ref={light} position={[0, lampY, 0]} color={colour} distance={14} decay={2} />

      <group ref={beam} position={[0, lampY, 0]}>
        {Array.from({ length: panels }).map((_, i) => (
          <mesh
            key={i}
            rotation={[0, (Math.PI * 2 * i) / panels, Math.PI / 2]}
            position={[0, 0, 0]}
          >
            <coneGeometry args={[rt * 1.5, 9, 20, 1, true]} />
            <meshBasicMaterial
              color={colour}
              transparent
              opacity={0.055}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* the rock it stands on */}
      <mesh position={[0, -h / 2 - h * 0.05, 0]}>
        <cylinderGeometry args={[rb * 1.9, rb * 2.6, h * 0.1, 30]} />
        <meshStandardMaterial color="#1b2836" roughness={1} />
      </mesh>
    </group>
  );
}

/**
 * One station, built from its own record — profile from `shape`, daymark from
 * `band`, height from the real metres — turning slowly so it reads as a solid
 * object. Its lamp keeps the station's real rhythm.
 */
export function TowerScene({
  lighthouse,
  tint,
  className,
}: {
  lighthouse: Lighthouse;
  tint: string;
  className?: string;
}) {
  return (
    <Canvas
      className={className}
      style={{ width: "100%", height: "100%", display: "block" }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 2.2, 15], fov: 40 }}
    >
      <ambientLight intensity={0.5} color="#8fb3cc" />
      <directionalLight position={[6, 9, 8]} intensity={1.5} color="#dce9f5" />
      <directionalLight position={[-8, 3, -6]} intensity={0.45} color="#3f6f96" />
      <Tower l={lighthouse} tint={tint} />
    </Canvas>
  );
}
