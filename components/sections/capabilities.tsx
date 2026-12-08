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
      title={
        <>
          Behind the scenes. <span className="text-fg-muted">Real code, a real pipeline, a real system.</span>
        </>
      }
      description="Click around; nothing here can break."
    >
      <div className="space-y-24 md:space-y-32">
        <Row title="Real code, explained" body="Excerpts from my projects, with what each one does.">
          <CodeCard />
        </Row>

        <Row
          title="Every change is checked before it goes live"
          body="This site's own release pipeline. Press run, or add a bug and watch it get caught."
          reverse
        >
          <PipelineCard />
        </Row>

        <Row
          title="How a paid app fits together"
          body="SmartCut, an AI photo editor I built. Click any part to see what it does."
          stacked
        >
          <ArchitectureCard />
        </Row>
      </div>
    </Section>
  );
}

function Row({
  title,
  body,
  reverse,
  stacked,
  children,
}: {
  title: string;
  body: string;
  reverse?: boolean;
  /** Text above a full-width card, for content that needs the room. */
  stacked?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div
        className={cn(
          stacked ? "lg:col-span-12" : "lg:col-span-4 lg:pt-2",
          reverse && "lg:order-last",
        )}
      >
        <div className={cn(stacked && "max-w-xl")}>
          <h3 className="text-xl font-semibold text-fg">{title}</h3>
          <p className="mt-3 text-md text-fg-muted">{body}</p>
        </div>
      </div>
      <div className={cn("min-w-0", stacked ? "lg:col-span-12" : "lg:col-span-8")}>{children}</div>
    </div>
  );
}
