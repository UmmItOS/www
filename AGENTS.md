# UmmItOS Docs — Agent Guide

**Next.js 16 App Router + Fumadocs + Tailwind v4.** Docs site for the UmmItOS Linux distro.

## Commands

| Action | Command | Note |
|---|---|---|
| Dev | `bun run dev` | Turbopack on `:3000` |
| Dev (fast FS) | `bun run dev:fast` | Uses `/tmp/ummitos-next` for slow drives |
| Build | `bun run build` | Runs TypeScript checks |
| Install | `bun install` | Runs `postinstall` → regenerates `.source/` |

No `test`, `typecheck`, `lint`, or `preview` scripts. TS checks happen during `next build`. All scripts inject `NODE_OPTIONS=--no-deprecation` (DEP0205 from `fumadocs-mdx` on Node 26+).

## CI / Deploy

- **CI** (`.github/workflows/ci.yml`): push/PR to `master` → `bun install --frozen-lockfile` → `bun run build`.
- **Pre-commit** (`.husky/pre-commit`): `bun run build` (Husky v9).
- **Deploy**: Vercel auto-deploys on push to `master` (dashboard-connected).

## Content

- **MDX**: `content/docs/` — edit `.mdx` and `meta.json` alongside.
- **`meta.json`** controls sidebar nav. Keys match directory basenames or `.mdx` filenames (no extension).
- **Versions**: Docs are versioned: `content/docs/(latest)/` holds the current docs at unversioned URLs (`/docs/Installation`; the `(latest)` folder name is not part of the URL), and each `content/docs/vX.Y.Z/` is a frozen older version at `/docs/vX.Y.Z/...`. Each has `"root": true` in its `meta.json`, which makes Fumadocs list it in the version dropdown at the top of the sidebar; the `(latest)` title is the current UmmItOS version. Edit `(latest)` for new content. Freeze a version with `.claude/skills/release/freeze-docs-version.sh vX.Y.Z` (see the `release` skill).
- **Regenerate**: `bun install` runs `postinstall` → `fumadocs-mdx` scans `content/` → produces `.source/` (gitignored). Run after add/rename/delete of MDX.
- **Catch-all route**: `src/app/docs/[[...slug]]/page.tsx`.
- **Frontmatter**: Fumadocs default schema (`title`, `description`).

## Architecture

- **Aliases**: `@/` → `src/`, `@/.source` → `.source/index.ts`.
- **Components**: Server components by default. Only `src/components/youtube-player.tsx`, `src/components/video.tsx` (docs clips: play on scroll, player bar), `src/components/repo-card.tsx` and `src/components/latest-changes-notice.tsx` (sidebar list of pages changed since the previous version, hidden on frozen versions) are `'use client'`; the Fumadocs template scaffold (theme-toggle, collapsible, scroll-area, popover, button, toc-thumb, cn/is-active/merge-refs helpers) was deleted as unused.
- **CSS**: Tailwind v4 via `postcss.config.mjs`. Fumadocs CSS vars (`bg-fd-background`, `text-fd-foreground`, `border-fd-border`, etc.). No `tailwind.config.*`.
- **Icons**: `@iconify/react`.
- **Theme**: Dark-only, hardcoded `dark` class on `<html>` (handled by Fumadocs `RootProvider`). Theme toggle removed from navbar.
- **Version badge**: Fetched from `api.github.com/repos/UmmItOS/UmmItOS/releases/latest` via `src/lib/version.ts` (1h revalidate), through a `<Suspense>` boundary on the home page. Falls back to `v0.7.0`.
- **Search**: Orama via Fumadocs `createFromSource`, `force-static` at `src/app/api/search/route.ts` (English language), vim-style `/` hotkey.
- **SEO and link previews**: `src/lib/seo.ts` holds the site URL, the title and description limits (60 and 160 characters), the search-title overrides and the data for each card. A page's search title and description come from its frontmatter (`description` is rewritten per page; `SEARCH_TITLES` overrides short titles). Each latest page and the homepage get a 1200x630 card from `src/app/og/[[...slug]]/route.tsx` (`next/og`; Inter and JetBrains Mono in `src/assets/og/`, with their licences in `NOTICE.md`), drawn from the first clip poster or still on the page. Frozen versions use a canonical link to the latest page and its image, and are left out of `sitemap.ts`. Check it with `.claude/skills/verify-ummitos-docs/scripts/seo-check.mjs`.
