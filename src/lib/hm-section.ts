import type { HmRingDraft } from "./types";

type ProfileKind = {
  /** Outer face is a circular arc driven by the outer moulding radius. */
  dome: boolean;
  /** Inner face is a circular arc driven by the inner moulding radius. */
  innerCurve: boolean;
  defaultOuterSag: number;
  defaultInnerSag: number;
  /** Outer height as a fraction of the wall, t from 0 to 1 across the width. */
  outer?: (t: number) => number;
  /** Lift of the inner face as a fraction of the wall. */
  inner?: (t: number) => number;
};

const tri = (t: number) => 1 - Math.abs(2 * t - 1);
const round = (t: number) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));

const KINDS: Record<string, ProfileKind> = {
  planlinie: { dome: false, innerCurve: false, defaultOuterSag: 0, defaultInnerSag: 0 },
  hofband: { dome: true, innerCurve: false, defaultOuterSag: 0.3, defaultInnerSag: 0 },
  woelbling: { dome: true, innerCurve: false, defaultOuterSag: 0.55, defaultInnerSag: 0 },
  innenbogen: { dome: false, innerCurve: true, defaultOuterSag: 0, defaultInnerSag: 0.35 },
  doppelbogen: { dome: true, innerCurve: true, defaultOuterSag: 0.4, defaultInnerSag: 0.25 },
  komfort: { dome: true, innerCurve: true, defaultOuterSag: 0.55, defaultInnerSag: 0.3 },
  halbmond: { dome: true, innerCurve: false, defaultOuterSag: 0.85, defaultInnerSag: 0 },
  innenrund: { dome: false, innerCurve: true, defaultOuterSag: 0, defaultInnerSag: 0.55 },
  dachfirst: { dome: false, innerCurve: false, defaultOuterSag: 0, defaultInnerSag: 0, outer: (t) => 0.25 + 0.75 * tri(t) },
  facette: {
    dome: false,
    innerCurve: false,
    defaultOuterSag: 0,
    defaultInnerSag: 0,
    outer: (t) => {
      const e = Math.min(t, 1 - t);
      return e >= 0.2 ? 1 : 0.6 + 0.4 * (e / 0.2);
    },
  },
  schraege: { dome: false, innerCurve: false, defaultOuterSag: 0, defaultInnerSag: 0, outer: (t) => 0.55 + 0.45 * t },
  keilband: { dome: false, innerCurve: false, defaultOuterSag: 0, defaultInnerSag: 0, inner: (t) => 0.45 * Math.abs(2 * t - 1) },
  weichkante: { dome: false, innerCurve: false, defaultOuterSag: 0, defaultInnerSag: 0 },
  bombe: { dome: true, innerCurve: false, defaultOuterSag: 0.5, defaultInnerSag: 0 },
  konkav: { dome: false, innerCurve: false, defaultOuterSag: 0, defaultInnerSag: 0, outer: (t) => 1 - 0.25 * Math.sin(Math.PI * t) },
  dprofil: { dome: true, innerCurve: false, defaultOuterSag: 0.5, defaultInnerSag: 0 },
  messerkante: { dome: false, innerCurve: false, defaultOuterSag: 0, defaultInnerSag: 0, outer: (t) => 0.2 + 0.8 * tri(t) ** 1.3 },
  stufe: { dome: false, innerCurve: false, defaultOuterSag: 0, defaultInnerSag: 0, outer: (t) => (t < 0.35 ? 0.6 : 1) },
  rohr: { dome: false, innerCurve: false, defaultOuterSag: 0, defaultInnerSag: 0, outer: (t) => 0.5 + 0.5 * round(t), inner: (t) => 0.5 - 0.5 * round(t) },
};

const FALLBACK = KINDS.planlinie!;

export function profileKind(code: string | undefined): ProfileKind {
  return (code && KINDS[code]) || FALLBACK;
}

/** Sagitta of a circular arc with radius r over half-width half. 0 means flat. */
export function arcSagitta(r: number, half: number) {
  if (!(r > 0)) return 0;
  const radius = Math.max(r, half);
  return radius - Math.sqrt(Math.max(0, radius * radius - half * half));
}

/** Arc radius that produces sagitta s over half-width half. 0 means flat. */
export function radiusForSagitta(s: number, half: number) {
  if (!(s > 0.005)) return 0;
  return (s * s + half * half) / (2 * s);
}

/** Largest outer sagitta that still leaves a usable side wall. */
export function maxOuterSag(wall: number) {
  return Math.max(0, wall - 0.3);
}

export function maxInnerSag(wall: number) {
  return Math.max(0, wall * 0.6);
}

export function defaultMoulding(code: string | undefined, width: number, wall: number) {
  const kind = profileKind(code);
  const half = width / 2;
  const outerSag = Math.min(maxOuterSag(wall), kind.defaultOuterSag * wall);
  const innerSag = Math.min(maxInnerSag(wall), kind.defaultInnerSag * wall);
  const radius_outer_mm = kind.dome ? radiusForSagitta(outerSag, half) : 0;
  const radius_inner_mm = kind.innerCurve ? radiusForSagitta(innerSag, half) : 0;
  return {
    radius_outer_mm,
    radius_inner_mm,
    side_wall_mm: edgeHeight(code, width, wall, radius_outer_mm),
  };
}

/** Outer height at the band edge, before corner rounding. */
export function edgeHeight(code: string | undefined, width: number, wall: number, radiusOuter: number) {
  const kind = profileKind(code);
  if (kind.dome) return wall - Math.min(maxOuterSag(wall), arcSagitta(radiusOuter, width / 2));
  return wall * (kind.outer ? Math.min(kind.outer(0), kind.outer(1)) : 1);
}

export type SectionSample = { y: number; outer: number; inner: number };

function cornerDrop(d: number, r: number) {
  if (!(r > 0) || d >= r) return 0;
  return r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2));
}

/**
 * Cross-section across the band width. y runs from -width/2 to width/2.
 * outer and inner are heights in mm above the finger-side radius.
 */
export function sectionSamples(ring: HmRingDraft, code: string | undefined, n = 160): SectionSample[] {
  const kind = profileKind(code);
  const d = ring.dimensions;
  const w = d.width_mm;
  const half = w / 2;
  const wall = d.wall_mm;
  const ro = d.radius_outer_mm > 0 ? Math.max(d.radius_outer_mm, half) : 0;
  const ri = d.radius_inner_mm > 0 ? Math.max(d.radius_inner_mm, half) : 0;
  const outerSag = Math.min(maxOuterSag(wall), arcSagitta(ro, half));
  const innerSag = Math.min(maxInnerSag(wall), arcSagitta(ri, half));
  const co = Math.min(d.corner_outer_mm, half * 0.95, wall * 0.95);
  const ci = Math.min(d.corner_inner_mm, half * 0.95, wall * 0.6);
  const out: SectionSample[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const y = -half + w * t;
    let outer: number;
    if (kind.dome && ro > 0) {
      const ro2 = ro * ro;
      outer = wall - outerSag + (Math.sqrt(Math.max(0, ro2 - y * y)) - Math.sqrt(Math.max(0, ro2 - half * half)));
    } else {
      outer = wall * (kind.outer ? kind.outer(t) : 1);
    }
    let inner: number;
    if (kind.innerCurve && ri > 0) {
      inner = innerSag - (Math.sqrt(Math.max(0, ri * ri - y * y)) - Math.sqrt(Math.max(0, ri * ri - half * half)));
    } else {
      inner = wall * (kind.inner ? kind.inner(t) : 0);
    }
    const edge = Math.min(t, 1 - t) * w;
    outer -= cornerDrop(edge, co);
    inner += cornerDrop(edge, ci);
    let cut = 0;
    const fromLeft = y + half;
    for (const groove of ring.grooves) {
      const hw = groove.width_mm / 2;
      const dx = Math.abs(fromLeft - groove.position_mm);
      if (dx >= hw || hw <= 0) continue;
      const k = dx / hw;
      const depth = groove.code === "u" ? groove.depth_mm * Math.sqrt(1 - k * k) : groove.depth_mm * (1 - k);
      cut = Math.max(cut, depth);
    }
    outer -= cut;
    const minThickness = Math.min(0.15, wall * 0.1);
    if (outer - inner < minThickness) inner = Math.max(0, outer - minThickness);
    out.push({ y, outer: Math.max(outer, minThickness), inner: Math.max(0, inner) });
  }
  return out;
}

export function innerRadiusMm(ring: HmRingDraft) {
  return ring.dimensions.size_mm / (2 * Math.PI);
}

/** Volume in mm³, by Pappus over thin slices of the cross-section. */
export function ringVolumeMm3(ring: HmRingDraft, code: string | undefined) {
  const samples = sectionSamples(ring, code, 240);
  const base = innerRadiusMm(ring);
  let volume = 0;
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1]!;
    const b = samples[i]!;
    const dy = b.y - a.y;
    const thick = ((a.outer - a.inner) + (b.outer - b.inner)) / 2;
    const centroid = base + ((a.outer + a.inner) / 2 + (b.outer + b.inner) / 2) / 2;
    volume += 2 * Math.PI * centroid * thick * dy;
  }
  return volume;
}

export function ringWeightG(ring: HmRingDraft, code: string | undefined, density: number) {
  return (ringVolumeMm3(ring, code) / 1000) * density;
}
