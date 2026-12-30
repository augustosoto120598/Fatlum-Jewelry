import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const emblem = await readFile(join(process.cwd(), "public/images/brand/fatlum-jewelry-emblem-180.png"));
  const emblemSrc = `data:image/png;base64,${emblem.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f3f0ea",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- required for next/og */}
        <img src={emblemSrc} alt="" width={140} height={140} style={{ objectFit: "contain" }} />
      </div>
    ),
    size,
  );
}