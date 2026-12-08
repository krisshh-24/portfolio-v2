<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:frontend-quality -->

## Frontend quality gate

This app must look designed, not generated. For any UI work:

1. Load the `frontend-design` skill before starting; follow its plan-first process for new surfaces or significant visual changes.
2. Use `better-ui` for exact radius, shadow, icon, and hover values, and the `motion` skill for animation.
3. For React implementation, follow `vercel-react-best-practices` and `vercel-composition-patterns`.
4. After UI changes, run an `impeccable` critique/audit on the touched surface and a `web-design-guidelines` review; fix findings before finishing.

<!-- END:frontend-quality -->
