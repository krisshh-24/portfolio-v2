import type { ReactNode } from "react";
import { ArchitectureCard } from "@/components/cards/architecture/architecture-card";
import { CodeCard } from "@/components/cards/code/code-card";
import { PipelineCard } from "@/components/cards/pipeline/pipeline-card";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/cn";

export function Capabilities() {
  return (
    <Section
      id="capabilities"
      index="01"
      label="Capabilities"
      title="Engineering, shown rather than listed."
      description="Real code from my projects, the pipeline that ships this site, and the architecture of a SaaS I built. Everything below is interactive."
    >
      <div className="space-y-24 md:space-y-32">
        <Row
          eyebrow="Code"
          title="Reading the code is the fastest interview."
          body="Three excerpts copied verbatim from my repositories, each pinned to the commit it came from, with what the code actually produces underneath."
          points={[
            "Spawning FFmpeg and feeding it a live socket stream",
            "Mapping a verified Stripe webhook to credits",
            "Streaming model output from an edge route",
          ]}
        >
          <CodeCard />
        </Row>

        <Row
          eyebrow="Delivery"
          title="Every change to this site goes through the same gate."
          body="This is the GitHub Actions workflow in this repository, then Vercel. Run it, or inject a type error and watch the pipeline stop before production."
          points={[
            "Superseded runs cancelled per branch",
            "Lockfile-exact installs, read-only token",
            "Lint, typecheck and a full prerender before deploy",
          ]}
          reverse
        >
          <PipelineCard />
        </Row>

        <Row
          eyebrow="Architecture"
          title="SmartCut, from upload to credit balance."
          body="An AI image editor SaaS: Clerk for auth, Cloudinary for storage and transformations, Stripe for credit packs, MongoDB behind server actions. Pick a component, or step through a request."
          points={[
            "Webhooks from Clerk and Stripe, each verified",
            "Uploads go straight to Cloudinary, not through the server",
            "One credit per transformation, tracked with $inc",
          ]}
          stacked
        >
          <ArchitectureCard />
        </Row>
      </div>
    </Section>
  );
}

function Row({
  eyebrow,
  title,
  body,
  points,
  reverse,
  stacked,
  children,
}: {
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
  reverse?: boolean;
  /** Text above a full-width card, for content that needs the room. */
  stacked?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div
        className={cn(
          stacked ? "lg:col-span-12 lg:grid lg:grid-cols-12 lg:gap-12" : "lg:col-span-4 lg:pt-2",
          reverse && "lg:order-last",
        )}
      >
        <div className={cn(stacked && "lg:col-span-5")}>
          <p className="font-mono text-xs text-fg-subtle">{eyebrow}</p>
          <h3 className="mt-3 text-xl font-semibold text-fg">{title}</h3>
          <p className="mt-3 text-md text-fg-muted">{body}</p>
        </div>
        <ul
          className={cn(
            "mt-5 space-y-2 border-l border-line pl-4 text-sm text-fg-muted",
            stacked && "lg:col-span-5 lg:col-start-8 lg:mt-0 lg:self-end",
          )}
        >
          {points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
      <div className={cn("min-w-0", stacked ? "lg:col-span-12" : "lg:col-span-8")}>{children}</div>
    </div>
  );
}
