import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name} — ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Read once at module scope (outside the request) so the image prerenders at build time.
const [regular, semibold] = await Promise.all(
  ["Inter-400.ttf", "Inter-600.ttf"].map((file) =>
    readFile(join(process.cwd(), "assets/fonts", file)),
  ),
);

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#08090a",
          color: "#f7f8f8",
          fontFamily: "Inter",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 56,
              height: 56,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#151618",
              border: "2px solid #2c2d30",
              borderRadius: 12,
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            {profile.initials}
          </div>
          <div style={{ fontSize: 26, color: "#8a8f98" }}>{profile.role}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 88, fontWeight: 600, letterSpacing: -3, lineHeight: 1 }}>
            {profile.name}
          </div>
          <div style={{ fontSize: 34, color: "#8a8f98", maxWidth: 900, lineHeight: 1.35 }}>
            {profile.summary}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
