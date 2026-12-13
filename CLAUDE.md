# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

See [AGENTS.md](./AGENTS.md) for the full guide. Key points:

## Commands

- **Dev**: `bun run dev` (Turbopack, `:3000`). `bun run dev:fast` uses `/tmp/ummitos-next` for slow drives.
- **Build**: `bun run build` — also runs TypeScript checks (there is no separate `typecheck`/`lint`/`test` script).
- **Install**: `bun install` — `postinstall` runs `fumadocs-mdx` to regenerate the gitignored `.source/`. Re-run after any add/rename/delete of MDX content.
- All scripts inject `NODE_OPTIONS=--no-deprecation` to silence DEP0205 from `fumadocs-mdx` on Node 26+.
- CI and the Husky pre-commit hook both run `bun run build`; Vercel auto-deploys on push to `master`.
- TypeScript is v7: `tsconfig.json` must not use `baseUrl`, and all `paths` targets must be relative (`./…`). Adding `baseUrl` back breaks `next build`.

## Architecture

Next.js 16 App Router + Fumadocs + Tailwind v4 docs site for the UmmItOS Linux distro.

- **Content**: MDX lives in `content/docs/`. Docs are versioned: `content/docs/(latest)/` holds the current docs at unversioned URLs (`/docs/Installation`; the `(latest)` folder name is not part of the URL), and each `content/docs/vX.Y.Z/` is a frozen older version at `/docs/vX.Y.Z/...`. Each has `"root": true` in its `meta.json`, which makes Fumadocs list it in the version dropdown at the top of the sidebar; the `(latest)` title is the current UmmItOS version. Edit `(latest)` for new content. Freeze a version with `.claude/skills/release/freeze-docs-version.sh vX.Y.Z` (see the `release` skill). `meta.json` files control sidebar nav (keys match directory basenames or `.mdx` filenames without extension). Served through the catch-all route `src/app/docs/[[...slug]]/page.tsx`.
- **Source generation**: `fumadocs-mdx` scans `content/` → produces `.source/` (aliased as `@/.source`). `@/` → `src/`.
- **Components**: Server components by default. Only `src/components/youtube-player.tsx`, `src/components/video.tsx` (docs clips: play on scroll, player bar), `src/components/repo-card.tsx` and `src/components/latest-changes-notice.tsx` (sidebar list of pages changed since the previous version, hidden on frozen versions) are client components; the unused Fumadocs template scaffold was removed.
- **CSS**: Tailwind v4 via `postcss.config.mjs`, no `tailwind.config.*`. Use Fumadocs CSS vars (`bg-fd-background`, `text-fd-foreground`, `border-fd-border`, …).
- **Theme**: Dark-only, hardcoded `dark` class on `<html>`; toggle removed from navbar.
- **Version badge**: fetched from GitHub `/releases/latest` via `src/lib/version.ts` (1h revalidate), falling back to `v0.7.0`. Rendered through a `<Suspense>` boundary on the home page — only streams a loading skeleton on non-static renders.
- **Search**: Orama via Fumadocs `createFromSource`, `force-static` at `src/app/api/search/route.ts`.
- **SEO and link previews**: `src/lib/seo.ts` holds the site URL, the title and description limits (60 and 160 characters), the search-title overrides and the data for each card. A page's search title and description come from its frontmatter (`description` is rewritten per page; `SEARCH_TITLES` overrides short titles). Each latest page and the homepage get a 1200x630 card from `src/app/og/[[...slug]]/route.tsx` (`next/og`; Inter and JetBrains Mono in `src/assets/og/`, with their licences in `NOTICE.md`), drawn from the first clip poster or still on the page. Frozen versions use a canonical link to the latest page and its image, and are left out of `sitemap.ts`. Check it with `.claude/skills/verify-ummitos-docs/scripts/seo-check.mjs`.
