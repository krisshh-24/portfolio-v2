import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./container";

type SectionProps = {
  id: string;
  /** Two-digit index shown in the mono label, e.g. "02". */
  index: string;
  label: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function Section({
  id,
  index,
  label,
  title,
  description,
  children,
  className,
}: SectionProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("py-20 md:py-32", className)}
    >
      <Container>
        <header className="max-w-2xl">
          <SectionLabel index={index}>{label}</SectionLabel>
          <h2 id={headingId} className="mt-5 text-2xl font-semibold text-fg">
            {title}
          </h2>
          {description ? (
            <p className="mt-4 text-base text-fg-muted">{description}</p>
          ) : null}
        </header>
        {children ? <div className="mt-12 md:mt-16">{children}</div> : null}
      </Container>
    </section>
  );
}

export function SectionLabel({
  index,
  children,
}: {
  index: string;
  children: ReactNode;
}) {
  return (
    <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.06em] text-fg-subtle">
      <span className="text-fg-muted">{index}</span>
      <span aria-hidden className="h-px w-6 bg-line-bright" />
      <span>{children}</span>
    </p>
  );
}
