import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { MissingPath } from "@/components/site/missing-path";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  const path = (
    <Suspense fallback="this page">
      <MissingPath />
    </Suspense>
  );

  return (
    <Container className="py-32 md:py-44">
      <h1 className="text-2xl font-semibold text-fg">Nothing lives here</h1>
      <pre className="mt-6 max-w-xl overflow-x-auto rounded-lg border border-line bg-surface-1 px-4 py-3 font-mono text-sm leading-6 text-code">
        <span className="text-ok">krish</span>
        <span className="text-fg-subtle">@portfolio ~ $ </span>
        cd {path}
        {"\n"}
        <span className="text-err">zsh: no such file or directory: {path}</span>
      </pre>
      <p className="mt-6 max-w-md text-base text-fg-muted">
        The link may be out of date. Everything on the site is reachable from the home page.
      </p>
      <ButtonLink href="/" variant="secondary" className="mt-8">
        <ArrowLeft aria-hidden />
        cd ~
      </ButtonLink>
    </Container>
  );
}
