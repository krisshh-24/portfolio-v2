// Every claim here is checked against the project's source, not its README.

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  stack: string[];
  repo: string;
  live?: string;
  year: number;
};

export const projects: Project[] = [
  {
    slug: "smartcut",
    year: 2025,
    name: "SmartCut",
    tagline: "AI image editor SaaS with credit-based billing",
    summary:
      "Five Cloudinary AI transformations (restore, generative fill, object remove, recolor, background remove), each costing one credit. Clerk handles auth and syncs users through a signed webhook. Stripe Checkout sells credit packs, and its webhook records the transaction and tops up the balance.",
    stack: ["Next.js", "TypeScript", "Clerk", "Stripe", "Cloudinary", "MongoDB"],
    repo: "https://github.com/krisshh-24/image-edit-saas",
  },
  {
    slug: "liveflow",
    year: 2025,
    name: "LiveFlow",
    tagline: "Browser-to-YouTube live streaming without WebRTC",
    summary:
      "The browser records camera and mic in 100 ms WebM chunks and sends them over Socket.IO. A Node server pipes them into FFmpeg, which encodes H.264 + AAC at zero-latency settings and pushes FLV over RTMP to YouTube. Frontend and backend each ship as a Docker image.",
    stack: ["React", "Node.js", "Socket.IO", "FFmpeg", "RTMP", "Docker"],
    repo: "https://github.com/krisshh-24/LiveStreamApp",
  },
  {
    slug: "whispr",
    year: 2025,
    name: "Whispr",
    tagline: "Anonymous messaging with AI-suggested prompts",
    summary:
      "Anyone can send a message to a public profile, and owners can switch off incoming messages. Sign-up sends a verification email through Resend, and sign-in is NextAuth credentials with bcrypt-hashed passwords. Message suggestions come from GPT-4o on the edge runtime.",
    stack: ["Next.js", "TypeScript", "NextAuth", "MongoDB", "Resend", "AI SDK"],
    repo: "https://github.com/krisshh-24/WhisprApp",
  },
  {
    slug: "git-critic",
    year: 2025,
    name: "Git Critic",
    tagline: "Compare two GitHub profiles and get roasted",
    summary:
      "Fetches two GitHub profiles and their repositories from the GitHub API, then has Gemini write a comparison roast.",
    stack: ["Next.js", "GitHub API", "Gemini"],
    repo: "https://github.com/krisshh-24/github-roaster",
    live: "https://gitcritic.vercel.app",
  },
];

export const projectSlugs = projects.map((p) => p.slug);
