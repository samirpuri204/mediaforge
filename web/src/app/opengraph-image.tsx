import { ImageResponse } from "next/og";

export const alt = "MediaForge — download Instagram Reels, Facebook videos, YouTube and more";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "72px",
          background: "linear-gradient(135deg, #0a0e17 0%, #101a33 55%, #0a2a2e 100%)",
          color: "#eff3fa",
          fontSize: 28,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", width: 44, height: 44, borderRadius: 12, background: "#1f4bff" }} />
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>MediaForge</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 78, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            Every link, refined into the file you need.
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#b9c6db" }}>
            Instagram Reels · Facebook · YouTube · TikTok · 13 more sites — no login, no cookies
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, fontSize: 24, color: "#8fa2bd" }}>
          <div style={{ display: "flex", padding: "8px 18px", borderRadius: 999, border: "1px solid rgba(239,243,250,0.2)" }}>yt-dlp + FFmpeg</div>
          <div style={{ display: "flex", padding: "8px 18px", borderRadius: 999, border: "1px solid rgba(239,243,250,0.2)" }}>Up to 1920p Reels</div>
          <div style={{ display: "flex", padding: "8px 18px", borderRadius: 999, border: "1px solid rgba(239,243,250,0.2)" }}>Files deleted automatically</div>
        </div>
      </div>
    ),
    size,
  );
}
