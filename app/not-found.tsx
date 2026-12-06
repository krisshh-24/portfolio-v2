import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  return (
    <Container className="py-32 md:py-44">
      <p className="font-mono text-xs text-fg-subtle">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-fg">This page doesn&apos;t exist.</h1>
      <p className="mt-3 max-w-md text-base text-fg-muted">
        The link may be out of date. Everything on the site is reachable from the home page.
      </p>
      <ButtonLink href="/" variant="secondary" className="mt-8">
        <ArrowLeft aria-hidden />
        Back home
      </ButtonLink>
    </Container>
  );
}
