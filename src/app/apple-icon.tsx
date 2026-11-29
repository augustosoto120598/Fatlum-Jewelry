import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const emblem = await readFile(join(process.cwd(), "public/images/brand/fatlum-logo.png"));
  const emblemSrc = `data:image/png;base64,${emblem.toString("base64")}`;

  return new ImageResponse(
  // eslint-disable-next-line @next/next/no-img-element -- required for next/og
    <img src={emblemSrc} alt="" width={180} height={180} style={{ objectFit: "contain" }} />,
    size,
  );
}