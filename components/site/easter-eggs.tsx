"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { currentGlowTheme, restoreGlowTheme, setGlowTheme } from "@/lib/glow-theme";

const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];

/** Site-wide easter eggs: the Konami code and a note for people who open DevTools. */
export function EasterEggs() {
  const [toast, setToast] = useState<string | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    restoreGlowTheme();

    console.log(
      "%cHey, you opened the console.%c\nThis site is open source: https://github.com/krisshh-24/portfolio-v2\nThe terminal knows more than it lets on. Try `ls -a`.",
      "font: 600 14px/1.6 system-ui; color: #f7f8f8",
      "font: 13px/1.6 ui-monospace, monospace; color: #8a8f98",
    );

    // Listens everywhere, including inside the terminal: it only watches the
    // sequence and never blocks a key, so arrows still scroll and recall history.
    let progress = 0;
    function onKey(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      progress = key === KONAMI[progress] ? progress + 1 : key === KONAMI[0] ? 1 : 0;
      if (progress < KONAMI.length) return;
      progress = 0;
      const next = currentGlowTheme() === "red" ? "indigo" : "red";
      setGlowTheme(next);
      setToast(next === "red" ? "Konami code. The glow is red now." : "Back to indigo.");
      clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setToast(null), 2800);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(hideTimer.current);
    };
  }, []);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <AnimatePresence>
        {toast ? (
          <motion.p
            key={toast}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2.5 rounded-md border border-line-strong bg-surface-1/95 px-3.5 py-2 text-sm text-fg shadow-[0_12px_32px_-12px_rgb(0_0_0/0.8)] backdrop-blur-md"
          >
            <span aria-hidden className="size-2 rounded-full bg-[var(--color-glow-hot)]" />
            {toast}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
