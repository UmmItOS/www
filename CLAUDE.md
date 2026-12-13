# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

See [AGENTS.md](./AGENTS.md) for the full guide. Key points:

## Commands

- **Dev**: `bun run dev` (`astro dev`, `:4321`).
- **Build**: `bun run build` (`astro build` → `dist/`). There is no separate `typecheck`/`lint`/`test` script, and the build does not typecheck.
- **Preview**: `bun run preview` (`astro preview` serves `dist/`).
- **Install**: `bun install` — no `postinstall`; Astro syncs the content collections into `.astro/` during dev/build. Add/rename/delete of MDX needs no extra step.
- CI and the Husky pre-commit hook both run `bun run build`; Vercel auto-deploys on push to `master`.
- TypeScript is v7: `tsconfig.json` extends `astro/tsconfigs/strict`, must not use `baseUrl`, and all `paths` targets must be relative (`./…`).

## Architecture

Astro 7 + Fumapress (managed Fumadocs) + Tailwind v4 docs site for the UmmItOS Linux distro.

- **Content**: MDX lives in `content/docs/`. Docs are versioned: `content/docs/(latest)/` holds the current docs at unversioned URLs (`/docs/Installation`; the `(latest)` folder name is not part of the URL), and each `content/docs/vX.Y.Z/` is a frozen older version at `/docs/vX.Y.Z/...`. Each has `"root": true` in its `meta.json`, which makes Fumadocs list it in the version dropdown at the top of the sidebar; the `(latest)` title is the current UmmItOS version. Edit `(latest)` for new content. Freeze a version with `.claude/skills/release/freeze-docs-version.sh vX.Y.Z` (see the `release` skill). `meta.json` files control sidebar nav (keys match directory basenames or `.mdx` filenames without extension). Pages are served by the managed Fumapress routes from `press.config.tsx`; there is no catch-all page.
- **Content collections**: `src/content.config.ts` defines `docs`/`meta` collections over `content/docs/`; `src/lib/source.ts` builds the Fumadocs `source` from them (base URL `/docs`). `@/` → `src/`.
- **Components**: Astro layouts/pages plus React islands via `@astrojs/react` (homepage YouTube player `client:load`; `video.tsx`/`repo-card.tsx` as MDX components via `src/components/mdx.tsx`); the unused Fumadocs template scaffold was removed.
- **CSS**: Tailwind v4 via the `@tailwindcss/vite` plugin in `astro.config.mjs`, no `tailwind.config.*` or PostCSS config. Use Fumadocs CSS vars (`bg-fd-background`, `text-fd-foreground`, `border-fd-border`, …).
- **Theme**: Dark-only, hardcoded `dark` class on `<html>` for the homepage; docs pages use the preset dark theme with the switch off.
- **Version badge**: fetched at build time in the `src/pages/index.astro` frontmatter from GitHub `/releases/latest` via `src/lib/version.ts`, falling back to `v0.7.0`; `Last built` is the build timestamp from the same frontmatter.
- **Search**: managed static search from the Fumapress preset (`type: 'static'` in `press.config.tsx`); the preset generates `/api/search.json` at build and `src/pages/api/search.ts` serves the same index at the legacy `/api/search` path.
- **SEO and link previews**: `src/lib/seo.ts` holds the site URL, the title and description limits (60 and 160 characters), the search-title overrides and the data for each card. A page's search title and description come from its frontmatter (`description` is rewritten per page; `SEARCH_TITLES` overrides short titles). Docs and homepage cards come from the custom prerendered endpoint `src/pages/og/[...slug].png.ts` (takumi-js; Inter and JetBrains Mono in `src/assets/og/`, with their licences in `NOTICE.md`), drawn from the first clip poster or still on the page; the preset WebP image route is disabled. Frozen versions use a canonical link to the latest page and its image, and are left out of the sitemap (latest only, through the preset). `robots.txt` is preset-managed with `/api/` disallowed. Check it with `.claude/skills/verify-ummitos-docs/scripts/seo-check.mjs`.
