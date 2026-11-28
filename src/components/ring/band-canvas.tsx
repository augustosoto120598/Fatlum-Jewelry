"use client";
import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { BandRingScene } from "./band-scene";
import type { HmConfigPayload } from "@/lib/types";

export function BandRingCanvas({
  config,
  activeIndex,
  onReady,
}: {
  config: HmConfigPayload;
  activeIndex: 0 | 1;
  onReady?: () => void;
}) {
  const [mobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  const dpr = mobile ? 1.25 : Math.min(typeof window !== "undefined" ? window.devicePixelRatio : 1.5, 2);

  return (
    <Canvas
      className="h-full w-full touch-none"
      dpr={dpr}
      resize={{ scroll: false, debounce: 0 }}
      camera={{ position: [12, 8, 18], fov: 32, near: 0.1, far: 200 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.AgXToneMapping;
        gl.toneMappingExposure = 1.05;
        onReady?.();
      }}
    >
      <Suspense fallback={null}>
        <BandRingScene config={config} activeIndex={activeIndex} />
      </Suspense>
    </Canvas>
  );
}