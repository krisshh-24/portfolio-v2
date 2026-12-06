import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { StreamFlowCard } from "@/components/cards/stream/stream-flow-card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { projects } from "@/content/projects";

export function Work() {
  const featured = projects.find((p) => p.slug === "liveflow")!;

  return (
    <Section
      id="work"
      index="02"
      label="Selected work"
      title="Things I've built."
      description="Side projects across streaming, payments and AI. Each one has a case study covering how it works and what I'd change."
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4 lg:pt-2">
          <p className="font-mono text-xs text-fg-subtle">Featured · {featured.year}</p>
          <h3 className="mt-3 text-xl font-semibold text-fg">{featured.name}</h3>
          <p className="mt-1 text-md text-fg-muted">{featured.tagline}</p>
          <p className="mt-4 text-md text-fg-muted">
            Go live and watch 100 ms chunks travel from the browser&apos;s MediaRecorder through
            Socket.IO into FFmpeg&apos;s stdin, then end the stream to see the shutdown order.
          </p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {featured.stack.map((s) => (
              <Badge key={s}>{s}</Badge>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <ButtonLink href={`/projects/${featured.slug}`} variant="secondary" size="sm">
              Read the case study
              <ArrowRight aria-hidden />
            </ButtonLink>
            <ButtonLink href={featured.repo} target="_blank" rel="noreferrer" variant="ghost" size="sm">
              Source
              <ArrowUpRight aria-hidden />
            </ButtonLink>
          </div>
        </div>
        <div className="min-w-0 lg:col-span-8">
          <StreamFlowCard />
        </div>
      </div>

      <div className="mt-20 md:mt-24">
        <h3 className="font-mono text-xs text-fg-subtle">All projects</h3>
        <ul className="mt-4 border-t border-line">
          {projects.map((project) => (
            <li key={project.slug} className="border-b border-line">
              <Link
                href={`/projects/${project.slug}`}
                className="group -mx-3 grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 rounded-md px-3 py-5 transition-colors duration-(--duration-fast) hover:bg-surface-1 md:grid-cols-[4rem_minmax(0,1fr)_minmax(0,1fr)_auto]"
              >
                <span className="hidden font-mono text-xs text-fg-subtle tabular-nums md:block">
                  {project.year}
                </span>
                <span className="min-w-0">
                  <span className="block text-md font-medium text-fg">{project.name}</span>
                  <span className="block text-sm text-fg-muted">{project.tagline}</span>
                </span>
                <span className="hidden truncate font-mono text-xs text-fg-subtle md:block">
                  {project.stack.join(" · ")}
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 text-fg-subtle transition-[color,translate] duration-(--duration-base) group-hover:translate-x-0.5 group-hover:text-fg"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
