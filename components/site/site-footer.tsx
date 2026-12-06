import { profile } from "@/content/profile";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/brand-icons";
import { Container } from "@/components/ui/container";

const iconLink =
  "grid size-8 place-items-center rounded-md text-fg-subtle transition-colors duration-(--duration-fast) hover:bg-surface-2 hover:text-fg";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <Container className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-fg-subtle">
          {profile.name} · Built with Next.js.{" "}
          <a
            href={`${profile.links.github}/portfolio-v2`}
            target="_blank"
            rel="noreferrer"
            className="text-fg-muted underline decoration-line-bright underline-offset-4 transition-colors duration-(--duration-fast) hover:text-fg hover:decoration-fg-subtle"
          >
            View source
          </a>
        </p>
        <div className="-ml-2 flex items-center gap-1 sm:ml-0 sm:-mr-2">
          <a href={profile.links.github} target="_blank" rel="noreferrer" aria-label="GitHub" className={iconLink}>
            <GitHubIcon className="size-4" />
          </a>
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className={iconLink}>
            <LinkedInIcon className="size-4" />
          </a>
        </div>
      </Container>
    </footer>
  );
}
