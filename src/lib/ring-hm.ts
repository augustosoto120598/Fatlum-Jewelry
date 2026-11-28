import type {
  CatalogOptions,
  HmConfigPayload,
  HmDimensions,
  HmGroove,
  HmQuantity,
  HmRingDraft,
  HmRingType,
  HmStep,
  Locale,
  Profile,
} from "./types";
import { catalogProfileForHm, hmAlloyByCode, hmProfileById, type HmAlloy } from "./hm-catalog";
import {
  arcSagitta,
  defaultMoulding,
  edgeHeight,
  maxInnerSag,
  maxOuterSag,
  profileKind,
  radiusForSagitta,
  ringWeightG,
} from "./hm-section";

export const HM_STEPS: HmStep[] = ["profil", "legierung", "abmessung", "nut", "summary"];
export const HM_MAX_GROOVES = 3;
export const HM_DEFAULT_ALLOY = "108-585";

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function hmProfileCode(profileId: number) {
  return hmProfileById(profileId)?.catalog_code;
}

function defaultDimensions(profileId: number, profile: Profile | undefined, size = 54): HmDimensions {
  const width = profile ? round1((profile.min_width_mm + profile.max_width_mm) / 2) : 4;
  const wall = profile ? round1((profile.min_height_mm + profile.max_height_mm) / 2) : 1.6;
  const moulding = defaultMoulding(hmProfileCode(profileId), width, wall);
  return {
    width_mm: width,
    wall_mm: wall,
    size_mm: size,
    radius_outer_mm: round2(moulding.radius_outer_mm),
    radius_inner_mm: round2(moulding.radius_inner_mm),
    side_wall_mm: round2(moulding.side_wall_mm),
    corner_outer_mm: round1(Math.min(0.3, width * 0.08)),
    corner_inner_mm: round1(Math.min(0.3, wall * 0.15)),
  };
}

export function defaultHmRing(profileId = 0, options: CatalogOptions, size = 54): HmRingDraft {
  const profile = catalogProfileForHm(profileId, options);
  return {
    profile_id: profileId,
    alloy_code: HM_DEFAULT_ALLOY,
    dimensions: defaultDimensions(profileId, profile, size),
    grooves: [],
  };
}

export function defaultHmConfig(options: CatalogOptions, ringType: HmRingType = "profilring", quantity: HmQuantity = "single"): HmConfigPayload {
  const profileId = ringType === "sinterring" ? 5 : 0;
  const r1 = defaultHmRing(profileId, options, 54);
  const r2 = defaultHmRing(profileId, options, 52);
  return { version: 1, ring_type: ringType, quantity, rings: [r1, r2] };
}

/** Switch profile and reset the moulding to that profile's defaults. Keeps alloy, size and grooves. */
export function applyHmProfile(ring: HmRingDraft, profileId: number, options: CatalogOptions): HmRingDraft {
  const prof = catalogProfileForHm(profileId, options);
  const fresh = defaultDimensions(profileId, prof, ring.dimensions.size_mm);
  const width = prof ? round1(clamp(ring.dimensions.width_mm, prof.min_width_mm, prof.max_width_mm)) : fresh.width_mm;
  const wall = prof ? round1(clamp(ring.dimensions.wall_mm, prof.min_height_mm, prof.max_height_mm)) : fresh.wall_mm;
  const moulding = defaultMoulding(hmProfileCode(profileId), width, wall);
  return {
    ...ring,
    profile_id: profileId,
    dimensions: {
      ...fresh,
      width_mm: width,
      wall_mm: wall,
      radius_outer_mm: round2(moulding.radius_outer_mm),
      radius_inner_mm: round2(moulding.radius_inner_mm),
      side_wall_mm: round2(moulding.side_wall_mm),
    },
    grooves: prof?.allows_groove ? ring.grooves : [],
  };
}

/**
 * Update one dimension. Outer radius and side wall are linked on domed profiles:
 * editing one recomputes the other, like a CAD form.
 */
export function patchHmDimension(ring: HmRingDraft, key: keyof HmDimensions, value: number): HmRingDraft {
  if (!Number.isFinite(value)) return ring;
  const code = hmProfileCode(ring.profile_id);
  const kind = profileKind(code);
  const d = { ...ring.dimensions, [key]: value };
  const half = d.width_mm / 2;
  if (key === "side_wall_mm" && kind.dome) {
    const sag = clamp(d.wall_mm - value, 0, maxOuterSag(d.wall_mm));
    d.radius_outer_mm = round2(radiusForSagitta(sag, half));
  }
  return { ...ring, dimensions: d };
}

function normalizeGroove(raw: unknown): HmGroove | null {
  if (!raw || typeof raw !== "object") return null;
  const g = raw as Partial<HmGroove>;
  if (g.code !== "u" && g.code !== "v") return null;
  return {
    code: g.code,
    position_mm: Number(g.position_mm) || 0,
    width_mm: Number(g.width_mm) || 0.6,
    depth_mm: Number(g.depth_mm) || 0.25,
  };
}

type LegacyRing = Partial<HmRingDraft> & {
  groove?: string;
  groove_position_mm?: number;
  groove_width_mm?: number;
  groove_depth_mm?: number;
};

/** Accepts the current grooves array and the older single-groove fields. */
function groovesOf(raw: LegacyRing): HmGroove[] {
  if (Array.isArray(raw.grooves)) {
    return raw.grooves.map(normalizeGroove).filter((g): g is HmGroove => g !== null);
  }
  if (raw.groove === "u" || raw.groove === "v") {
    const width = Number(raw.groove_width_mm) || 0.6;
    return [{
      code: raw.groove,
      position_mm: (Number(raw.groove_position_mm) || 0) + width / 2,
      width_mm: width,
      depth_mm: Number(raw.groove_depth_mm) || 0.25,
    }];
  }
  return [];
}

export function newHmGroove(ring: HmRingDraft, code: HmGroove["code"] = "u"): HmGroove {
  const width = ring.dimensions.width_mm;
  const taken = ring.grooves.map((g) => g.position_mm);
  const slots = [0.5, 0.3, 0.7, 0.2, 0.8].map((f) => round1(width * f));
  const position = slots.find((p) => taken.every((t) => Math.abs(t - p) > 0.8)) ?? round1(width / 2);
  return { code, position_mm: position, width_mm: 0.6, depth_mm: round1(Math.min(0.3, ring.dimensions.wall_mm * 0.25)) };
}

export function clampHmRing(draft: HmRingDraft, options: CatalogOptions, ringType: HmRingType): HmRingDraft {
  const ref = hmProfileById(draft.profile_id);
  let profileId = draft.profile_id;
  if (!ref || (ringType === "sinterring" && !ref.sinterring)) {
    profileId = ringType === "sinterring" ? 5 : 0;
  }
  const prof = catalogProfileForHm(profileId, options) ?? options.profiles[0];
  const code = hmProfileCode(profileId);
  const kind = profileKind(code);
  const alloy = hmAlloyByCode(draft.alloy_code)?.selectable ? draft.alloy_code : HM_DEFAULT_ALLOY;
  const d = draft.dimensions;
  const width = round1(clamp(d.width_mm, prof?.min_width_mm ?? 2, prof?.max_width_mm ?? 8));
  const wall = round1(clamp(d.wall_mm, prof?.min_height_mm ?? 1.2, prof?.max_height_mm ?? 2.8));
  const half = width / 2;
  const size = clamp(Math.round(d.size_mm), 44, 74);

  let radiusOuter = 0;
  if (kind.dome && d.radius_outer_mm > 0) {
    const sag = Math.min(maxOuterSag(wall), arcSagitta(Math.max(d.radius_outer_mm, half), half));
    radiusOuter = round2(Math.max(radiusForSagitta(sag, half), half));
  }
  let radiusInner = 0;
  if (kind.innerCurve && d.radius_inner_mm > 0) {
    const sag = Math.min(maxInnerSag(wall), arcSagitta(Math.max(d.radius_inner_mm, half), half));
    radiusInner = round2(Math.max(radiusForSagitta(sag, half), half));
  }

  const dimensions: HmDimensions = {
    width_mm: width,
    wall_mm: wall,
    size_mm: size,
    radius_outer_mm: radiusOuter,
    radius_inner_mm: radiusInner,
    side_wall_mm: round2(edgeHeight(code, width, wall, radiusOuter)),
    corner_outer_mm: round1(clamp(d.corner_outer_mm, 0, Math.min(half, wall) * 0.9)),
    corner_inner_mm: round1(clamp(d.corner_inner_mm, 0, Math.min(half, wall * 0.6))),
  };

  const grooves = prof?.allows_groove
    ? groovesOf(draft as LegacyRing).slice(0, HM_MAX_GROOVES).map((g) => {
        const gw = round1(clamp(g.width_mm, 0.2, Math.max(0.3, Math.min(3, width - 0.4))));
        const gd = round1(clamp(g.depth_mm, 0.1, Math.max(0.15, wall * 0.6)));
        const pos = round1(clamp(g.position_mm, gw / 2, Math.max(gw / 2, width - gw / 2)));
        return { code: g.code, position_mm: pos, width_mm: gw, depth_mm: gd };
      })
    : [];

  return { profile_id: profileId, alloy_code: alloy, dimensions, grooves };
}

export function clampHmConfig(payload: HmConfigPayload, options: CatalogOptions): HmConfigPayload {
  const ringType = payload.ring_type === "sinterring" ? "sinterring" : "profilring";
  const quantity = payload.quantity === "pair" ? "pair" : "single";
  const rings: [HmRingDraft, HmRingDraft] = [
    clampHmRing(payload.rings[0], options, ringType),
    clampHmRing(payload.rings[1], options, ringType),
  ];
  return { version: 1, ring_type: ringType, quantity, rings };
}

export function estimateHmWeight(ring: HmRingDraft): number | null {
  const alloy = hmAlloyByCode(ring.alloy_code);
  if (!alloy) return null;
  return round2(ringWeightG(ring, hmProfileCode(ring.profile_id), alloy.density));
}

export function grooveLabel(code: HmGroove["code"], locale: Locale): string {
  switch (code) {
    case "u":
      return locale === "de" ? "U-Nut" : "U groove";
    case "v":
      return locale === "de" ? "V-Nut" : "V groove";
    default: {
      const never: never = code;
      return never;
    }
  }
}

function alloyLabel(alloy: HmAlloy | undefined, locale: Locale): string {
  if (!alloy) return "";
  const color = locale === "de" ? alloy.color_de : alloy.color_en;
  return `${alloy.code} ${color}`;
}

function describeGrooves(grooves: HmGroove[], locale: Locale) {
  if (!grooves.length) return locale === "de" ? "keine Nut" : "no groove";
  return grooves
    .map((g, i) =>
      locale === "de"
        ? `Nut ${i + 1}: ${grooveLabel(g.code, locale)} Position ${g.position_mm} mm, Breite ${g.width_mm} mm, Tiefe ${g.depth_mm} mm`
        : `Groove ${i + 1}: ${grooveLabel(g.code, locale)} position ${g.position_mm} mm, width ${g.width_mm} mm, depth ${g.depth_mm} mm`,
    )
    .join("; ");
}

export function describeHmRing(ring: HmRingDraft, options: CatalogOptions, locale: Locale, index?: number): string {
  const prof = catalogProfileForHm(ring.profile_id, options);
  const alloy = hmAlloyByCode(ring.alloy_code);
  const profileName = prof ? (locale === "de" ? prof.name_de : prof.name_en) : `Profil ${ring.profile_id}`;
  const prefix = index ? `Ring ${index}: ` : "";
  const d = ring.dimensions;
  const weight = estimateHmWeight(ring);
  const weightText = weight === null ? "" : locale === "de" ? `, ca. ${weight} g` : `, approx. ${weight} g`;
  const base = locale === "de"
    ? `${prefix}${profileName} (${ring.profile_id}), ${alloyLabel(alloy, locale)}, Breite ${d.width_mm} mm, Wand ${d.wall_mm} mm, Größe ${d.size_mm}${weightText}`
    : `${prefix}${profileName} (${ring.profile_id}), ${alloyLabel(alloy, locale)}, width ${d.width_mm} mm, wall ${d.wall_mm} mm, size ${d.size_mm}${weightText}`;
  const extra = locale === "de"
    ? `; R außen ${d.radius_outer_mm} mm, R innen ${d.radius_inner_mm} mm, Seitenwand ${d.side_wall_mm} mm, Ecken außen ${d.corner_outer_mm} mm, innen ${d.corner_inner_mm} mm`
    : `; R outer ${d.radius_outer_mm} mm, R inner ${d.radius_inner_mm} mm, side wall ${d.side_wall_mm} mm, corners outer ${d.corner_outer_mm} mm, inner ${d.corner_inner_mm} mm`;
  return `${base}${extra}; ${describeGrooves(ring.grooves, locale)}`;
}

export function describeHmConfig(payload: HmConfigPayload, options: CatalogOptions, locale: Locale): string {
  const typeDe = payload.ring_type === "sinterring" ? "Sinterring" : "Profilring";
  const typeEn = payload.ring_type === "sinterring" ? "Sinter ring" : "Profile ring";
  const qtyDe = payload.quantity === "pair" ? "Paarring" : "Einzelring";
  const qtyEn = payload.quantity === "pair" ? "Pair" : "Single ring";
  const head = locale === "de" ? `${typeDe}, ${qtyDe}` : `${typeEn}, ${qtyEn}`;
  const used = payload.quantity === "pair" ? [1, 2] as const : [1] as const;
  const body = used.map((n) => describeHmRing(payload.rings[n - 1], options, locale, n)).join(" · ");
  return `${head} · ${body}`;
}

export function configTitles(payload: HmConfigPayload, options: CatalogOptions, locale: Locale) {
  const typeDe = payload.ring_type === "sinterring" ? "Sinterring" : "Profilring";
  const typeEn = payload.ring_type === "sinterring" ? "Sinter ring" : "Profile ring";
  const qtyDe = payload.quantity === "pair" ? "Paarring" : "Einzelring";
  const qtyEn = payload.quantity === "pair" ? "Wedding pair" : "Single ring";
  return {
    name_de: `${typeDe} · ${qtyDe}`,
    name_en: `${typeEn} · ${qtyEn}`,
    detail_de: describeHmConfig(payload, options, "de"),
    detail_en: describeHmConfig(payload, options, "en"),
    sku: payload.ring_type === "sinterring" ? "FJ-HM-SINTER" : "FJ-HM-PROFIL",
  };
}

function isHmDimensions(v: unknown): v is HmDimensions {
  if (!v || typeof v !== "object") return false;
  const d = v as HmDimensions;
  return typeof d.width_mm === "number" && typeof d.wall_mm === "number" && typeof d.size_mm === "number";
}

function isHmRingDraft(v: unknown): v is HmRingDraft {
  if (!v || typeof v !== "object") return false;
  const r = v as HmRingDraft;
  return typeof r.profile_id === "number" && typeof r.alloy_code === "string" && isHmDimensions(r.dimensions);
}

function normalizeRing(ring: HmRingDraft): HmRingDraft {
  return { ...ring, grooves: groovesOf(ring as LegacyRing) };
}

export function parseHmConfigPayload(value: unknown, options: CatalogOptions): HmConfigPayload | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Partial<HmConfigPayload>;
  const ringType = row.ring_type === "sinterring" ? "sinterring" : "profilring";
  const quantity = row.quantity === "pair" ? "pair" : "single";
  if (!Array.isArray(row.rings) || row.rings.length < 1) return null;
  const r0 = isHmRingDraft(row.rings[0]) ? normalizeRing(row.rings[0]) : null;
  const r1 = isHmRingDraft(row.rings[1]) ? normalizeRing(row.rings[1]) : r0;
  if (!r0 || !r1) return null;
  return clampHmConfig({ version: 1, ring_type: ringType, quantity, rings: [r0, r1] }, options);
}

export function hmRowsForMail(payload: Record<string, unknown>, _locale: Locale): [string, string][] {
  const parsed = payload as Partial<HmConfigPayload>;
  if (parsed.version !== 1 || !Array.isArray(parsed.rings)) {
    return [];
  }
  const ringType = parsed.ring_type === "sinterring" ? "Sinterring / Sinter ring" : "Profilring / Profile ring";
  const qty = parsed.quantity === "pair" ? "Paarring / Pair" : "Einzelring / Single";
  const rows: [string, string][] = [
    ["Ringart / Type", ringType],
    ["Anzahl / Quantity", qty],
  ];
  parsed.rings.slice(0, parsed.quantity === "pair" ? 2 : 1).forEach((raw, i) => {
    if (!isHmRingDraft(raw)) return;
    const ring = normalizeRing(raw);
    const n = i + 1;
    const alloy = hmAlloyByCode(ring.alloy_code);
    const prof = hmProfileById(ring.profile_id);
    const weight = estimateHmWeight(ring);
    rows.push(
      [`Ring ${n} Profil / Profile`, `${ring.profile_id}${prof ? ` (${prof.catalog_code})` : ""}`],
      [`Ring ${n} Legierung / Alloy`, alloy ? `${alloy.code} ${alloy.color_de} / ${alloy.color_en}` : ring.alloy_code],
      [`Ring ${n} Breite / Width`, `${ring.dimensions.width_mm} mm`],
      [`Ring ${n} Wandstärke / Wall`, `${ring.dimensions.wall_mm} mm`],
      [`Ring ${n} Größe / Size`, `${ring.dimensions.size_mm} mm`],
      [`Ring ${n} R außen / R outer`, `${ring.dimensions.radius_outer_mm} mm`],
      [`Ring ${n} R innen / R inner`, `${ring.dimensions.radius_inner_mm} mm`],
      [`Ring ${n} Seitenwand / Side wall`, `${ring.dimensions.side_wall_mm} mm`],
      [`Ring ${n} Ecken außen / Corner outer`, `${ring.dimensions.corner_outer_mm} mm`],
      [`Ring ${n} Ecken innen / Corner inner`, `${ring.dimensions.corner_inner_mm} mm`],
    );
    if (!ring.grooves.length) rows.push([`Ring ${n} Nut / Groove`, "Keine / None"]);
    ring.grooves.forEach((g, gi) => {
      rows.push([
        `Ring ${n} Nut ${gi + 1} / Groove ${gi + 1}`,
        `${g.code.toUpperCase()} · Position ${g.position_mm} mm · ${g.width_mm} × ${g.depth_mm} mm`,
      ]);
    });
    if (weight !== null) rows.push([`Ring ${n} Gewicht ca. / Weight approx.`, `${weight} g`]);
  });
  if (typeof payload.summary_de === "string") rows.push(["Zusammenfassung DE", payload.summary_de]);
  if (typeof payload.summary_en === "string") rows.push(["Summary EN", payload.summary_en]);
  return rows;
}
