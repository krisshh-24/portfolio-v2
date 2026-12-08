"use client";

import { useRef, type ReactNode } from "react";
import { Terminal } from "@/components/cards/terminal/terminal";
import { Container } from "@/components/ui/container";
import { GridField, type GridFieldHandle } from "./grid-field";

/**
 * The hero's interactive layer: a cursor-lit grid behind, the terminal in
 * front, wired so every command briefly brightens the grid. The headline arrives
 * as server-rendered children.
 */
export function HeroStage({ children }: { children: ReactNode }) {
  const grid = useRef<GridFieldHandle>(null);

  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden">
      <GridField ref={grid} />
      <Container className="relative flex flex-col items-center pt-20 pb-20 text-center md:pt-32 md:pb-28">
        {children}
        <div className="mt-14 w-full max-w-3xl text-left md:mt-20">
          <Terminal
            onCommand={() => grid.current?.pulse()}
            className="bg-surface-1/95 backdrop-blur-md"
          />
        </div>
      </Container>
    </section>
  );
}
