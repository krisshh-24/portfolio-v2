import type { GlowTheme } from "@/components/cards/terminal/commands";

const KEY = "glow-theme";
export const GLOW_PULSE_EVENT = "glow:pulse";

/** Recolour the hero glow and remember the choice for this visitor. */
export function setGlowTheme(theme: GlowTheme) {
  const root = document.documentElement;
  if (theme === "red") root.dataset.glow = "red";
  else delete root.dataset.glow;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Storage can be unavailable (private mode); the theme still applies.
  }
  window.dispatchEvent(new Event(GLOW_PULSE_EVENT));
}

export function currentGlowTheme(): GlowTheme {
  return document.documentElement.dataset.glow === "red" ? "red" : "indigo";
}

export function restoreGlowTheme() {
  try {
    if (localStorage.getItem(KEY) === "red") document.documentElement.dataset.glow = "red";
  } catch {
    // Ignore unavailable storage.
  }
}
