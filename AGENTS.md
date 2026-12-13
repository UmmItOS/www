# UmmItOS Docs — Agent Guide

**Astro 7 + Fumapress (managed Fumadocs) + Tailwind v4.** Docs site for the UmmItOS Linux distro.

## Commands

| Action | Command | Note |
|---|---|---|
| Dev | `bun run dev` | `astro dev` on `:4321` |
| Build | `bun run build` | `astro build` → `dist/` |
| Preview | `bun run preview` | `astro preview` serves `dist/` |
| Install | `bun install` | No `postinstall`; nothing is generated on install |

No `test`, `typecheck`, or `lint` scripts, and `astro build` does not typecheck. `tsconfig.json` extends `astro/tsconfigs/strict` and includes the generated `.astro/types.d.ts`.

## CI / Deploy

- **CI** (`.github/workflows/ci.yml`): push/PR to `master` → `bun install --frozen-lockfile` → `bun run build`.
- **Pre-commit** (`.husky/pre-commit`): `bun run build` (Husky v9).
- **Deploy**: Vercel auto-deploys on push to `master` (dashboard-connected).

## Content

- **MDX**: `content/docs/` — edit `.mdx` and `meta.json` alongside.
- **`meta.json`** controls sidebar nav. Keys match directory basenames or `.mdx` filenames (no extension).
- **Versions**: Docs are versioned: `content/docs/(latest)/` holds the current docs at unversioned URLs (`/docs/Installation`; the `(latest)` folder name is not part of the URL), and each `content/docs/vX.Y.Z/` is a frozen older version at `/docs/vX.Y.Z/...`. Each has `"root": true` in its `meta.json`, which makes Fumadocs list it in the version dropdown at the top of the sidebar; the `(latest)` title is the current UmmItOS version. Edit `(latest)` for new content. Freeze a version with `.claude/skills/release/freeze-docs-version.sh vX.Y.Z` (see the `release` skill).
- **Content collections**: `src/content.config.ts` defines the `docs` and `meta` collections over `content/docs/` (Fumadocs Astro loaders). Astro syncs them into the gitignored `.astro/` cache during dev/build; add/rename/delete of MDX needs no extra step.
- **Routing**: There is no catch-all page. Docs pages are served by the managed Fumapress routes configured in `press.config.tsx`; the homepage is `src/pages/index.astro`.
- **Frontmatter**: Fumadocs default schema (`title`, `description`).

## Architecture

- **Config**: `astro.config.mjs` registers the Fumapress integration (collections dir `content/docs`, `lastModified: true`) and the Tailwind Vite plugin. `press.config.tsx` holds the managed route config: SEO head tags, version-change marks, search and theme provider props, and the preset sitemap/OG overrides.
- **Source**: `src/lib/source.ts` builds the Fumadocs `source` (base URL `/docs`) from the Astro content collections. The custom OG endpoint and SEO helpers read pages from it.
- **Aliases**: `@/` → `src/` (tsconfig `paths`). There is no `@/.source` alias.
- **Components**: Astro layouts/pages plus React islands via `@astrojs/react`. The homepage YouTube player hydrates with `client:load`; `video.tsx`, `repo-card.tsx`, `releases.tsx` and `shot.tsx` are used as MDX components through `src/components/mdx.tsx`. The Fumadocs template scaffold (theme-toggle, collapsible, scroll-area, popover, button, toc-thumb, cn/is-active/merge-refs helpers) was deleted as unused.
- **CSS**: Tailwind v4 via the `@tailwindcss/vite` plugin in `astro.config.mjs` (`src/app.css` is the entry). Fumadocs CSS vars (`bg-fd-background`, `text-fd-foreground`, `border-fd-border`, etc.). No `tailwind.config.*` or PostCSS config.
- **Icons**: `@iconify/react`.
- **Theme**: Dark-only. The homepage layout hardcodes `class="dark"` on `<html>`; docs pages get `defaultTheme: 'dark'` with system theme disabled and the theme switch off in `press.config.tsx`.
- **Version badge and build time**: Fetched/computed at build time in the `src/pages/index.astro` frontmatter. The version comes from `src/lib/version.ts` (GitHub `/releases/latest`, falling back to `v0.7.0`); `Last built` is the build timestamp. There is no revalidation or Suspense boundary.
- **Search**: Managed static search from the Fumapress preset (`type: 'static'` in `press.config.tsx`). The preset generates the static index at build (`/api/search.json`); there is no custom search route. Vim-style `/` hotkey.
- **SEO and link previews**: `src/lib/seo.ts` holds the site URL, the title and description limits (60 and 160 characters), the search-title overrides and the data for each card. A page's search title and description come from its frontmatter (`description` is rewritten per page; `SEARCH_TITLES` overrides short titles). Docs pages get a preset-managed WebP card (`recommendedPreset` `ogImage` in `press.config.tsx`, rendered from the `OgCard` node); the homepage card and the legacy `/og/<page>.png` paths come from the custom prerendered endpoint `src/pages/og/[...slug].png.ts` (takumi-js; Inter and JetBrains Mono in `src/assets/og/`, with their licences in `NOTICE.md`), drawn from the first clip poster or still on the page. Frozen versions use a canonical link to the latest page and its image, and are left out of the sitemap (the preset's sitemap entry returns nothing for frozen pages, so the sitemap lists the latest docs only). `robots.txt` is the preset-managed default. Check it with `.claude/skills/verify-ummitos-docs/scripts/seo-check.mjs`.
