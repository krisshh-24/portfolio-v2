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

<!-- BEGIN:git-workflow -->

## Branches, commits and pull requests

`main` is always deployable. Nobody commits to it directly: every change goes through a pull request, and CI must pass before merging.

### Branch names

Use `<type>/<short-description>`, lowercase words joined by hyphens:

| Type | For | Example |
|---|---|---|
| `feature/` | New sections, pages or behaviour | `feature/hero-section` |
| `fix/` | Bugs and broken behaviour | `fix/safari-drift-overlay` |
| `content/` | Copy and wording changes only | `content/wording-audit` |
| `refactor/` | Code restructuring with no visible change | `refactor/terminal-commands` |
| `chore/` | Dependencies, config, tooling, CI | `chore/upgrade-next` |
| `docs/` | Documentation only | `docs/readme` |
| `hotfix/` | Urgent fix for something live on `main` | `hotfix/contact-form-500` |

CI rejects pull requests from branches that don't match `^(feature|fix|content|refactor|chore|docs|hotfix)/[a-z0-9][a-z0-9.-]*$`.

**Agents:** work on the branch your workspace was created with. If you need a new branch, name it by this rule; never use generated names. One branch per task, so parallel agents never share one.

### Commits

Conventional Commits: `<type>: <summary>` in the imperative, e.g. `feat: add off-the-clock section`, `fix: hide drift overlay in Safari`. Types: `feat`, `fix`, `content`, `refactor`, `chore`, `docs`, `ci`, `perf`, `test`.

Never add `Co-Authored-By` trailers or any AI attribution to commits or pull requests.

### Pull requests

- Title in the same format as a commit message.
- Squash-merge into `main` with a clean message, then delete the branch.

<!-- END:git-workflow -->
