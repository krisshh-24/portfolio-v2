export type StackGroup = { area: string; items: string[] };

export const stack: StackGroup[] = [
  {
    area: "Platform & CI/CD",
    items: [
      "GitHub Actions",
      "Reusable workflows",
      "Azure Functions",
      "Azure App Service",
      "Deployment slots",
      "Azure Key Vault",
      "Entra ID (OIDC)",
      "Docker",
    ],
  },
  {
    area: "Backend",
    items: [".NET / C#", "Node.js", "Express", "Socket.IO", "FFmpeg", "MongoDB"],
  },
  {
    area: "Frontend",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "React Hook Form", "Zod"],
  },
  {
    area: "Integrations",
    items: ["Stripe", "Clerk", "NextAuth", "Cloudinary", "Resend", "OpenAI", "Gemini"],
  },
  {
    area: "Scripting & tooling",
    items: ["Bash", "PowerShell", "YAML", "Azure CLI", "GitHub CLI", "jq"],
  },
];
