"use client";
import dynamic from "next/dynamic";
import { Component, useState, type ReactNode } from "react";
import { RingSketch, type PreviewRing } from "../glyphs";
import type { HmConfigPayload } from "@/lib/types";

const BandCanvas = dynamic(() => import("./band-canvas").then((m) => m.BandRingCanvas), { ssr: false });

class Boundary extends Component<{ children: ReactNode; fallback: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() {
    return { bad: true };
  }
  render() {
    return this.state.bad ? this.props.fallback : this.props.children;
  }
}

export function BandRingStage({
  config,
  activeIndex,
  fallbackRings,
  fallbackLabel,
  dragHint,
}: {
  config: HmConfigPayload;
  activeIndex: 0 | 1;
  fallbackRings: PreviewRing[];
  fallbackLabel: string;
  dragHint: string;
}) {
  const [ready, setReady] = useState(false);
  const sketch = (
    <div className="flex h-full flex-col items-center justify-center bg-paper p-4">
      <RingSketch uid="hm-fallback" rings={fallbackRings} pair={config.quantity === "pair"} label={fallbackLabel} />
    </div>
  );

  return (
    <div className="relative aspect-[4/3] w-full border border-line bg-paper lg:aspect-auto lg:min-h-[420px] lg:flex-1">
      <Boundary fallback={sketch}>
        <div className={ready ? "absolute inset-0" : "absolute inset-0 opacity-0"} aria-hidden={!ready}>
          <BandCanvas config={config} activeIndex={activeIndex} onReady={() => setReady(true)} />
        </div>
      </Boundary>
      {!ready && <div className="absolute inset-0">{sketch}</div>}
      <p className="pointer-events-none absolute bottom-3 left-0 right-0 text-center text-[11px] uppercase tracking-[0.14em] text-stone">{dragHint}</p>
    </div>
  );
}