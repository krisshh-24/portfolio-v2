import Link from "next/link";
import { Menu } from "lucide-react";
import { navItems, profile } from "@/content/profile";
import { ButtonLink } from "@/components/ui/button";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { Container } from "@/components/ui/container";
import { ClosePopoverOnNavigate } from "./close-popover-on-navigate";
import { Logo } from "./logo";

const navLink =
  "rounded-md px-3 py-1.5 text-sm text-fg-muted transition-colors duration-(--duration-fast) hover:text-fg";

export function SiteHeader() {
  return (
    <header className="header-scroll sticky top-0 z-40 h-(--header-height)">
      <Container className="flex h-full items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={navLink}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={profile.links.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub profile"
            className="hidden size-8 place-items-center rounded-md text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-2 hover:text-fg sm:grid"
          >
            <GitHubIcon className="size-4" />
          </a>
          <ButtonLink href="/#contact" variant="primary" size="sm">
            Get in touch
          </ButtonLink>
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}

/** Native popover: no client JS, light-dismiss and Esc handled by the browser. */
function MobileNav() {
  return (
    <div className="md:hidden">
      <button
        type="button"
        popoverTarget="mobile-nav"
        aria-label="Open navigation"
        className="grid size-8 place-items-center rounded-md text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-2 hover:text-fg"
      >
        <Menu className="size-4" aria-hidden />
      </button>
      <nav
        id="mobile-nav"
        popover="auto"
        aria-label="Primary"
        className="inset-auto top-[calc(var(--header-height)-0.25rem)] right-4 m-0 w-56 rounded-lg border border-line-strong bg-surface-1 p-1.5 text-fg shadow-[0_16px_40px_rgb(0_0_0/0.5)]"
      >
        <ul className="flex flex-col">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="block rounded-md px-3 py-2 text-md text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-2 hover:text-fg"
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li className="mt-1 border-t border-line pt-1">
            <a
              href={profile.links.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-md text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-2 hover:text-fg"
            >
              <GitHubIcon className="size-4" />
              GitHub
            </a>
          </li>
        </ul>
      </nav>
      <ClosePopoverOnNavigate id="mobile-nav" />
    </div>
  );
}
