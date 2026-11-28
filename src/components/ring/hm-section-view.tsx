import { hmAlloyByCode } from "@/lib/hm-catalog";
import { sectionSamples } from "@/lib/hm-section";
import { hmProfileCode } from "@/lib/ring-hm";
import type { HmRingDraft } from "@/lib/types";

const fmt = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** True-to-scale cross-section of one band. With `dimensions`, width and wall are annotated. */
export function HmSectionView({
  ring,
  dimensions = false,
  className = "",
  label,
}: {
  ring: HmRingDraft;
  dimensions?: boolean;
  className?: string;
  label?: string;
}) {
  const samples = sectionSamples(ring, hmProfileCode(ring.profile_id), dimensions ? 160 : 60);
  const w = ring.dimensions.width_mm;
  const h = ring.dimensions.wall_mm;
  const pad = dimensions ? Math.max(w, h) * 0.2 : Math.max(w, h) * 0.08;
  const vbW = w + pad * 2;
  const vbH = h + pad * 2;
  const x = (y: number) => pad + y + w / 2;
  const yy = (v: number) => pad + h - v;
  const top = samples.map((s) => `${x(s.y).toFixed(3)},${yy(s.outer).toFixed(3)}`);
  const bottom = [...samples].reverse().map((s) => `${x(s.y).toFixed(3)},${yy(s.inner).toFixed(3)}`);
  const hex = hmAlloyByCode(ring.alloy_code)?.hex_color ?? "#E0B84A";
  const stroke = Math.max(w, h) * 0.012;
  const font = Math.max(w, h) * 0.065;

  return (
    <svg viewBox={`0 0 ${vbW} ${vbH}`} className={className} role="img" aria-label={label ?? `${fmt(w)} × ${fmt(h)} mm`}>
      <polygon points={[...top, ...bottom].join(" ")} fill={hex} stroke="#1c1a17" strokeWidth={stroke} strokeLinejoin="round" />
      {dimensions && (
        <g stroke="#6f6a62" strokeWidth={stroke * 0.8} fill="#6f6a62" fontSize={font} fontFamily="ui-sans-serif, system-ui">
          <line x1={x(-w / 2)} x2={x(w / 2)} y1={yy(-pad * 0.45)} y2={yy(-pad * 0.45)} />
          <line x1={x(-w / 2)} x2={x(-w / 2)} y1={yy(0)} y2={yy(-pad * 0.6)} />
          <line x1={x(w / 2)} x2={x(w / 2)} y1={yy(0)} y2={yy(-pad * 0.6)} />
          <text x={x(0)} y={yy(-pad * 0.45) + font * 1.2} textAnchor="middle" stroke="none">
            {fmt(w)} mm
          </text>
          <line x1={x(w / 2) + pad * 0.45} x2={x(w / 2) + pad * 0.45} y1={yy(0)} y2={yy(h)} />
          <line x1={x(0)} x2={x(w / 2) + pad * 0.6} y1={yy(h)} y2={yy(h)} strokeDasharray={`${stroke * 3} ${stroke * 3}`} />
          <text x={x(w / 2) + pad * 0.55} y={yy(h / 2) + font * 0.35} stroke="none">
            {fmt(h)}
          </text>
          {ring.grooves.map((g, i) => (
            <text key={i} x={x(g.position_mm - w / 2)} y={yy(h) - font * 0.6} textAnchor="middle" stroke="none">
              {i + 1}
            </text>
          ))}
        </g>
      )}
    </svg>
  );
}
