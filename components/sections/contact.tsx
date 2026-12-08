import { ArrowUpRight, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/brand-icons";
import { Section } from "@/components/ui/section";
import { profile } from "@/content/profile";
import { ContactForm } from "./contact-form";

const links = [
  { href: `mailto:${profile.email}`, label: profile.email, icon: Mail, external: false },
  { href: profile.links.github, label: "github.com/krisshh-24", icon: GitHubIcon, external: true },
  { href: profile.links.linkedin, label: "LinkedIn", icon: LinkedInIcon, external: true },
];

export function Contact() {
  return (
    <Section
      id="contact"
      title={
        <>
          Say hello. <span className="text-fg-muted">The form goes straight to my inbox.</span>
        </>
      }
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <ul className="space-y-1 lg:col-span-4">
          {links.map(({ href, label, icon: Icon, external }) => (
            <li key={href}>
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group -mx-2 flex items-center gap-3 rounded-md px-2 py-2 text-md text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-1 hover:text-fg"
              >
                <Icon aria-hidden className="size-4 shrink-0 text-fg-subtle group-hover:text-fg-muted" />
                <span className="min-w-0 truncate" translate="no">
                  {label}
                </span>
                {external ? <ArrowUpRight aria-hidden className="ml-auto size-3.5 text-fg-subtle" /> : null}
              </a>
            </li>
          ))}
        </ul>
        <div className="min-w-0 lg:col-span-8">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
