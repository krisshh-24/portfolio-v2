"use client";

import { useRef, type ComponentProps, type PointerEvent } from "react";
import { cn } from "@/lib/cn";

/**
 * Surface for the interactive cards. A faint highlight follows the pointer
 * along the border only; position is written to CSS variables, so pointer
 * movement never re-renders React.
 */
export function Card({ className, children, onPointerMove, ...props }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event);
    const el = ref.current;
    if (!el || event.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      className={cn(
        "group/card relative rounded-lg border border-line-strong bg-surface-1",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden
        className="card-spotlight pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-(--duration-slow) group-hover/card:opacity-100"
      />
      {children}
    </div>
  );
}
