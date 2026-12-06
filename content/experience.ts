// The client is confidential: never name it or describe it identifiably.

export const experience = [
  {
    company: "Adrosonic",
    role: "Software Developer",
    title: "Research & Innovation Engineer",
    summary:
      "Co-lead of a shared CI/CD engine for an enterprise client's .NET estate: reusable GitHub Actions workflows that build, test and deploy services to Azure, so service repos stop maintaining their own pipelines.",
    highlights: [
      "Three reusable engines (CI, CD and slot swap) consumed through thin caller workflows, so onboarding a service is three short files.",
      "Four-step config chain that validates, flattens and secret-scans settings at build time, then applies them as the complete set at deploy time.",
      "Zero stored cloud credentials: OIDC workload identity federation per environment, and a GitHub App in place of personal access tokens.",
      "Approval-gated staging and prod, slot-based go-live with one-step rollback, and a deployment record for every change.",
    ],
  },
] as const;
