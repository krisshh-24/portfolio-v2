import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./container";

type SectionProps = {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function Section({ id, title, description, children, className }: SectionProps) {
  const headingId = `${id}-heading`;

  return (
    <section id={id} aria-labelledby={headingId} className={cn("py-20 md:py-28", className)}>
      <Container>
        <header className="max-w-2xl">
          <h2 id={headingId} className="text-2xl font-semibold text-fg">
            {title}
          </h2>
          {description ? <p className="mt-3 text-base text-fg-muted">{description}</p> : null}
        </header>
        {children ? <div className="mt-10 md:mt-14">{children}</div> : null}
      </Container>
    </section>
  );
}
