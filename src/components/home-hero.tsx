import Link from "next/link";
import { HeroJewelryVideo } from "@/components/hero-jewelry-video";
import type { Locale } from "@/lib/types";

type HomeHeroCopy = {
  kicker: string;
  title: string;
  text: string;
  ctaConfig: string;
  ctaRings: string;
};

export function HomeHero({ locale, copy }: { locale: Locale; copy: HomeHeroCopy }) {
  return (
    <section
      className="relative isolate -mx-5 mb-2 w-[calc(100%+2.5rem)] overflow-hidden min-h-[75svh] max-h-[88svh] h-[80svh] md:-mx-8 md:w-[calc(100%+4rem)] md:min-h-[80vh] md:max-h-[92vh] md:h-[85vh]"
      data-testid="home-hero"
    >
      <div className="absolute inset-0">
        <HeroJewelryVideo />
      </div>
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top_right,rgba(10,8,6,0.88)_0%,rgba(18,14,10,0.55)_40%,rgba(22,18,14,0.25)_100%)]"
        aria-hidden
      />
      <div className="relative flex h-full min-h-[inherit] flex-col justify-end pb-10 pt-14 md:pb-16 md:pt-20">
        <div className="px-5 md:px-8">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#e8dfd3]">{copy.kicker}</p>
          <h1 className="mt-4 max-w-[12ch] font-serif text-[2.6rem] leading-[0.98] tracking-[-0.03em] text-[#f7f3eb] sm:text-6xl lg:text-7xl">{copy.title}</h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#ebe6de] md:text-base">{copy.text}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
            <Link
              className="inline-flex min-h-11 items-center border-b border-[#f7f3eb] text-[11px] uppercase tracking-[0.18em] text-[#f7f3eb]"
              href={`/${locale}/konfigurator`}
            >
              {copy.ctaConfig}
            </Link>
            <Link
              className="inline-flex min-h-11 items-center border-b border-[#ebe6de]/70 text-[11px] uppercase tracking-[0.18em] text-[#ebe6de]"
              href={`/${locale}/kollektion/trauringe`}
            >
              {copy.ctaRings}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}