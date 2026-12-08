"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { innerWorld } from "@/content/about";

const IDLE_MS = 7000;
const MAX_DRIFTS = 2;
const ACTIVITY = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
const noopSubscribe = () => () => {};

/**
 * When the visitor goes still while the "Off the clock" section is on screen,
 * the page drifts away (dims and softens) and one line appears. Any movement
 * brings it straight back. Armed only while `target` is in view, so it never
 * fades a page someone is reading elsewhere; off for reduced motion.
 */
export function Drift({ targetId }: { targetId: string }) {
  const [drifting, setDrifting] = useState(false);
  // False during server render and hydration, true afterwards: the portal
  // target (document.body) only exists in the browser.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const count = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = document.getElementById(targetId);
    if (!target) return;

    let inView = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const root = document.documentElement;

    function stop() {
      clearTimeout(timer);
      if (root.dataset.drift) {
        delete root.dataset.drift;
        setDrifting(false);
      }
    }

    function arm() {
      clearTimeout(timer);
      if (!inView || count.current >= MAX_DRIFTS) return;
      timer = setTimeout(() => {
        count.current += 1;
        root.dataset.drift = "true";
        setDrifting(true);
      }, IDLE_MS);
    }

    function onActivity() {
      stop();
      arm();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) arm();
        else stop();
      },
      { threshold: 0.5 },
    );
    observer.observe(target);
    ACTIVITY.forEach((type) => window.addEventListener(type, onActivity, { passive: true }));

    return () => {
      observer.disconnect();
      ACTIVITY.forEach((type) => window.removeEventListener(type, onActivity));
      clearTimeout(timer);
      delete root.dataset.drift;
    };
  }, [targetId]);

  // Portalled to <body>: the drift filters <main>, which would otherwise blur
  // this overlay and break its fixed positioning. Rendered only while drifting,
  // so it can never be left visible by a missed style or transition.
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {drifting ? (
        <motion.div
          key="drift"
          aria-hidden
          className="pointer-events-none fixed inset-0 z-50 grid place-items-center px-6 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 1.8, delay: 0.8, ease: [0.65, 0, 0.35, 1] } }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
        >
          <div>
            <p className="text-2xl font-semibold text-fg">{innerWorld.drift}</p>
            <p className="mt-3 text-base text-fg-muted">{innerWorld.driftSub}</p>
            <p className="mt-10 text-sm text-fg-subtle">Move, scroll or tap to come back.</p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
