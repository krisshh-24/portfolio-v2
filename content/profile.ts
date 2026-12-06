export const profile = {
  name: "Krish Sagar",
  initials: "KS",
  role: "Software Engineer",
  employer: "Adrosonic",
  summary:
    "Software engineer building CI/CD platform tooling and full-stack web products.",
  email: "sagarkrish2408@gmail.com",
  links: {
    github: "https://github.com/krisshh-24",
    linkedin: "https://www.linkedin.com/in/krish-sagar-8b182a25b",
  },
} as const;

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const navItems = [
  { href: "/#capabilities", label: "Capabilities" },
  { href: "/#work", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#stack", label: "Stack" },
] as const;
