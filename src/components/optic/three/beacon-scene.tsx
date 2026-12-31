"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import { emit, emitMoving } from "@/lib/audio/engine";
import { approach } from "@/components/optic/three/approach";
import {
  buildSegments,
  intensityAt,
  panelAngles,
  parseCharacteristic,
  type Characteristic,
} from "@/lib/lights";

/* -------------------------------------------------------------------------
 * A real optic throws a cone of light that sweeps through the air. On a flat
 * screen that has always been faked with a wedge; here it is an actual cone in
 * an actual scene, turning about the lantern, and what makes it flash is the
 * notation — not a hand-tuned loop.
 * ---------------------------------------------------------------------- */

/**
 * The scene's clock, fixed to the wall rather than to the render loop.
 *
 * `clock.getElapsedTime()` only advances on frames that actually render, so
 * the moment the loop is allowed to idle off-screen the beam starts losing
 * time — and comes back in the wrong part of its period, out of step with the
 * map pips and the timing strips, which run on CSS keyframes the browser never
 * stops. The whole site rests on those agreeing. Reading a wall clock instead
 * costs nothing and means the light keeps true time even while nobody is
 * drawing it.
 */
const EPOCH = typeof performance !== "undefined" ? performance.now() : 0;
const now = () => (performance.now() - EPOCH) / 1000;

const BEAM_LENGTH = 33;
const BEAM_RADIUS = 1.7;

/**
 * Where a thing is on your screen is where it should sound from. The scene has
 * no listener and no positional audio — that would be a lot of Web Audio for a
 * fixed camera — so the pointer, which is by definition on the object, gives
 * the pan directly.
 */
const panOf = (e: ThreeEvent<PointerEvent>) =>
  (e.clientX / window.innerWidth) * 2 - 1;

/** Shortest signed angle to zero, in (-pi, pi]. */
function wrap(a: number) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/**
 * How far ahead of alignment the beam is heard, in radians. The cue swells to
 * its middle, and the middle is the part that should arrive with the light.
 */
const LEAD = 0.45;

function Beam({
  angles,
  colour,
  lit,
}: {
  /** Where each panel sits on the turntable, in degrees. */
  angles: number[];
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
      // Broadened on purpose: the raw curve is honest but leaves the hero dark
      // most of the period, and a hero has to hold the frame between flashes.
      const eased = Math.pow(v, 0.5);
      if (m) m.opacity = m.userData.base * (0.34 + 0.66 * eased);
    }
  });

  return (
    <group ref={group}>
      {angles.map((a) => (
        <group key={a} rotation={[0, THREE.MathUtils.degToRad(a), 0]}>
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

function Tower({
  colour,
  lit,
}: {
  colour: THREE.Color;
  lit: React.RefObject<number>;
}) {
  const lamp = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);

  useFrame(() => {
    const v = lit.current;
    const lm = lamp.current?.material as THREE.MeshBasicMaterial | undefined;
    const gm = glow.current?.material as THREE.MeshBasicMaterial | undefined;
    if (lm) lm.opacity = 1;
    if (gm) gm.opacity = 0.18 + Math.pow(v, 0.5) * 0.42;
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
          opacity={0.82}
        />
      </mesh>
      {/* roof */}
      <mesh position={[0, 4.2, 0]}>
        <coneGeometry args={[1.9, 1.5, 20]} />
        <meshStandardMaterial color="#0a1624" roughness={0.8} />
      </mesh>

      {/* One invisible body around the whole tower, so the scene can be
          reached into. Kept as a single proxy rather than handlers on the
          lantern, the gallery and the roof: R3F only raycasts objects that
          carry handlers, and one twelve-sided cylinder is far cheaper to test
          on every pointer move than the tower is. */}
      <mesh
        position={[0, -5, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          emit("enter3d", { pan: panOf(e) });
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          emit("press", { pan: panOf(e) });
        }}
      >
        <cylinderGeometry args={[3.4, 6, 24, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* the lamp */}
      <mesh ref={lamp} position={[0, 2.5, 0]}>
        <sphereGeometry args={[0.62, 24, 24]} />
        <meshBasicMaterial color="#fff6e2" toneMapped={false} />
      </mesh>
      <mesh ref={glow} position={[0, 2.5, 0]}>
        <sphereGeometry args={[1.75, 24, 24]} />
        <meshBasicMaterial
          color={colour}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        ref={light}
        position={[0, 2.5, 0]}
        color={colour}
        distance={70}
        decay={2}
      />
    </group>
  );
}

function Sea() {
  const water = useRef<THREE.Mesh>(null);
  const rest = useRef<Float32Array | null>(null);
  const frame = useRef(0);

  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(420, 420, 96, 96);
    return g;
  }, []);

  useFrame(() => {
    const mesh = water.current;
    if (!mesh) return;
    const pos = mesh.geometry.attributes.position as THREE.BufferAttribute;
    if (!rest.current)
      rest.current = Float32Array.from(pos.array as Float32Array);
    const base = rest.current;
    const t = now();

    // Swell: a few crossing sine trains, shorter and choppier close in.
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const z =
        Math.sin(x * 0.085 + t * 0.75) * 0.62 +
        Math.sin(y * 0.11 - t * 0.55) * 0.46 +
        Math.sin((x + y) * 0.19 + t * 1.25) * 0.2 +
        Math.sin((x - y) * 0.3 - t * 1.7) * 0.09;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    // Normals are what make the swell catch the moon, but they are the
    // expensive half — every other frame is indistinguishable at this scale.
    frame.current = (frame.current + 1) % 2;
    if (frame.current === 0) mesh.geometry.computeVertexNormals();
  });

  return (
    <mesh
      ref={water}
      geometry={geo}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -17.4, 0]}
    >
      <meshStandardMaterial
        color="#05111d"
        roughness={0.14}
        metalness={0.62}
        envMapIntensity={0.5}
      />
    </mesh>
  );
}

/** Midnight: deep blue down at the water, near black overhead. */
function Sky() {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(230, 32, 24);
    const pos = g.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const low = new THREE.Color("#0d2f4a");
    const high = new THREE.Color("#01030a");
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const t = THREE.MathUtils.clamp((pos.getY(i) / 230) * 1.5 + 0.28, 0, 1);
      c.copy(low).lerp(high, Math.pow(t, 0.75));
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, []);

  return (
    <mesh geometry={geo}>
      <meshBasicMaterial
        vertexColors
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  );
}

/** Drives one clock for the whole scene, straight off the characteristic. */
function Rig({ char, colour }: { char: Characteristic; colour: string }) {
  const lit = useRef(0);
  const spin = useRef<THREE.Group>(null);
  const segs = useMemo(() => buildSegments(char), [char]);
  const c = useMemo(() => new THREE.Color(colour), [colour]);
  const angles = useMemo(() => panelAngles(char), [char]);

  const lastPhase = useRef(0);
  const home = useRef(new THREE.Vector3());
  const aim = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(({ camera, pointer }, delta) => {
    const t = now();
    lit.current = intensityAt(segs, char.period, t);

    // The optic keeps true time whatever the page is doing. Scroll moves the
    // camera, never the rhythm — the whole site rests on that being real.
    if (spin.current) {
      const turns = (t / char.period) % 1;
      spin.current.rotation.y = turns * Math.PI * 2;

      // The beam is heard when it is actually about to point at you, rather
      // than at a fixed moment in the turn: the camera moves, so where "at
      // you" is keeps changing. A rotation about Y sends +X to (cos, 0, -sin),
      // which is why the camera's bearing is measured the same way.
      //
      // Only the first panel is tracked, so this happens once a revolution.
      // Once every twenty seconds is atmosphere; more often is a tic.
      const bearing = Math.atan2(-camera.position.z, camera.position.x);
      const phase = wrap(spin.current.rotation.y - bearing);
      if (lastPhase.current < -LEAD && phase >= -LEAD) {
        emitMoving("sweep", -0.8, 0.8, 1400, 0.85);
      }
      lastPhase.current = phase;
    }

    if (home.current.lengthSq() === 0) home.current.copy(camera.position);

    const a = approach.value;
    // Scroll walks you in toward the lantern and lifts you slightly.
    const want = home.current.clone().lerp(new THREE.Vector3(9.5, 1.4, 12), a);
    // The pointer leans the camera; the effect eases off as you close in.
    want.x += pointer.x * 4.2 * (1 - a * 0.65);
    want.y += pointer.y * 2.1 * (1 - a * 0.65);

    const k = 1 - Math.pow(0.0016, delta);
    camera.position.lerp(want, k);
    aim.current.lerp(new THREE.Vector3(pointer.x * 1.6, pointer.y * 0.9, 0), k);
    camera.lookAt(aim.current);
  });

  return (
    <>
      <ambientLight intensity={0.16} color="#5f86a8" />
      <directionalLight
        position={[-18, 10, -14]}
        intensity={0.22}
        color="#4e7ea3"
      />
      <directionalLight
        position={[22, 6, 16]}
        intensity={0.5}
        color="#8fb8d8"
      />
      {/* a low moon, so the swell has something to catch */}
      <directionalLight
        position={[-40, 12, -30]}
        intensity={1.1}
        color="#9ec6e6"
      />
      <Sky />
      <Stars
        radius={150}
        depth={70}
        count={3200}
        factor={3}
        saturation={0}
        fade
        speed={0.3}
      />
      <group position={[0, -2.5, 0]}>
        <Sea />
        <Tower colour={c} lit={lit} />
        <group ref={spin} position={[0, 2.5, 0]}>
          <Beam angles={angles} colour={c} lit={lit} />
        </group>
      </group>
    </>
  );
}

export function BeaconScene({
  notation,
  colour = "#ffd68a",
  className,
  onReady,
}: {
  notation: string;
  colour?: string;
  className?: string;
  /** Called once the renderer exists, so the host can fade the scene in. */
  onReady?: () => void;
}) {
  const char = useMemo(() => parseCharacteristic(notation), [notation]);
  const host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(true);

  /**
   * The hero is nine thousand vertices of moving water and a sky dome, and it
   * was rendering all of it at sixty frames a second while the reader was four
   * screens further down looking at a colophon. Off screen, the loop stops
   * dead; the light keeps its own time regardless, so coming back finds the
   * beam exactly where the notation says it should be.
   */
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setLive(entries[0]?.isIntersecting ?? true),
      { rootMargin: "140px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={host} style={{ position: "absolute", inset: 0 }}>
      <Canvas
        frameloop={live ? "always" : "never"}
        className={className}
        style={{ width: "100%", height: "100%", display: "block" }}
        resize={{
          offsetSize: true,
          scroll: false,
          debounce: { scroll: 0, resize: 40 },
        }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [31, 2.2, 38], fov: 35 }}
        onCreated={({ scene }) => {
          scene.fog = new THREE.FogExp2("#040a12", 0.0075);
          // A frame later, so the first thing faded in is a drawn scene.
          requestAnimationFrame(() => onReady?.());
        }}
      >
        <Rig char={char} colour={colour} />
      </Canvas>
    </div>
  );
}
