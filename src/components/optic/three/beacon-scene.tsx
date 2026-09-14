"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import {
  buildSegments,
  intensityAt,
  parseCharacteristic,
  type Characteristic,
} from "@/lib/lights";

/* -------------------------------------------------------------------------
 * A real optic throws a cone of light that sweeps through the air. On a flat
 * screen that has always been faked with a wedge; here it is an actual cone in
 * an actual scene, turning about the lantern, and what makes it flash is the
 * notation — not a hand-tuned loop.
 * ---------------------------------------------------------------------- */

const BEAM_LENGTH = 33;
const BEAM_RADIUS = 1.7;

function Beam({
  count,
  colour,
  lit,
}: {
  count: number;
  colour: THREE.Color;
  lit: React.RefObject<number>;
}) {
  const group = useRef<THREE.Group>(null);
  const mats = useRef<THREE.MeshBasicMaterial[]>([]);

  // Apex at the lamp, base thrown out along +X, so the cone widens with range.
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(BEAM_RADIUS, BEAM_LENGTH, 30, 24, true);
    const pos = g.attributes.position;
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      // 1 at the apex, 0 at the far end. Additive blending turns black into
      // nothing, so this is the beam dissolving into the dark.
      const t = (pos.getY(i) + BEAM_LENGTH / 2) / BEAM_LENGTH;
      const f = Math.pow(t, 3.1);
      col[i * 3] = f;
      col[i * 3 + 1] = f;
      col[i * 3 + 2] = f;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, []);

  useFrame(() => {
    const v = lit.current;
    for (const m of mats.current) {
      if (m) m.opacity = m.userData.base * (0.12 + 0.88 * v);
    }
  });

  return (
    <group ref={group}>
      {Array.from({ length: count }).map((_, i) => (
        <group key={i} rotation={[0, (Math.PI * 2 * i) / count, 0]}>
          {/* core, then a wider softer halo around it */}
          {[
            { scale: 1, base: 0.26 },
            { scale: 2.6, base: 0.075 },
          ].map((layer, j) => (
            <mesh
              key={j}
              geometry={geo}
              rotation={[0, 0, Math.PI / 2]}
              position={[BEAM_LENGTH / 2, 0, 0]}
              scale={[1, 1, layer.scale]}
            >
              <meshBasicMaterial
                ref={(m) => {
                  if (m) {
                    m.userData.base = layer.base;
                    mats.current.push(m);
                  }
                }}
                color={colour}
                vertexColors
                transparent
                opacity={0}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Tower({ colour, lit }: { colour: THREE.Color; lit: React.RefObject<number> }) {
  const lamp = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);

  useFrame(() => {
    const v = lit.current;
    const lm = lamp.current?.material as THREE.MeshBasicMaterial | undefined;
    const gm = glow.current?.material as THREE.MeshBasicMaterial | undefined;
    if (lm) lm.opacity = 0.35 + v * 0.65;
    if (gm) gm.opacity = v * 0.4;
    if (light.current) light.current.intensity = 6 + v * 130;
  });

  return (
    <group>
      {/* headland */}
      <mesh position={[0, -12.6, 0]} receiveShadow>
        <cylinderGeometry args={[5.4, 9.5, 7, 40]} />
        <meshStandardMaterial color="#050c14" roughness={1} metalness={0} />
      </mesh>
      {/* shaft */}
      <mesh position={[0, -4.2, 0]}>
        <cylinderGeometry args={[1.15, 2.05, 12.4, 36]} />
        <meshStandardMaterial color="#0b1826" roughness={0.85} />
      </mesh>
      {/* gallery */}
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[2.3, 2.3, 0.45, 36]} />
        <meshStandardMaterial color="#0e2033" roughness={0.7} />
      </mesh>
      {/* lantern cage */}
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[1.55, 1.55, 2.4, 20, 1, true]} />
        <meshStandardMaterial
          color="#16293c"
          roughness={0.4}
          metalness={0.5}
          side={THREE.DoubleSide}
          transparent
          opacity={0.5}
        />
      </mesh>
      {/* roof */}
      <mesh position={[0, 4.2, 0]}>
        <coneGeometry args={[1.9, 1.5, 20]} />
        <meshStandardMaterial color="#0a1624" roughness={0.8} />
      </mesh>

      {/* the lamp */}
      <mesh ref={lamp} position={[0, 2.5, 0]}>
        <sphereGeometry args={[0.72, 20, 20]} />
        <meshBasicMaterial color={colour} transparent opacity={0.4} toneMapped={false} />
      </mesh>
      <mesh ref={glow} position={[0, 2.5, 0]}>
        <sphereGeometry args={[1.9, 20, 20]} />
        <meshBasicMaterial
          color={colour}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <pointLight ref={light} position={[0, 2.5, 0]} color={colour} distance={70} decay={2} />
    </group>
  );
}

function Sea({ colour, lit }: { colour: THREE.Color; lit: React.RefObject<number> }) {
  const pool = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const m = pool.current?.material as THREE.MeshBasicMaterial | undefined;
    if (m) m.opacity = lit.current * 0.16;
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -17.4, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#03070d" roughness={0.92} metalness={0.05} />
      </mesh>
      {/* the light, lying on the water */}
      <mesh ref={pool} rotation={[-Math.PI / 2, 0, 0]} position={[0, -17.3, 0]}>
        <circleGeometry args={[60, 48]} />
        <meshBasicMaterial
          color={colour}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/** Drives one clock for the whole scene, straight off the characteristic. */
function Rig({ char, colour }: { char: Characteristic; colour: string }) {
  const lit = useRef(0);
  const spin = useRef<THREE.Group>(null);
  const segs = useMemo(() => buildSegments(char), [char]);
  const c = useMemo(() => new THREE.Color(colour), [colour]);
  const panels = char.kind === "Iso" ? 1 : (char.groups[0] ?? 1);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    lit.current = intensityAt(segs, char.period, t);
    if (spin.current) {
      spin.current.rotation.y = ((t / char.period) % 1) * Math.PI * 2;
    }
  });

  return (
    <>
      <ambientLight intensity={0.16} color="#5f86a8" />
      <directionalLight position={[-18, 10, -14]} intensity={0.22} color="#4e7ea3" />
      <directionalLight position={[22, 6, 16]} intensity={0.5} color="#8fb8d8" />
      <Stars radius={140} depth={60} count={1600} factor={3.4} saturation={0} fade speed={0.4} />
      <group position={[0, -10.5, 0]}>
        <Sea colour={c} lit={lit} />
        <Tower colour={c} lit={lit} />
        <group ref={spin} position={[0, 2.5, 0]}>
          <Beam count={panels} colour={c} lit={lit} />
        </group>
      </group>
    </>
  );
}

export function BeaconScene({
  notation,
  colour = "#ffd68a",
  className,
}: {
  notation: string;
  colour?: string;
  className?: string;
}) {
  const char = useMemo(() => parseCharacteristic(notation), [notation]);

  return (
    <Canvas
      className={className}
      style={{ width: "100%", height: "100%", display: "block" }}
      resize={{ scroll: false, debounce: { scroll: 0, resize: 60 } }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [30, 3.5, 37], fov: 36 }}
      onCreated={({ scene }) => {
        scene.fog = new THREE.FogExp2("#040a12", 0.0075);
      }}
    >
      <Rig char={char} colour={colour} />
    </Canvas>
  );
}
