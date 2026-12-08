export type StackGroup = { area: string; items: string[] };

export const stack: StackGroup[] = [
  { area: "Frontend", items: ["React", "Next.js", "TypeScript", "Tailwind CSS"] },
  { area: "Backend", items: ["Node.js", ".NET / C#", "MongoDB", "Socket.IO"] },
  { area: "Cloud & DevOps", items: ["GitHub Actions", "Azure", "Docker", "Vercel"] },
  { area: "Integrations", items: ["Stripe", "Clerk", "Cloudinary", "OpenAI"] },
];
