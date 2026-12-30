import Image from "next/image";
import Link from "next/link";

/** Owner flower emblem PNGs (display 36px, asset 72px for 2x). */
export const BRAND_EMBLEM_SRC = "/images/brand/fatlum-jewelry-emblem.png";
export const BRAND_EMBLEM_2X_SRC = "/images/brand/fatlum-jewelry-emblem-64.png";
export const BRAND_LOCKUP_SRC = "/images/brand/fatlum-jewelry-lockup.png";

type BrandLogoProps = {
  className?: string;
  emblemClassName?: string;
  showJewelry?: boolean;
  jewelryOnSmallScreens?: boolean;
  href?: string;
  as?: "link" | "static";
};

export function BrandLogo({
  className = "",
  emblemClassName = "h-9 w-9 shrink-0 object-contain",
  showJewelry = true,
  jewelryOnSmallScreens = true,
  href,
  as = href ? "link" : "static",
}: BrandLogoProps) {
  const jewelryClass = jewelryOnSmallScreens ? "mt-1 block text-[9px] tracking-[0.32em] text-stone" : "mt-1 hidden text-[9px] tracking-[0.32em] text-stone min-[420px]:block";

  const emblem = (
    <Image
      src={BRAND_EMBLEM_2X_SRC}
      alt=""
      width={72}
      height={72}
      className={emblemClassName}
      sizes="36px"
    />
  );

  const mark = (
    <>
      {emblem}
      <span className="leading-none">
        <span className="block font-serif text-[1.15rem] tracking-[0.12em] text-ink min-[420px]:text-[1.35rem] min-[420px]:tracking-[0.2em]">FATLUM</span>
        {showJewelry ? <span className={jewelryClass}>JEWELRY</span> : null}
      </span>
    </>
  );

  if (as === "link" && href) {
    return (
      <Link href={href} className={`flex min-h-11 items-center gap-3 ${className}`}>
        {mark}
      </Link>
    );
  }

  return <div className={`flex min-h-11 items-center gap-3 ${className}`}>{mark}</div>;
}