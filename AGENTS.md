<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Git workflow for agents

`main` is protected on GitHub: you can't push to it directly. Every change goes through a PR.

1. Start from the latest `main`: `git switch main && git pull`.
2. Create a branch: `git switch -c <type>/<short-desc>`, e.g. `feat/vm-list`.
3. Before committing, run: `pnpm exec biome check --write && pnpm typecheck && pnpm build`.
4. Commit only when the user asks. Message format: `<type>: <summary>`, where type is `feat`, `fix`, `chore`, `docs`, `refactor` or `ci`.
5. Push the branch and open a PR: `git push -u origin <branch>`, then `gh pr create --fill`.
6. Merge only when the user asks: `gh pr merge --squash --delete-branch`.
7. Sync back: `git switch main && git fetch && git reset --hard origin/main`.

Never:

- Add `Co-authored-by: Claude …` or "Generated with Claude Code" to commits or PRs.
- Push to `main`, or change GitHub settings, unless the user asks.

## Frontend rules for agents

- **Design spec**: `docs/superpowers/specs/2026-12-27-frontend-v1-design.md` is the source of truth for pages, layout and theme. `/preview` (`src/app/preview/page.tsx`) is a throwaway mockup of it; delete it once the real shell exists.
- **Theme**: light mode only. Use the tokens in `src/app/globals.css` (`primary`, `muted`, `border`, `page`, `success`, `warning`, `destructive`), never hard-coded colors. Radius is 4px. Fonts are IBM Plex Sans and IBM Plex Mono.
- **Blue is for actions only**: buttons, links that do something, selected rows. Names, labels, numbers and the sidebar stay in normal text colors.
- **Components**: use shadcn components first (`pnpm dlx shadcn@latest add <name>`), then run `pnpm exec biome check --write`.
- **Data**: no backend yet. Pages call typed functions in `src/lib/data/`, never raw fake arrays.
- **UI text** is in English. The project name is "PrivateCloud Console" (short name `pcc`).
- **Don't start the dev server** (`pnpm dev`). Tell the user the command and URL, and verify with lint, typecheck and build. Take browser screenshots only when the user asks.

## Code conventions

- **Structure**: pages with the shell go in `src/app/(console)/...`; shared components in `src/components/`; typed fake data in `src/lib/data/`.
- **Naming**: files are kebab-case (`instance-table.tsx`); components are PascalCase (`InstanceTable`).
- **Server first**: components are Server Components by default. Add `"use client"` only for state, effects, event handlers or browser APIs, and keep that component small.
- **Forms**: submit through server actions; validate input with zod on the server.
- **Tests**: Vitest for `src/lib/data/` (`pnpm test`, files `*.test.ts` next to the code). UI is checked by eye.
- **Empty states**: every list page shows an empty state when it has no rows.
