import raw from "../../data/hm-catalog.json";
import type { CatalogOptions, Profile } from "./types";

export type HmProfileRef = {
  id: number;
  catalog_code: string;
  profilring: boolean;
  sinterring: boolean;
};

export type HmAlloy = {
  code: string;
  group_de: string;
  group_en: string;
  color_de: string;
  color_en: string;
  hex_color: string;
  au: number;
  ag: number;
  pd: number;
  pt: number;
  density: number;
  melt_from: number;
  melt_to: number;
  hardness_hv: number;
  selectable: boolean;
};

export type HmCatalog = {
  profiles: HmProfileRef[];
  alloys: HmAlloy[];
};

const catalog = raw as HmCatalog;

export function getHmCatalog(): HmCatalog {
  return catalog;
}

export function selectableAlloys(list = catalog.alloys): HmAlloy[] {
  return list.filter((a) => a.selectable);
}

export function hmProfileById(id: number): HmProfileRef | undefined {
  return catalog.profiles.find((p) => p.id === id);
}

export function hmAlloyByCode(code: string): HmAlloy | undefined {
  return catalog.alloys.find((a) => a.code === code);
}

export function catalogProfileForHm(id: number, options: CatalogOptions): Profile | undefined {
  const ref = hmProfileById(id);
  if (!ref) return undefined;
  return options.profiles.find((p) => p.code === ref.catalog_code);
}

export function profilesForRingType(ringType: "profilring" | "sinterring"): HmProfileRef[] {
  const key = ringType === "profilring" ? "profilring" : "sinterring";
  return catalog.profiles.filter((p) => p[key]);
}