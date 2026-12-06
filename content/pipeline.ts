// Stages of this site's own pipeline: .github/workflows/ci.yml, then Vercel.
// `config` lines are quoted from ci.yml; keep them in sync if the workflow changes.

export type StageId = "trigger" | "setup" | "install" | "lint" | "typecheck" | "build" | "deploy";

export type Stage = {
  id: StageId;
  name: string;
  runner: "GitHub Actions" | "Vercel";
  summary: string;
  config: string;
  failsWhen: string;
};

export const pipeline: Stage[] = [
  {
    id: "trigger",
    name: "Trigger",
    runner: "GitHub Actions",
    summary:
      "Runs on every pull request and every push to main. A newer push to the same branch cancels the run it supersedes, so only the latest commit is checked.",
    config: `on:
  push:
    branches: [main]
  pull_request:

concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true`,
    failsWhen: "Never fails; it decides whether a run starts.",
  },
  {
    id: "setup",
    name: "Setup",
    runner: "GitHub Actions",
    summary:
      "Checks out the commit and installs the Node version pinned in .nvmrc, with the npm cache keyed on the lockfile. The job token is read-only.",
    config: `permissions:
  contents: read

- uses: actions/checkout@v5
- uses: actions/setup-node@v5
  with:
    node-version-file: .nvmrc
    cache: npm`,
    failsWhen: "The commit can't be checked out or .nvmrc names a Node version that doesn't exist.",
  },
  {
    id: "install",
    name: "Install",
    runner: "GitHub Actions",
    summary:
      "Clean install from package-lock.json, so CI builds exactly the dependency tree that was committed.",
    config: `- name: Install
  run: npm ci`,
    failsWhen: "package.json and package-lock.json disagree.",
  },
  {
    id: "lint",
    name: "Lint",
    runner: "GitHub Actions",
    summary: "ESLint with Next.js's core-web-vitals and TypeScript rule sets.",
    config: `- name: Lint
  run: npm run lint`,
    failsWhen: "A rule is broken, e.g. a hook called conditionally or an <img> without alt text.",
  },
  {
    id: "typecheck",
    name: "Typecheck",
    runner: "GitHub Actions",
    summary:
      "Generates Next.js route types first, then runs the compiler with no output. Without typegen, a fresh checkout fails on types like LayoutProps that only exist after a build.",
    config: `- name: Typecheck
  run: npm run typecheck
  # next typegen && tsc --noEmit`,
    failsWhen: "Any type error, including a prop passed to a component that doesn't accept it.",
  },
  {
    id: "build",
    name: "Build",
    runner: "GitHub Actions",
    summary:
      "Production build that prerenders every route. Code is highlighted here, so the browser never downloads a syntax highlighter.",
    config: `- name: Build
  run: npm run build
  env:
    NEXT_TELEMETRY_DISABLED: "1"`,
    failsWhen:
      "A route can't prerender. This caught the OG image reading font files on every request; it now reads them once at module load.",
  },
  {
    id: "deploy",
    name: "Deploy",
    runner: "Vercel",
    summary:
      "Vercel builds every push: a preview URL for each pull request, production for main. Branch protection requires the CI check, so nothing reaches main, and production, without passing it.",
    config: `# Vercel Git integration
pull_request  →  preview deployment
push to main  →  production deployment`,
    failsWhen: "The Vercel build fails; the previous production deployment keeps serving.",
  },
];
