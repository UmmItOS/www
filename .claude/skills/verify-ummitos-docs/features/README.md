# UmmItOS docs verification map

This directory is the maintained source for verifying the user-facing behavior of the UmmItOS docs site. Read the index before driving the app, then use the matching feature file as the recipe. Helper scripts and their invocation are in [`../SKILL.md`](../SKILL.md); `S` below is `.claude/skills/verify-ummitos-docs/scripts`, run from the repo root.

## Baseline preconditions

- Launch with `$S/launch.sh`. The site is then at `http://127.0.0.1:3100`, built into the isolated dist dir `.verify/astro`.
- Run `$S/doctor.sh` and require `DOCTOR: OK`, with the build revision equal to `HEAD` (or the `+dirty` you expect).
- Network is required: `api.github.com` (Changelog data, repo card), `api.iconify.design` (icons), `youtube.com` (homepage video). If one is unreachable, report the unmet precondition.
- There is no seed data and no state to restore. The site is read-only.
- Never drive an instance this run did not start (`.verify/run/server.pid` and `port` identify it).
- Release content changes daily, so assert patterns, never a literal version or date.

## Driving conventions

- Start every recipe from a fresh `goto`; recipes do not depend on each other.
- Prefer ARIA labels and stable ids (`#nd-sidebar`, `button[data-search-full]`, `button[aria-label^="Play"]`) over CSS classes or position. The Changelog badge is the one place a class substring is the only handle.
- Treat every `drive.mjs` step as literal and quote it; `|` separates the arguments.
- Give each journey its own label. Transcripts and screenshots are named after it.
- Run interaction through `drive.mjs`, static evidence through `capture.sh` and `expect.sh`, and whole-site asset checks through `media-check.sh`.

## Proof and skip reporting

- Capture the user action and the resulting state: the `<label>.steps.txt` transcript plus a screenshot that shows the app.
- Record the feature ID and entry point in the label, for example `search-hotkey`.
- A mutation does not exist here, so the second view is a read of an independent source: `gh api` for versions, `curl -I` for assets, `git log` for last-updated.
- Report an unreachable path with the attempted command and the unmet precondition.
- Do not report a skipped entry point as verified through a different path. A search proof that only fetches `/api/search.json` is not a search proof.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behavior. It then uses exactly four H2 sections in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with drive.mjs`, `Gotchas`.

## Features

- [Changelog](./changelog.md) covers the release timeline, the Latest and Pre-release badges, release links, expanding full notes, reaching the page from a frozen version, and the fallback.
- [Docs navigation](./docs-navigation.md) covers the sidebar groups, the version dropdown, the active page, previous and next links, the edit link, and the last-updated line.
- [Homepage](./homepage.md) covers the hero and version badge, the build time, the install command, the lazy video, and the links into the docs.
- [Embedded media](./embedded-media.md) covers clips and stills on feature pages, the Overview player and repository card, and an asset check over the latest docs and every frozen version.
- [SEO and link previews](./seo.md) covers each page's title and description, the og and twitter tags, canonical links, the sitemap, robots.txt and the 1200x630 card images.
- [Search](./search.md) covers opening search by button and by `/` (not Ctrl+K), matching, opening a result, the empty state, and closing.

## Proof status (build `b5d5777`, 2026-11-29 UTC; created at `bae0d23`)

| Feature | Journeys run | Result |
|---|---|---|
| Changelog | `changelog`, `changelog-from-frozen`, frozen `/Changelog` is a 404 | pass |
| Docs navigation | `nav-installation`, `nav-versions`, `nav-version-missing`, `nav-latest-changes` | pass |
| Homepage | `home-hero`, `home-static` (link counts, build time format) | pass |
| Embedded media | `media-desktop-shell`, `media-still`, `media-scroll`, `media-overview`, `media-frozen`, `media-check.sh` | pass |
| SEO and link previews | `seo-check.mjs` (25 pages, 25 cards), and a run with a 263-character description, which it failed | pass |
| Search | `search-hotkey` (with a wait after Escape), `search-keys` (Ctrl+K) | pass |
| Search | `search-match`, `search-open2` (Enter), `search-empty` | pass |

Not driven: the Changelog fallback (needs an offline build), the table of contents, the player's touch overlay (`DRIVE_TOUCH=1`), the search arrow-key selection, and the cap on search results. Read from the source but not run, so not recorded as fact: how many rows a query can return.
