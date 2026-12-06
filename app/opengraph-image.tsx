import { profile } from "@/content/profile";
import { ogSize, renderOg } from "@/lib/og";

export const alt = `${profile.name} — ${profile.role}`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOg({ eyebrow: profile.role, title: profile.name, subtitle: profile.summary });
}
