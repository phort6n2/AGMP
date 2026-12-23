import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/lib/site";

export const alt = `${site.name} — local SEO, Google Ads and websites for auto glass shops`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public", "logo-white.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "radial-gradient(circle at 88% 12%, rgba(56,189,248,.24), transparent 30%), linear-gradient(135deg, #05070f 0%, #0f1424 54%, #141b2e 100%)",
          padding: "64px 72px",
          fontFamily: "sans-serif",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-80px",
            top: "-120px",
            width: "460px",
            height: "460px",
            display: "flex",
            border: "1px solid rgba(125,211,252,.18)",
            borderRadius: "999px",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "42px",
            top: "2px",
            width: "250px",
            height: "250px",
            display: "flex",
            border: "1px solid rgba(125,211,252,.14)",
            borderRadius: "999px",
          }}
        />

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} alt={site.name} height={96} style={{ height: 96 }} />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "980px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              fontSize: "27px",
              color: "#38bdf8",
              fontWeight: 700,
              border: "1px solid rgba(56,189,248,.35)",
              borderRadius: "999px",
              padding: "9px 18px",
            }}
          >
            Built for independent auto glass shops
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "72px",
              lineHeight: 1.02,
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: "-2px",
            }}
          >
            Marketing measured in jobs.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "30px",
              lineHeight: 1.3,
              color: "#c4cbdc",
            }}
          >
            See the leads, booked work and reporting your connected marketing produces.
          </div>
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          {["Local SEO", "Google Ads", "Websites", "Shop portal"].map((t) => (
            <div
              key={t}
              style={{
                display: "flex",
                fontSize: "22px",
                color: "#c4cbdc",
                border: "1px solid rgba(148,163,184,0.25)",
                borderRadius: "999px",
                padding: "9px 20px",
                background: "rgba(15,20,36,.72)",
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
