import { ArrowRight } from "lucide-react";
import { Terminal } from "@/components/cards/terminal/terminal";
import { ButtonLink } from "@/components/ui/button";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { Container } from "@/components/ui/container";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";

export function Hero() {
  const job = experience[0];

  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(var(--color-line)_1px,transparent_1px),linear-gradient(90deg,var(--color-line)_1px,transparent_1px)] bg-size-[64px_64px] mask-[radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]"
      />

      <Container className="relative grid items-center gap-12 pt-16 pb-20 md:pt-24 md:pb-28 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface-1 py-1 pr-3 pl-2 text-xs text-fg-muted">
            <span className="size-1.5 rounded-full bg-ok" aria-hidden />
            {job.role} at {job.company}
          </p>

          <h1 id="hero-heading" className="mt-6 text-display font-semibold text-fg">
            Delivery pipelines at work.{" "}
            <span className="text-fg-muted">Full-stack products on the side.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base text-fg-muted">
            I&apos;m {profile.name}. At {job.company} I co-lead a shared CI/CD engine: reusable
            GitHub Actions workflows that test, package and deploy .NET services to Azure behind
            approval gates and slot swaps, with zero stored cloud credentials. Outside work I build
            full-stack products with Next.js, Node and FFmpeg.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/#capabilities" variant="primary">
              See how I work
              <ArrowRight aria-hidden />
            </ButtonLink>
            <ButtonLink
              href={profile.links.github}
              target="_blank"
              rel="noreferrer"
              variant="secondary"
            >
              <GitHubIcon />
              GitHub
            </ButtonLink>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <Terminal />
        </div>
      </Container>
    </section>
  );
}
