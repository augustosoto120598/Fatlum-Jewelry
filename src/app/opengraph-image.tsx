import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const emblem = await readFile(join(process.cwd(), "public/images/brand/fatlum-logo.png"));
  const emblemSrc = `data:image/png;base64,${emblem.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f3f0ea",
          color: "#1a1814",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- required for next/og */}
          <img src={emblemSrc} alt="" width={96} height={96} style={{ borderRadius: 9999, objectFit: "cover" }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: "Georgia", fontSize: 56, letterSpacing: 18 }}>FATLUM</div>
            <div style={{ display: "flex", marginTop: 8, fontSize: 16, letterSpacing: 12, color: "#5c564e" }}>JEWELRY</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, lineHeight: 0.95, fontFamily: "Georgia" }}>Ringe aus München.</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 28, color: "#5c564e" }}>Preis auf Anfrage</div>
        </div>
      </div>
    ),
    size,
  );
}