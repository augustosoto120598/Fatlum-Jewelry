"use client";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, OrbitControls, useEnvironment } from "@react-three/drei";
import * as THREE from "three";
import { createHmMetalMaterial } from "./hm-material";
import type { HmConfigPayload, HmRingDraft } from "@/lib/types";
import { hmAlloyByCode } from "@/lib/hm-catalog";
import { innerRadiusMm, sectionSamples } from "@/lib/hm-section";
import { hmProfileCode } from "@/lib/ring-hm";

const HDR = "/hdri/studio_strips_v2.hdr";
const RADIAL_SEGMENTS = 320;
/** Profile corners sharper than this keep a hard edge (grooves, flat-band edges). */
const CREASE_COS = Math.cos(THREE.MathUtils.degToRad(32));

type P2 = { r: number; y: number };

function closedOutline(ring: HmRingDraft): P2[] {
  const samples = sectionSamples(ring, hmProfileCode(ring.profile_id), 360);
  const base = innerRadiusMm(ring);
  const pts: P2[] = samples.map((s) => ({ r: base + s.inner, y: s.y }));
  for (let i = samples.length - 1; i >= 0; i--) pts.push({ r: base + samples[i]!.outer, y: samples[i]!.y });
  return pts.filter((p, i) => {
    const q = pts[(i + pts.length - 1) % pts.length]!;
    return Math.hypot(p.r - q.r, p.y - q.y) > 1e-5;
  });
}

/**
 * Revolves the exact cross-section. Each outline segment gets its own vertices so
 * normals stay smooth on curves and crisp at grooves and corners.
 */
function revolveSection(ring: HmRingDraft) {
  const pts = closedOutline(ring);
  const n = pts.length;
  const segNormal = (i: number) => {
    const a = pts[i]!;
    const b = pts[(i + 1) % n]!;
    const dr = b.r - a.r;
    const dy = b.y - a.y;
    const len = Math.hypot(dr, dy) || 1;
    return { r: -dy / len, y: dr / len };
  };
  const normals = pts.map((_, i) => segNormal(i));
  const vertexNormal = (seg: number, end: 0 | 1) => {
    const own = normals[seg]!;
    const other = normals[end === 0 ? (seg + n - 1) % n : (seg + 1) % n]!;
    if (own.r * other.r + own.y * other.y < CREASE_COS) return own;
    const r = own.r + other.r;
    const y = own.y + other.y;
    const len = Math.hypot(r, y) || 1;
    return { r: r / len, y: y / len };
  };

  const cols = RADIAL_SEGMENTS + 1;
  const position = new Float32Array(n * 2 * cols * 3);
  const normal = new Float32Array(n * 2 * cols * 3);
  const index: number[] = [];
  let v = 0;
  for (let s = 0; s < n; s++) {
    const ends = [pts[s]!, pts[(s + 1) % n]!];
    const ns = [vertexNormal(s, 0), vertexNormal(s, 1)];
    const start = v;
    for (let j = 0; j < cols; j++) {
      const phi = (j / RADIAL_SEGMENTS) * Math.PI * 2;
      const sin = Math.sin(phi);
      const cos = Math.cos(phi);
      for (let e = 0; e < 2; e++) {
        const p = ends[e]!;
        const q = ns[e]!;
        position.set([p.r * sin, p.y, p.r * cos], v * 3);
        normal.set([q.r * sin, q.y, q.r * cos], v * 3);
        v++;
      }
    }
    for (let j = 0; j < RADIAL_SEGMENTS; j++) {
      const a = start + j * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      index.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  geo.setIndex(index);
  geo.computeBoundingSphere();
  return geo;
}

export function outerRadiusMm(ring: HmRingDraft) {
  return innerRadiusMm(ring) + ring.dimensions.wall_mm;
}

function BandMesh({
  ring,
  offsetX = 0,
  envMap,
  spin,
}: {
  ring: HmRingDraft;
  offsetX?: number;
  envMap: THREE.Texture;
  spin: MutableRefObject<boolean>;
}) {
  const hex = hmAlloyByCode(ring.alloy_code)?.hex_color ?? "#E0B84A";
  const shapeKey = JSON.stringify({ profile_id: ring.profile_id, alloy_code: "", dimensions: ring.dimensions, grooves: ring.grooves });
  const geo = useMemo(() => revolveSection(JSON.parse(shapeKey) as HmRingDraft), [shapeKey]);
  const mat = useMemo(() => createHmMetalMaterial(hex), [hex]);
  useEffect(() => {
    mat.envMap = envMap;
    mat.needsUpdate = true;
  }, [mat, envMap]);
  useEffect(() => () => geo.dispose(), [geo]);
  useEffect(() => () => mat.dispose(), [mat]);
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current && spin.current) group.current.rotation.y += delta * 0.18;
  });

  return (
    <group position={[offsetX, 0, 0]}>
      <group ref={group} rotation={[0.42, 0.5, 0]}>
        <mesh geometry={geo} material={mat} rotation={[Math.PI / 2, 0, 0]} />
      </group>
    </group>
  );
}

const VIEW_DIRECTION = new THREE.Vector3(10, 7, 18).normalize();

function FitCamera({ halfWidth, halfHeight, onInteract }: { halfWidth: number; halfHeight: number; onInteract: () => void }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const distance = useMemo(() => {
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov ?? 32) / 2);
    return Math.max(halfHeight / tan, halfWidth / (tan * aspect)) * 1.12;
  }, [camera, halfWidth, halfHeight, aspect]);
  useEffect(() => {
    camera.position.copy(VIEW_DIRECTION).multiplyScalar(distance);
    camera.lookAt(0, 0, 0);
  }, [camera, distance]);
  return (
    <OrbitControls
      enablePan={false}
      minPolarAngle={Math.PI * 0.08}
      maxPolarAngle={Math.PI * 0.92}
      minDistance={distance * 0.3}
      maxDistance={distance * 1.8}
      onStart={onInteract}
    />
  );
}

function SceneContent({ config, activeIndex }: { config: HmConfigPayload; activeIndex: 0 | 1 }) {
  const envMap = useEnvironment({ files: HDR });
  const spin = useRef(true);
  const rings = config.quantity === "pair" ? config.rings : [config.rings[activeIndex]];
  const radii = rings.map(outerRadiusMm);
  const gap = 0.8;
  const offsets = rings.length === 2 ? [-(radii[0]! + gap / 2), radii[1]! + gap / 2] : [0];
  const halfWidth = rings.length === 2 ? radii[0]! + radii[1]! + gap / 2 : radii[0]!;
  const halfHeight = Math.max(...radii);

  return (
    <>
      <color attach="background" args={["#f3f0ea"]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[8, 12, 10]} intensity={1.1} />
      <directionalLight position={[-10, -4, 6]} intensity={0.35} />
      <Environment files={HDR} />
      {rings.map((ring, i) => (
        <BandMesh key={i} ring={ring} offsetX={offsets[i] ?? 0} envMap={envMap} spin={spin} />
      ))}
      <FitCamera halfWidth={halfWidth} halfHeight={halfHeight} onInteract={() => (spin.current = false)} />
    </>
  );
}

export function BandRingScene({ config, activeIndex }: { config: HmConfigPayload; activeIndex: 0 | 1 }) {
  return <SceneContent key={config.quantity} config={config} activeIndex={config.quantity === "pair" ? activeIndex : 0} />;
}
