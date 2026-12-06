import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { ArchitectureCard } from "@/components/cards/architecture/architecture-card";
import { StepList } from "@/components/cards/steps/step-list";
import { StreamFlowCard } from "@/components/cards/stream/stream-flow-card";
import { TransformPlayground } from "@/components/cards/transform/transform-playground";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { caseStudies } from "@/content/case-studies";
import { projects } from "@/content/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

function load(slug: string) {
  const index = projects.findIndex((p) => p.slug === slug);
  const study = caseStudies.find((c) => c.slug === slug);
  if (index === -1 || !study) return null;
  return { project: projects[index], study, next: projects[(index + 1) % projects.length] };
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = load(slug);
  if (!data) return {};
  const { project } = data;
  return {
    title: project.name,
    description: `${project.tagline}. ${project.summary}`,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { title: project.name, description: project.tagline, url: `/projects/${project.slug}` },
  };
}

// The shell (back link) is shared by every case study, so client navigations
// paint it instantly; the slug-specific content renders inside Suspense.
export default function CaseStudyPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <article className="pt-10 pb-24 md:pt-16 md:pb-32">
      <Container>
        <Link
          href="/#work"
          className="inline-flex items-center gap-1.5 text-sm text-fg-muted transition-colors duration-(--duration-fast) hover:text-fg"
        >
          <ArrowLeft aria-hidden className="size-3.5" />
          All work
        </Link>
        <Suspense fallback={<CaseStudySkeleton />}>
          <CaseStudy params={params} />
        </Suspense>
      </Container>
    </article>
  );
}

async function CaseStudy({ params }: { params: PageProps<"/projects/[slug]">["params"] }) {
  const { slug } = await params;
  const data = load(slug);
  if (!data) notFound();
  const { project, study, next } = data;

  return (
    <>
      <header className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-8">
          <p className="font-mono text-xs text-fg-subtle">
            Case study · {study.type}
          </p>
          <h1 className="mt-4 text-display font-semibold text-fg">{project.name}</h1>
          <p className="mt-3 text-lg text-fg-muted">{project.tagline}</p>
          <div className="mt-8 space-y-4">
            {study.overview.map((p) => (
              <p key={p} className="max-w-2xl text-base text-fg-muted">
                {p}
              </p>
            ))}
          </div>
        </div>

        <dl className="grid content-start gap-5 border-t border-line pt-6 text-sm lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-2 lg:pl-8">
          <Meta label="Year">{project.year}</Meta>
          <Meta label="Stack">
            <span className="flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <Badge key={s}>{s}</Badge>
              ))}
            </span>
          </Meta>
          <Meta label="Links">
            <span className="flex flex-col gap-1">
              <ExternalLink href={project.repo}>Source on GitHub</ExternalLink>
              {project.live ? <ExternalLink href={project.live}>Live demo</ExternalLink> : null}
            </span>
          </Meta>
        </dl>
      </header>

      <section aria-labelledby="how-heading" className="mt-20 md:mt-28">
        <SubHeading id="how-heading">How it works</SubHeading>
        <div className="mt-6 space-y-6">
          {study.demo === "liveflow" ? <StreamFlowCard /> : null}
          {study.demo === "smartcut" ? (
            <>
              <TransformPlayground />
              <ArchitectureCard />
            </>
          ) : null}
          {study.demo === "steps" && study.steps ? <StepList steps={study.steps} /> : null}
        </div>
      </section>

      <section aria-labelledby="notes-heading" className="mt-20 md:mt-28">
        <SubHeading id="notes-heading">Implementation notes</SubHeading>
        <div className="mt-6 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {study.notes.map((note) => (
            <div key={note.title} className="border-t border-line pt-5">
              <h3 className="text-md font-medium text-fg">{note.title}</h3>
              <p className="mt-2 text-sm text-fg-muted">{note.body}</p>
              {note.file ? (
                <p className="mt-3 font-mono text-2xs break-all text-fg-subtle">{note.file}</p>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="change-heading" className="mt-20 md:mt-28">
        <SubHeading id="change-heading">What I&apos;d change</SubHeading>
        <ul className="mt-6 max-w-3xl space-y-3">
          {study.improvements.map((item) => (
            <li key={item} className="flex gap-3 text-md text-fg-muted">
              <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-fg-subtle" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <nav aria-label="Next project" className="mt-24 border-t border-line pt-8">
        <Link
          href={`/projects/${next.slug}`}
          className="group flex items-center justify-between gap-6 rounded-md"
        >
          <span>
            <span className="block font-mono text-xs text-fg-subtle">Next project</span>
            <span className="mt-1 block text-xl font-semibold text-fg">{next.name}</span>
            <span className="block text-sm text-fg-muted">{next.tagline}</span>
          </span>
          <ArrowRight
            aria-hidden
            className="size-5 shrink-0 text-fg-subtle transition-[color,translate] duration-(--duration-base) group-hover:translate-x-1 group-hover:text-fg"
          />
        </Link>
      </nav>
    </>
  );
}

function CaseStudySkeleton() {
  const bar = "rounded-md bg-surface-2";
  return (
    <div aria-hidden className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="space-y-4 lg:col-span-8">
        <div className={`${bar} h-4 w-48`} />
        <div className={`${bar} h-14 w-64`} />
        <div className={`${bar} h-6 w-96 max-w-full`} />
        <div className={`${bar} mt-8 h-24 max-w-2xl`} />
      </div>
      <div className={`${bar} h-40 lg:col-span-4`} />
    </div>
  );
}

function SubHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="text-xl font-semibold text-fg">
      {children}
    </h2>
  );
}

function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-2xs tracking-[0.06em] text-fg-subtle uppercase">{label}</dt>
      <dd className="mt-1.5 text-fg">{children}</dd>
    </div>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-fg-muted transition-colors duration-(--duration-fast) hover:text-fg"
    >
      {children}
      <ArrowUpRight aria-hidden className="size-3.5" />
    </a>
  );
}
