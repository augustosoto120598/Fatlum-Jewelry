"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const POSTER = "/videos/hero-jewelry-poster.jpg";
const FULL_BLEED_SIZES = "100vw";

export function HeroJewelryVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || reduceMotion) return;
    void el.play().catch(() => {
      /* autoplay blocked; poster remains visible */
    });
  }, [reduceMotion]);

  if (reduceMotion) {
    return (
      <div className="relative h-full w-full">
        <Image
          src={POSTER}
          alt=""
          fill
          priority
          sizes={FULL_BLEED_SIZES}
          className="object-cover object-center"
          aria-hidden
        />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={POSTER}
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover object-center"
      >
        <source src="/videos/hero-jewelry-1920.webm" type="video/webm" />
        <source src="/videos/hero-jewelry-1280.mp4" type="video/mp4" media="(max-width: 768px)" />
        <source src="/videos/hero-jewelry-1920.mp4" type="video/mp4" />
      </video>
    </div>
  );
}