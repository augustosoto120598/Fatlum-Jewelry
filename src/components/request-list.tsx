"use client";
import Link from "next/link";
import { useCart } from "./cart";
import { EnquiryForm } from "./enquiry-form";
import { ProductVisual } from "./product-visual";
import { ProfileMark } from "./glyphs";
import { dict } from "@/lib/i18n";
import { catalogProfileForHm, hmAlloyByCode } from "@/lib/hm-catalog";
import { fallbackOptions } from "@/lib/fallback";
import { imageSizes } from "@/lib/image-slots";
import { parseHmConfigPayload } from "@/lib/ring-hm";
import type { HmConfigPayload, Locale } from "@/lib/types";

const options = fallbackOptions();

function ConfigThumb({ payload, l }: { payload: HmConfigPayload; l: Locale }) {
  const ring = payload.rings[0];
  const prof = catalogProfileForHm(ring.profile_id, options);
  const alloy = hmAlloyByCode(ring.alloy_code);
  return (
    <div className="flex aspect-square items-center justify-center bg-paper p-3">
      {prof ? <ProfileMark path={prof.svg_path} active /> : <span className="font-serif text-3xl text-ink">{ring.profile_id}</span>}
      <span className="sr-only">{alloy?.code}</span>
    </div>
  );
}

export function RequestList({ l }: { l: Locale }) {
  const t = dict(l);
  const { items, setQty, remove, clear, ready } = useCart();
  if (!ready) return <p className="py-16 text-sm text-stone">…</p>;
  if (items.length === 0) {
    return (
      <div className="mt-10" data-testid="request-list">
        <p className="font-serif text-3xl">{t.request.empty}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href={`/${l}/kollektion/trauringe`} className="btn btn-solid">{t.request.toCollections}</Link>
          <Link href={`/${l}/konfigurator`} className="btn btn-line">{t.request.toConfig}</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-start" data-testid="request-list">
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => {
          const name = l === "en" ? item.name_en : item.name_de;
          const detail = l === "en" ? item.detail_en : item.detail_de;
          const config = item.kind === "configuration" && item.payload ? parseHmConfigPayload(item.payload, options) : null;
          return (
            <li key={item.key} className="grid grid-cols-[6.5rem_1fr] gap-4 py-6 sm:grid-cols-[8rem_1fr_auto]">
              <div className="bg-paper">
                {item.kind === "product" && item.glyph && item.tone && item.slug ? (
                  <ProductVisual slug={item.slug} glyph={item.glyph} tone={item.tone} alt="" locale={l} ratio="aspect-square" sizes={imageSizes.thumb} />
                ) : config ? (
                  <ConfigThumb payload={config} l={l} />
                ) : (
                  <div className="flex aspect-square items-center justify-center bg-paper font-serif text-2xl text-stone">FJ</div>
                )}
              </div>
              <div className="min-w-0">
                <p className="font-serif text-2xl">{name}</p>
                <p className="mt-1 text-sm leading-relaxed text-stone">{detail}</p>
                <p className="mt-2 text-[11px] uppercase tracking-[0.16em]">{t.price}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label className="text-sm text-stone">{t.qty}
                    <input type="number" min={1} max={10} value={item.qty} onChange={(e) => setQty(item.key, Number(e.target.value))} className="ml-2 h-11 w-16 border border-line bg-white text-center text-base text-ink" />
                  </label>
                  <button type="button" onClick={() => remove(item.key)} className="inline-flex min-h-11 items-center text-sm underline">{t.request.remove}</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <EnquiryForm
        locale={l}
        source="request_list"
        submitLabel={t.request.submit}
        onSuccess={clear}
        items={items.map((item) => ({
          kind: item.kind,
          qty: item.qty,
          slug: item.slug,
          payload: item.kind === "configuration" && item.payload ? parseHmConfigPayload(item.payload, options) ?? undefined : undefined,
        }))}
      />
    </div>
  );
}