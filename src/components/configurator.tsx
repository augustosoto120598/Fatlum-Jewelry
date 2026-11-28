"use client";
import Link from "next/link";
import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { useCart } from "./cart";
import { EnquiryForm } from "./enquiry-form";
import { ProfileMark, type PreviewRing } from "./glyphs";
import { BandRingStage } from "./ring/band-stage";
import { HmSectionView } from "./ring/hm-section-view";
import { catalogProfileForHm, getHmCatalog, hmAlloyByCode, profilesForRingType, selectableAlloys } from "@/lib/hm-catalog";
import { profileKind } from "@/lib/hm-section";
import { dict } from "@/lib/i18n";
import {
  HM_MAX_GROOVES,
  applyHmProfile,
  clampHmConfig,
  clampHmRing,
  configTitles,
  defaultHmConfig,
  describeHmConfig,
  estimateHmWeight,
  grooveLabel,
  hmProfileCode,
  newHmGroove,
  parseHmConfigPayload,
  patchHmDimension,
} from "@/lib/ring-hm";
import type { CatalogOptions, HmConfigPayload, HmGroove, HmQuantity, HmRingDraft, HmRingType, HmTemplate, Locale } from "@/lib/types";

type StudioStep = "typ" | "profil" | "legierung" | "abmessung" | "nut" | "detail";
type ConfigCopy = ReturnType<typeof dict>["config"];

const STEP_ORDER: StudioStep[] = ["typ", "profil", "legierung", "abmessung", "nut", "detail"];
const TEMPLATE_KEY = "fatlum-hm-templates-v1";

const choice = (on: boolean) =>
  `min-h-11 border px-3 text-left text-sm transition-colors ${on ? "border-ink bg-ink text-ivory" : "border-line bg-white text-ink hover:border-ink"}`;

const fmt = (n: number, l: Locale) => n.toLocaleString(l === "de" ? "de-DE" : "en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Measure({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  id,
  hint,
  disabled = false,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (n: number) => void;
  id: string;
  hint?: string;
  disabled?: boolean;
}) {
  const [text, setText] = useState(String(value));
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!focused) setText(String(value));
  }, [value, focused]);
  const commit = () => {
    const n = Number(text.replace(",", "."));
    if (!Number.isFinite(n)) return setText(String(value));
    const next = Math.min(max, Math.max(min, n));
    onChange(next);
    setText(String(next));
  };
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-[11px] uppercase tracking-[0.14em] text-metal">
        {label}
      </label>
      <div className={`flex min-h-11 items-center border border-line ${disabled ? "bg-paper" : "bg-white"}`}>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={text}
          disabled={disabled}
          onChange={(e) => {
            setText(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value !== "" && Number.isFinite(n) && n >= min && n <= max) onChange(n);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            commit();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
          }}
          className="min-h-11 w-full bg-transparent px-3 text-sm text-ink outline-none disabled:text-stone"
        />
        <span className="pr-3 text-[11px] uppercase tracking-[0.12em] text-stone">{unit}</span>
      </div>
      {hint ? <span className="text-[11px] text-stone">{hint}</span> : null}
    </div>
  );
}

function toPreview(ring: HmRingDraft, options: CatalogOptions): PreviewRing {
  const prof = catalogProfileForHm(ring.profile_id, options);
  const alloy = hmAlloyByCode(ring.alloy_code);
  const first = ring.grooves[0];
  return {
    hex: alloy?.hex_color ?? "#E0B84A",
    width_mm: ring.dimensions.width_mm,
    height_mm: ring.dimensions.wall_mm,
    finish: "polish",
    profile: prof?.code ?? "planlinie",
    stoneCode: "none",
    stoneCount: 0,
    stoneSize: 0,
    groove: first ? first.code : "none",
    engraving: "",
    fontFamily: "Georgia, serif",
    fontVariant: "serif",
  };
}

function readTemplates(): HmTemplate[] {
  try {
    const raw = window.localStorage.getItem(TEMPLATE_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? (list as HmTemplate[]).filter((row) => row && typeof row.id === "string" && row.payload) : [];
  } catch {
    return [];
  }
}

function writeTemplates(list: HmTemplate[]) {
  try {
    window.localStorage.setItem(TEMPLATE_KEY, JSON.stringify(list));
  } catch {
    /* storage full or blocked: templates stay in memory for this visit */
  }
}

export function Configurator({ l, options }: { l: Locale; options: CatalogOptions }) {
  const t = dict(l).config;
  const copy = dict(l);
  const { add } = useCart();
  const [config, setConfig] = useState<HmConfigPayload>(() => defaultHmConfig(options));
  const [step, setStep] = useState<StudioStep>("typ");
  const [configured, setConfigured] = useState(false);
  const [active, setActive] = useState<0 | 1>(0);
  const [added, setAdded] = useState(false);
  const [alloyInfo, setAlloyInfo] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [templates, setTemplates] = useState<HmTemplate[]>([]);
  const [templateName, setTemplateName] = useState("");
  const uid = useId();
  const alloys = useMemo(() => selectableAlloys(), []);
  const profiles = useMemo(() => profilesForRingType(config.ring_type), [config.ring_type]);
  const groups = useMemo(() => [...new Set(alloys.map((a) => (l === "de" ? a.group_de : a.group_en)))], [alloys, l]);
  const safe = useMemo(() => clampHmConfig(config, options), [config, options]);

  useEffect(() => setTemplates(readTemplates()), []);

  const writeRing = (next: HmRingDraft, which: 0 | 1) => {
    setAdded(false);
    setConfig((prev) => {
      const rings = [...prev.rings] as [HmRingDraft, HmRingDraft];
      rings[which] = clampHmRing(next, options, prev.ring_type);
      return clampHmConfig({ ...prev, rings }, options);
    });
  };

  const setRingType = (ring_type: HmRingType) => {
    setAdded(false);
    setConfig((prev) => clampHmConfig({ ...prev, ring_type }, options));
  };

  const setQuantity = (quantity: HmQuantity) => {
    setAdded(false);
    setConfig((prev) => clampHmConfig({ ...prev, quantity }, options));
    if (quantity === "single") setActive(0);
  };

  const pair = config.quantity === "pair";
  const tabs: { id: StudioStep; label: string }[] = [
    { id: "typ", label: t.typeQty },
    { id: "profil", label: t.steps.profil },
    { id: "legierung", label: t.steps.legierung },
    { id: "abmessung", label: t.steps.abmessung },
    { id: "nut", label: t.steps.nut },
    { id: "detail", label: t.detail },
  ];
  const stepIndex = STEP_ORDER.indexOf(step);

  const openStep = (id: StudioStep) => {
    if (id !== "typ") setConfigured(true);
    setStep(id);
  };

  const addToRequest = () => {
    const names = configTitles(safe, options, l);
    add({
      key: crypto.randomUUID(),
      kind: "configuration",
      qty: 1,
      sku: names.sku,
      name_de: names.name_de,
      name_en: names.name_en,
      detail_de: names.detail_de,
      detail_en: names.detail_en,
      payload: safe,
    });
    setAdded(true);
  };

  const resetConfig = () => {
    if (configured && !window.confirm(t.newConfigConfirm)) return;
    setConfig(defaultHmConfig(options));
    setStep("typ");
    setConfigured(false);
    setActive(0);
    setAdded(false);
  };

  const saveTemplate = () => {
    const name = templateName.trim() || t.templateDefault(templates.length + 1);
    const next = [{ id: crypto.randomUUID(), name, created_at: new Date().toISOString(), payload: safe }, ...templates];
    setTemplates(next);
    writeTemplates(next);
    setTemplateName("");
  };

  const openTemplate = (template: HmTemplate) => {
    const parsed = parseHmConfigPayload(template.payload, options);
    if (!parsed) return;
    setConfig(parsed);
    setConfigured(true);
    setActive(0);
    setAdded(false);
    setStep("detail");
    setTemplatesOpen(false);
  };

  const deleteTemplate = (id: string) => {
    const next = templates.filter((row) => row.id !== id);
    setTemplates(next);
    writeTemplates(next);
  };

  const panel = (which: 0 | 1, panelStep: Exclude<StudioStep, "detail">) => (
    <RingPanel
      key={which}
      l={l}
      which={which}
      pair={pair}
      onSwitch={setActive}
      step={panelStep}
      config={safe}
      options={options}
      profiles={profiles}
      alloys={alloys}
      groups={groups}
      uid={uid}
      onType={setRingType}
      onQuantity={setQuantity}
      onConfigure={() => {
        setConfigured(true);
        setStep("profil");
      }}
      onWrite={(next) => writeRing(next, which)}
    />
  );

  const previewRings = useMemo(() => {
    const list = safe.quantity === "pair" ? safe.rings : [safe.rings[0]];
    return list.map((ring) => toPreview(ring, options));
  }, [safe, options]);

  const focusRing = safe.rings[pair ? active : 0];
  const focusAlloy = hmAlloyByCode(focusRing.alloy_code);
  const focusWeight = estimateHmWeight(focusRing);
  const stage = (
    <div className="relative flex min-h-[320px] flex-col xl:min-h-[520px]">
      <BandRingStage config={safe} activeIndex={active} fallbackRings={previewRings} fallbackLabel={t.title} dragHint={t.drag} />
      <div className="pointer-events-none absolute left-2 top-2 w-44 border border-line bg-ivory/90 p-2 text-[11px] leading-snug text-stone md:w-52">
        <p className="uppercase tracking-[0.14em] text-metal">
          {t.ring(pair ? active + 1 : 1)} · {t.section}
        </p>
        <HmSectionView ring={focusRing} dimensions className="my-1 h-20 w-full" />
        <p className="tabular-nums text-ink">
          {t.steps.profil} {focusRing.profile_id} · {focusAlloy ? `${focusAlloy.code} ${l === "de" ? focusAlloy.color_de : focusAlloy.color_en}` : focusRing.alloy_code}
        </p>
        <p className="tabular-nums">
          {fmt(focusRing.dimensions.width_mm, l)} × {fmt(focusRing.dimensions.wall_mm, l)} {t.mm} · {t.size} {focusRing.dimensions.size_mm}
        </p>
        <p className="tabular-nums">
          {focusRing.grooves.length ? focusRing.grooves.map((g) => g.code.toUpperCase()).join(" + ") : t.grooves.none}
          {focusWeight !== null ? ` · ≈ ${fmt(focusWeight, l)} g` : ""}
        </p>
      </div>
      <p className="px-2 pt-2 text-center text-xs text-stone">{t.modelNote}</p>
    </div>
  );

  let workspace: ReactNode;
  if (step === "detail") {
    workspace = (
      <div className="grid gap-3 p-3 md:p-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <DetailOverview
          l={l}
          config={safe}
          options={options}
          added={added}
          onAdd={addToRequest}
          onSaveTemplate={() => setTemplatesOpen(true)}
        />
        {stage}
      </div>
    );
  } else {
    workspace = (
      <div className="grid gap-3 p-3 md:p-4 xl:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)]">
        {panel(pair ? active : 0, step)}
        {stage}
      </div>
    );
  }

  return (
    <div className="pb-16 pt-8 md:pt-12" data-testid="configurator">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-metal">{t.eyebrow}</p>
          <h1 className="mt-2 font-serif text-4xl leading-none tracking-tight md:text-5xl">{t.title}</h1>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <button type="button" className="text-[11px] uppercase tracking-[0.14em] text-stone underline hover:text-ink" onClick={resetConfig}>
            {t.newConfig}
          </button>
          <button type="button" className="text-[11px] uppercase tracking-[0.14em] text-stone underline hover:text-ink" onClick={() => setTemplatesOpen(true)}>
            {t.templates} ({templates.length})
          </button>
          <button type="button" className="text-[11px] uppercase tracking-[0.14em] text-stone underline hover:text-ink" onClick={() => setAlloyInfo(true)}>
            {t.alloyInfo}
          </button>
        </div>
        <p className="w-full max-w-2xl text-sm text-stone">{t.noPrice}</p>
      </header>

      <div className="border border-line bg-ivory">
        <nav aria-label={t.eyebrow} className="flex gap-1 overflow-x-auto border-b border-line px-2 py-2">
          {tabs.map((tab) => {
            const on = step === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={on ? "step" : undefined}
                onClick={() => openStep(tab.id)}
                className={`min-h-11 shrink-0 px-3 text-sm md:px-4 ${on ? "bg-ink text-ivory" : "text-stone hover:text-ink"}`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {workspace}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-3 py-3 md:px-4">
          <div className="flex overflow-hidden border border-line">
            {(pair ? ([0, 1] as const) : ([0] as const)).map((n) => {
              const ring = safe.rings[n];
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={active === n}
                  onClick={() => setActive(n)}
                  className={`flex min-h-16 min-w-32 items-center gap-2 px-3 text-sm ${active === n ? "bg-white text-ink" : "bg-paper text-stone"}`}
                >
                  <HmSectionView ring={ring} className="h-10 w-14" label={`${t.ring(n + 1)} · ${t.section}`} />
                  <span className="text-left">
                    <span className="block">{t.ring(n + 1)}</span>
                    <span className="block text-[11px] text-stone">
                      {t.steps.profil} {ring.profile_id} · {ring.alloy_code}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2">
            {configured && stepIndex > 1 && (
              <button type="button" className="btn btn-line" onClick={() => setStep(STEP_ORDER[stepIndex - 1]!)}>
                {t.back}
              </button>
            )}
            {configured && step !== "typ" && step !== "detail" && (
              <button type="button" className="btn btn-line" onClick={() => setStep(STEP_ORDER[stepIndex + 1]!)}>
                {stepIndex + 1 === STEP_ORDER.length - 1 ? t.detail : t.next}
              </button>
            )}
            <button type="button" className="btn btn-solid" disabled={!configured} onClick={addToRequest}>
              {added ? t.added : t.add}
            </button>
          </div>
        </footer>
      </div>

      {templatesOpen && (
        <Modal title={t.templates} closeLabel={copy.close} onClose={() => setTemplatesOpen(false)} id={`${uid}-templates`}>
          <p className="text-sm text-stone">{t.templatesLead}</p>
          <form
            className="mt-5 flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              saveTemplate();
            }}
          >
            <label className="grid min-w-0 flex-1 gap-1 text-[11px] uppercase tracking-[0.14em] text-metal">
              {t.templateName}
              <input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder={t.templateDefault(templates.length + 1)}
                className="min-h-11 border border-line bg-white px-3 text-sm normal-case tracking-normal text-ink"
                maxLength={60}
              />
            </label>
            <button type="submit" className="btn btn-solid" disabled={!configured}>
              {t.saveTemplate}
            </button>
          </form>
          <ul className="mt-6 divide-y divide-line border border-line bg-white">
            {templates.length === 0 && <li className="px-4 py-4 text-sm text-stone">{t.noTemplates}</li>}
            {templates.map((row) => {
              const parsed = parseHmConfigPayload(row.payload, options);
              return (
                <li key={row.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  {parsed ? <HmSectionView ring={parsed.rings[0]} className="h-10 w-14 shrink-0" /> : null}
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{row.name}</span>
                    <span className="block text-xs text-stone">
                      {parsed ? configTitles(parsed, options, l)[l === "de" ? "name_de" : "name_en"] : ""} ·{" "}
                      {new Date(row.created_at).toLocaleDateString(l === "de" ? "de-DE" : "en-GB")}
                    </span>
                  </span>
                  <button type="button" className="btn btn-line" disabled={!parsed} onClick={() => openTemplate(row)}>
                    {t.openTemplate}
                  </button>
                  <button type="button" className="min-h-11 px-2 text-[11px] uppercase tracking-[0.14em] text-stone underline hover:text-ink" onClick={() => deleteTemplate(row.id)}>
                    {t.deleteTemplate}
                  </button>
                </li>
              );
            })}
          </ul>
        </Modal>
      )}

      {alloyInfo && (
        <Modal title={t.alloyInfo} closeLabel={copy.close} onClose={() => setAlloyInfo(false)} id={`${uid}-alloys`} wide>
          <p className="text-sm text-stone">{t.alloyInfoLead}</p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-[11px] uppercase tracking-[0.14em] text-stone">
                <tr>
                  <th className="py-2 pr-3">{t.material}</th>
                  <th className="py-2 pr-3">{t.group}</th>
                  <th className="py-2 pr-3">{t.colour}</th>
                  <th className="py-2 pr-3">{t.composition}</th>
                  <th className="py-2 pr-3">{t.density}</th>
                  <th className="py-2 pr-3">{t.melt}</th>
                  <th className="py-2">{t.hardness}</th>
                </tr>
              </thead>
              <tbody>
                {getHmCatalog().alloys.filter((row) => row.selectable).map((row) => (
                  <tr key={row.code} className="border-t border-line">
                    <td className="py-2 pr-3 font-medium">
                      <span className="mr-2 inline-block h-3 w-3 border border-black/10 align-middle" style={{ background: row.hex_color }} aria-hidden />
                      {row.code}
                    </td>
                    <td className="py-2 pr-3">{l === "de" ? row.group_de : row.group_en}</td>
                    <td className="py-2 pr-3">{l === "de" ? row.color_de : row.color_en}</td>
                    <td className="py-2 pr-3 tabular-nums">
                      {row.au} / {row.ag} / {row.pd} / {row.pt}
                    </td>
                    <td className="py-2 pr-3 tabular-nums">{fmt(row.density, l)}</td>
                    <td className="py-2 pr-3 tabular-nums">
                      {row.melt_from === row.melt_to ? row.melt_from : `${row.melt_from}–${row.melt_to}`}
                    </td>
                    <td className="py-2 tabular-nums">{row.hardness_hv}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({
  title,
  closeLabel,
  onClose,
  id,
  wide = false,
  children,
}: {
  title: string;
  closeLabel: string;
  onClose: () => void;
  id: string;
  wide?: boolean;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-ink/40 p-4" role="dialog" aria-modal aria-labelledby={`${id}-title`}>
      <div className={`mx-auto border border-line bg-ivory p-6 ${wide ? "max-w-4xl" : "max-w-2xl"}`}>
        <div className="flex items-start justify-between gap-4">
          <h2 id={`${id}-title`} className="font-serif text-2xl md:text-3xl">
            {title}
          </h2>
          <button type="button" className="min-h-11 border border-ink px-3 text-[11px] uppercase tracking-[0.16em]" onClick={onClose}>
            {closeLabel}
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

function DetailOverview({
  l,
  config,
  options,
  added,
  onAdd,
  onSaveTemplate,
}: {
  l: Locale;
  config: HmConfigPayload;
  options: CatalogOptions;
  added: boolean;
  onAdd: () => void;
  onSaveTemplate: () => void;
}) {
  const t = dict(l).config;
  const copy = dict(l);
  const rings = config.quantity === "pair" ? config.rings : [config.rings[0]];
  const typeLabel = config.ring_type === "sinterring" ? t.sinterring : t.profilring;
  const qtyLabel = config.quantity === "pair" ? t.pair : t.single;

  return (
    <section className="border border-line bg-white p-4 md:p-5">
      <p className="text-[11px] uppercase tracking-[0.16em] text-metal">
        {typeLabel} · {qtyLabel}
      </p>
      <p className="mt-2 text-sm text-stone">{t.summaryLead}</p>
      <div className={`mt-5 grid gap-5 ${rings.length === 2 ? "lg:grid-cols-2" : ""}`}>
        {rings.map((ring, i) => {
          const prof = catalogProfileForHm(ring.profile_id, options);
          const alloy = hmAlloyByCode(ring.alloy_code);
          const weight = estimateHmWeight(ring);
          const d = ring.dimensions;
          const rows: [string, string][] = [
            [t.steps.profil, `${ring.profile_id}${prof ? ` · ${l === "de" ? prof.name_de : prof.name_en}` : ""}`],
            [t.steps.legierung, alloy ? `${alloy.code} · ${l === "de" ? alloy.color_de : alloy.color_en}` : ring.alloy_code],
            [t.width, `${fmt(d.width_mm, l)} ${t.mm}`],
            [t.wall, `${fmt(d.wall_mm, l)} ${t.mm}`],
            [t.size, `${d.size_mm} ${t.mm}`],
            [t.radiusOuter, d.radius_outer_mm > 0 ? `${fmt(d.radius_outer_mm, l)} ${t.mm}` : t.flatHint],
            [t.radiusInner, d.radius_inner_mm > 0 ? `${fmt(d.radius_inner_mm, l)} ${t.mm}` : t.flatHint],
            [t.sideWall, `${fmt(d.side_wall_mm, l)} ${t.mm}`],
            [t.cornerOuter, `${fmt(d.corner_outer_mm, l)} ${t.mm}`],
            [t.cornerInner, `${fmt(d.corner_inner_mm, l)} ${t.mm}`],
          ];
          if (!ring.grooves.length) rows.push([t.steps.nut, t.grooves.none]);
          ring.grooves.forEach((g, gi) => {
            rows.push([
              t.grooveHeading(gi + 1),
              `${grooveLabel(g.code, l)} · ${t.groovePosition} ${fmt(g.position_mm, l)} · ${fmt(g.width_mm, l)} × ${fmt(g.depth_mm, l)} ${t.mm}`,
            ]);
          });
          if (alloy) rows.push([t.density, fmt(alloy.density, l)]);
          if (weight !== null) rows.push([t.weight, `${fmt(weight, l)} g`]);
          return (
            <article key={i} className="border border-line">
              <header className="flex items-center justify-between border-b border-line px-4 py-2">
                <h3 className="font-serif text-xl">{t.ring(i + 1)}</h3>
                {weight !== null && <span className="text-sm tabular-nums">≈ {fmt(weight, l)} g</span>}
              </header>
              <div className="bg-paper px-4 py-3">
                <HmSectionView ring={ring} dimensions className="mx-auto h-32 w-full max-w-xs" label={`${t.ring(i + 1)} · ${t.section}`} />
              </div>
              <dl className="divide-y divide-line text-sm">
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[minmax(7rem,40%)_1fr] gap-3 px-4 py-2">
                    <dt className="text-stone">{k}</dt>
                    <dd className="tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
            </article>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-stone">{t.weightNote}</p>
      <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-stone">{copy.price}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="btn btn-solid" onClick={onAdd}>
          {added ? t.added : t.add}
        </button>
        <button type="button" className="btn btn-line" onClick={onSaveTemplate}>
          {t.saveTemplate}
        </button>
        {added && (
          <Link href={`/${l}/anfrage`} className="inline-flex min-h-11 items-center px-2 text-sm underline">
            {copy.toRequest}
          </Link>
        )}
      </div>
      <div className="mt-6 border-t border-line pt-6">
        <EnquiryForm locale={l} source="request_list" submitLabel={t.reserve} items={[{ kind: "configuration", qty: 1, payload: config }]} />
      </div>
      <p className="sr-only">{describeHmConfig(config, options, l)}</p>
    </section>
  );
}

function RingPanel({
  l,
  which,
  pair,
  onSwitch,
  step,
  config,
  options,
  profiles,
  alloys,
  groups,
  uid,
  onType,
  onQuantity,
  onConfigure,
  onWrite,
}: {
  l: Locale;
  which: 0 | 1;
  pair: boolean;
  onSwitch: (which: 0 | 1) => void;
  step: Exclude<StudioStep, "detail">;
  config: HmConfigPayload;
  options: CatalogOptions;
  profiles: ReturnType<typeof profilesForRingType>;
  alloys: ReturnType<typeof selectableAlloys>;
  groups: string[];
  uid: string;
  onType: (type: HmRingType) => void;
  onQuantity: (quantity: HmQuantity) => void;
  onConfigure: () => void;
  onWrite: (next: HmRingDraft) => void;
}) {
  const t = dict(l).config;
  const ring = config.rings[which];
  const prof = catalogProfileForHm(ring.profile_id, options);
  const kind = profileKind(hmProfileCode(ring.profile_id));
  const [group, setGroup] = useState("all");
  const visibleAlloys = alloys.filter((alloy) => group === "all" || (l === "de" ? alloy.group_de : alloy.group_en) === group);
  const d = ring.dimensions;
  const weight = estimateHmWeight(ring);
  const dim = (key: keyof HmRingDraft["dimensions"]) => (v: number) => onWrite(patchHmDimension(ring, key, v));
  const writeGroove = (index: number, next: HmGroove) => onWrite({ ...ring, grooves: ring.grooves.map((g, i) => (i === index ? next : g)) });

  const sectionCard = (
    <div className="border border-line bg-paper px-3 py-2">
      <HmSectionView ring={ring} dimensions className="mx-auto h-36 w-full" label={`${t.ring(which + 1)} · ${t.section}`} />
      {weight !== null && (
        <p className="text-center text-xs text-stone">
          {t.weight} <span className="tabular-nums text-ink">{fmt(weight, l)} g</span>
        </p>
      )}
    </div>
  );

  let body: ReactNode = null;
  switch (step) {
    case "typ":
      body = (
        <div className="space-y-5">
          <fieldset>
            <legend className="text-[11px] uppercase tracking-[0.16em] text-metal">{t.ringType}</legend>
            <div className="mt-2 grid grid-cols-2 overflow-hidden border border-line">
              {(["profilring", "sinterring"] as const).map((id) => (
                <button key={id} type="button" aria-pressed={config.ring_type === id} className={`min-h-11 text-sm ${config.ring_type === id ? "bg-ink text-ivory" : "bg-white"}`} onClick={() => onType(id)}>
                  {id === "profilring" ? t.profilring : t.sinterring}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-[11px] uppercase tracking-[0.16em] text-metal">{t.quantity}</legend>
            <div className="mt-2 grid grid-cols-2 overflow-hidden border border-line">
              {(["single", "pair"] as const).map((id) => (
                <button key={id} type="button" aria-pressed={config.quantity === id} className={`min-h-11 text-sm ${config.quantity === id ? "bg-ink text-ivory" : "bg-white"}`} onClick={() => onQuantity(id)}>
                  {id === "single" ? t.single : t.pair}
                </button>
              ))}
            </div>
          </fieldset>
          <button type="button" className="btn btn-solid w-full" onClick={onConfigure}>
            {t.configure}
          </button>
        </div>
      );
      break;
    case "profil":
      body = (
        <div className="grid grid-cols-3 gap-1">
          {profiles.map((ref) => {
            const on = ring.profile_id === ref.id;
            const profile = catalogProfileForHm(ref.id, options);
            return (
              <button
                key={ref.id}
                type="button"
                aria-pressed={on}
                title={profile ? (l === "de" ? profile.name_de : profile.name_en) : undefined}
                className={`${choice(on)} flex flex-col items-center gap-1 p-1.5`}
                onClick={() => onWrite(applyHmProfile(ring, ref.id, options))}
              >
                {profile ? <ProfileMark path={profile.svg_path} active={on} /> : null}
                <span className="font-serif text-lg leading-none">{ref.id}</span>
              </button>
            );
          })}
        </div>
      );
      break;
    case "legierung":
      body = (
        <div>
          <label className="mb-3 grid gap-1 text-[11px] uppercase tracking-[0.14em] text-metal">
            {t.group}
            <select value={group} onChange={(e) => setGroup(e.target.value)} className="min-h-11 border border-line bg-white px-2 text-sm normal-case tracking-normal text-ink">
              <option value="all">{t.allGroups}</option>
              {groups.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <ul className="divide-y divide-line border border-line bg-white">
            {visibleAlloys.map((alloy) => {
              const on = ring.alloy_code === alloy.code;
              const color = l === "de" ? alloy.color_de : alloy.color_en;
              return (
                <li key={alloy.code}>
                  <button type="button" aria-pressed={on} className={`flex w-full items-center gap-3 px-3 py-2 text-left ${on ? "bg-paper" : "hover:bg-paper"}`} onClick={() => onWrite({ ...ring, alloy_code: alloy.code })}>
                    <span className="h-8 w-8 shrink-0 border border-black/10" style={{ background: alloy.hex_color }} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{alloy.code}</span>
                      <span className="block text-xs text-stone">{color}</span>
                    </span>
                    <span className="text-right text-xs tabular-nums text-stone">
                      {t.hardness} {alloy.hardness_hv}
                      <br />
                      {fmt(alloy.density, l)} g/cm³
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      );
      break;
    case "abmessung":
      body = prof ? (
        <div className="grid gap-4">
          {sectionCard}
          <div className="grid grid-cols-2 gap-3">
            <Measure label={t.width} value={d.width_mm} min={prof.min_width_mm} max={prof.max_width_mm} step={0.1} unit={t.mm} onChange={dim("width_mm")} id={`${uid}-${which}-w`} />
            <Measure label={t.wall} value={d.wall_mm} min={prof.min_height_mm} max={prof.max_height_mm} step={0.1} unit={t.mm} onChange={dim("wall_mm")} id={`${uid}-${which}-h`} />
          </div>
          <Measure label={t.size} value={d.size_mm} min={44} max={74} step={1} unit={t.mm} onChange={dim("size_mm")} id={`${uid}-${which}-s`} />
          <p className="pt-2 text-[11px] uppercase tracking-[0.16em] text-metal">{t.molding}</p>
          <div className="grid grid-cols-2 gap-3">
            <Measure
              label={t.radiusOuter}
              value={d.radius_outer_mm}
              min={0}
              max={60}
              step={0.1}
              unit={t.mm}
              onChange={dim("radius_outer_mm")}
              id={`${uid}-${which}-ro`}
              disabled={!kind.dome}
              hint={kind.dome ? t.flatHint : t.fixedByProfile}
            />
            <Measure
              label={t.radiusInner}
              value={d.radius_inner_mm}
              min={0}
              max={60}
              step={0.1}
              unit={t.mm}
              onChange={dim("radius_inner_mm")}
              id={`${uid}-${which}-ri`}
              disabled={!kind.innerCurve}
              hint={kind.innerCurve ? t.flatHint : t.fixedByProfile}
            />
          </div>
          <Measure
            label={t.sideWall}
            value={d.side_wall_mm}
            min={0.3}
            max={d.wall_mm}
            step={0.05}
            unit={t.mm}
            onChange={dim("side_wall_mm")}
            id={`${uid}-${which}-sw`}
            disabled={!kind.dome}
            hint={kind.dome ? undefined : `${t.fixedByProfile} (${t.derived})`}
          />
          <p className="pt-2 text-[11px] uppercase tracking-[0.16em] text-metal">{t.corners}</p>
          <div className="grid grid-cols-2 gap-3">
            <Measure label={t.outside} value={d.corner_outer_mm} min={0} max={Math.min(d.width_mm / 2, d.wall_mm) * 0.9} step={0.05} unit={t.mm} onChange={dim("corner_outer_mm")} id={`${uid}-${which}-co`} />
            <Measure label={t.inside} value={d.corner_inner_mm} min={0} max={Math.min(d.width_mm / 2, d.wall_mm * 0.6)} step={0.05} unit={t.mm} onChange={dim("corner_inner_mm")} id={`${uid}-${which}-ci`} />
          </div>
        </div>
      ) : (
        <p className="text-sm text-stone">{l === "de" ? "Zuerst ein Profil wählen." : "Choose a profile first."}</p>
      );
      break;
    case "nut":
      body = prof?.allows_groove ? (
        <div className="space-y-4">
          {sectionCard}
          <p className="text-xs text-stone">
            {t.width} {fmt(d.width_mm, l)} {t.mm} · {t.groovePositionHint}
          </p>
          {ring.grooves.length === 0 && <p className="text-sm text-stone">{t.noGrooves}</p>}
          {ring.grooves.map((g, i) => {
            const maxWidth = Math.max(0.3, Math.min(3, d.width_mm - 0.4));
            return (
              <fieldset key={i} className="grid gap-3 border border-line bg-white p-3">
                <legend className="flex w-full items-center justify-between px-1 text-[11px] uppercase tracking-[0.16em] text-metal">
                  <span>{t.grooveHeading(i + 1)}</span>
                </legend>
                <div className="flex flex-wrap items-center gap-2">
                  {(["u", "v"] as const).map((code) => (
                    <button key={code} type="button" aria-pressed={g.code === code} className={choice(g.code === code)} onClick={() => writeGroove(i, { ...g, code })}>
                      {t.grooves[code]}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="ml-auto min-h-11 px-2 text-[11px] uppercase tracking-[0.14em] text-stone underline hover:text-ink"
                    onClick={() => onWrite({ ...ring, grooves: ring.grooves.filter((_, gi) => gi !== i) })}
                  >
                    {t.removeGroove}
                  </button>
                </div>
                <Measure label={t.groovePosition} value={g.position_mm} min={g.width_mm / 2} max={Math.max(g.width_mm / 2, d.width_mm - g.width_mm / 2)} step={0.1} unit={t.mm} onChange={(v) => writeGroove(i, { ...g, position_mm: v })} id={`${uid}-${which}-g${i}-p`} />
                <div className="grid grid-cols-2 gap-3">
                  <Measure label={t.grooveWidth} value={g.width_mm} min={0.2} max={maxWidth} step={0.1} unit={t.mm} onChange={(v) => writeGroove(i, { ...g, width_mm: v })} id={`${uid}-${which}-g${i}-w`} />
                  <Measure label={t.grooveDepth} value={g.depth_mm} min={0.1} max={Math.max(0.15, d.wall_mm * 0.6)} step={0.05} unit={t.mm} onChange={(v) => writeGroove(i, { ...g, depth_mm: v })} id={`${uid}-${which}-g${i}-d`} />
                </div>
              </fieldset>
            );
          })}
          <button
            type="button"
            className="btn btn-line w-full"
            disabled={ring.grooves.length >= HM_MAX_GROOVES}
            onClick={() => onWrite({ ...ring, grooves: [...ring.grooves, newHmGroove(ring)] })}
          >
            + {t.addGroove}
          </button>
          <p className="text-[11px] text-stone">{t.maxGrooves(HM_MAX_GROOVES)}</p>
        </div>
      ) : (
        <p className="text-sm text-stone">{t.grooveBlocked}</p>
      );
      break;
    default: {
      const unreachable: never = step;
      body = unreachable;
    }
  }

  return (
    <section className="flex max-h-[760px] min-h-0 flex-col border border-ink bg-ivory">
      {pair && step !== "typ" ? (
        <div className="border-b border-line p-2">
          <div role="tablist" aria-label={t.pair} className="grid grid-cols-2 border border-line">
            {([0, 1] as const).map((n) => {
              const on = which === n;
              const r = config.rings[n];
              return (
                <button
                  key={n}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => onSwitch(n)}
                  className={`flex min-h-12 items-center justify-center gap-2 px-2 text-sm ${on ? "bg-ink text-ivory" : "bg-white text-stone hover:text-ink"}`}
                >
                  <span className="h-3 w-3 shrink-0 border border-black/20" style={{ background: hmAlloyByCode(r.alloy_code)?.hex_color }} aria-hidden />
                  <span>{t.ring(n + 1)}</span>
                  <span className={`text-[11px] tabular-nums ${on ? "text-ivory/70" : "text-stone"}`}>
                    {r.dimensions.width_mm.toFixed(1)} {t.mm}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="px-2 pt-2 text-[11px] uppercase tracking-[0.16em] text-metal">{pairLabel(t, which, step)}</p>
        </div>
      ) : (
        <p className="border-b border-line px-4 py-3 text-[11px] uppercase tracking-[0.16em] text-metal">{pairLabel(t, which, step)}</p>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">{body}</div>
    </section>
  );
}

function pairLabel(t: ConfigCopy, which: 0 | 1, step: Exclude<StudioStep, "detail">) {
  switch (step) {
    case "typ":
      return t.typeQty;
    case "profil":
      return `${t.ring(which + 1)} · ${t.steps.profil}`;
    case "legierung":
      return `${t.ring(which + 1)} · ${t.alloys}`;
    case "abmessung":
      return `${t.ring(which + 1)} · ${t.steps.abmessung}`;
    case "nut":
      return `${t.ring(which + 1)} · ${t.steps.nut}`;
    default: {
      const unreachable: never = step;
      return unreachable;
    }
  }
}
