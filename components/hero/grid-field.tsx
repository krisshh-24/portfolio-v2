"use client";

import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { GLOW_PULSE_EVENT } from "@/lib/glow-theme";

// A faint grid, with a flashlight that brightens the lines under the cursor.
// `pulse()` briefly widens and brightens the lit area; the terminal calls it
// whenever a command runs.

export type GridFieldHandle = { pulse: () => void };

const CELL = 64;

const gridLines = (color: string) =>
  `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`;

export function GridField({ ref }: { ref?: Ref<GridFieldHandle> }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const energy = useMotionValue(0);
  const radius = useTransform(energy, [0, 1], [260, 440]);
  const litOpacity = useTransform(energy, [0, 1], [0.9, 1]);
  const mask = useMotionTemplate`radial-gradient(circle ${radius}px at var(--gx, 50%) var(--gy, 38%), black, transparent)`;

  function pulse() {
    if (reduce) return;
    animate(energy, [energy.get(), 1, 0], { duration: 0.9, times: [0, 0.2, 1], ease: "easeOut" });
  }

  useImperativeHandle(ref, () => ({ pulse }));

  // Theme changes (the `theme` command, the Konami code) pulse the grid too.
  useEffect(() => {
    window.addEventListener(GLOW_PULSE_EVENT, pulse);
    return () => window.removeEventListener(GLOW_PULSE_EVENT, pulse);
  });

  useEffect(() => {
    if (reduce) return;
    const el = root.current;
    if (!el) return;
    let frame = 0;
    function onMove(event: PointerEvent) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = el!.getBoundingClientRect();
        el!.style.setProperty("--gx", `${event.clientX - rect.left}px`);
        el!.style.setProperty("--gy", `${event.clientY - rect.top}px`);
      });
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduce]);

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Resting grid: faint, fading out towards the bottom. */}
      <div
        className="absolute inset-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,black,transparent)]"
        style={{ backgroundImage: gridLines("var(--color-line-strong)"), backgroundSize: `${CELL}px ${CELL}px` }}
      />
      {/* Lit grid: the same lines in the accent, revealed around the cursor. Always
          rendered so server and client markup match; CSS hides it for reduced motion. */}
      <motion.div
        className="absolute inset-0 motion-reduce:hidden"
        style={{
          backgroundImage: `radial-gradient(circle at var(--gx, 50%) var(--gy, 38%), color-mix(in oklab, var(--color-glow) 14%, transparent), transparent 320px), ${gridLines("color-mix(in oklab, var(--color-glow-hot) 60%, transparent)")}`,
          backgroundSize: `100% 100%, ${CELL}px ${CELL}px, ${CELL}px ${CELL}px`,
          maskImage: mask,
          WebkitMaskImage: mask,
          opacity: litOpacity,
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-canvas" />
    </div>
  );
}
