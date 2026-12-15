---
name: verify-ummitos-docs
description: Launch the UmmItOS docs website (Astro + Fumapress managed Fumadocs, deployed at docs.ummit.dev) as an isolated local instance, drive it in headless Chromium the way a user does, and capture screenshot, DOM and transcript proof. Use when a change to a docs page, MDX content, the sidebar, the Changelog, the homepage, an embedded video or image, or search must be proven in the running site, not only by `bun run build`.
---

# Verify the UmmItOS docs site

You are proving behavior of a **static Astro + Fumapress docs site**: the homepage (`/`, `src/pages/index.astro`), MDX docs pages (`/docs/**`, from `content/docs/`, served by the managed Fumapress routes in `press.config.tsx`), a Changelog built from the GitHub Releases API, embedded clips and screenshots, and site search. There is no login, database or user data. The site is read-only, so verification never mutates app state; the only files a run creates live under `.verify/` (gitignored).

All helpers live in this skill's `scripts/` folder. Run every command from the repo root, with:

```sh
S=.claude/skills/verify-ummitos-docs/scripts
```

## Quick start

```sh
$S/launch.sh                                  # build if stale, serve on 127.0.0.1:3100
$S/doctor.sh                                  # must end with: DOCTOR: OK
$S/drive.mjs <label> 'goto|/docs' ...         # drive it like a user (see Drive)
$S/capture.sh /docs/Changelog changelog-static   # static DOM + screenshot of one page
$S/expect.sh <file.dom.html> 'text' '~regex'  # assertions over a captured DOM
$S/media-check.sh                             # every image/video the pages reference is served
$S/seo-check.mjs                               # titles, descriptions, canonical links and og images of every page
$S/cleanup.sh                                 # stop what you started; evidence is kept
```

Then pick the recipe for the feature you changed in [`features/README.md`](features/README.md). A proof that drives one convenient entry point is incomplete when the map lists others.

## Launch

`$S/launch.sh [--port 3100] [--rebuild]`

- Builds into its **own dist dir** with `astro build --outDir .verify/astro`, only when that build is missing or older than the sources (`src`, `content`, `public`, `astro.config.mjs`, `press.config.tsx`, `package.json`, `bun.lock`, `tsconfig.json`). After a successful build it touches `.verify/astro/.build-marker`, the freshness marker `doctor.sh` also compares against. `--rebuild` forces it. A build takes roughly 10 to 60 seconds.
- Starts `astro preview --outDir .verify/astro --ignore-lock --port 3100 --host 127.0.0.1` in its own session. `--ignore-lock` keeps the preview in the foreground under the recorded pid (a preview launched from an agent shell would otherwise daemonize and orphan the pid) and writes no preview lock file. State: `.verify/run/server.pid`, `port`, `run-id`, `build-rev`, `server.log`.
- **Ready** means `GET /` answered 200 within 60 seconds. It prints `ready http://127.0.0.1:3100 rev=<sha>[+dirty] run=<id>`. `+dirty` means uncommitted changes under `src`, `content`, `public`, `astro.config.mjs` or `press.config.tsx` are in the build.
- From a clean checkout it needs `bun install` done once; there is no source-generation step on install (Astro syncs the content collections into `.astro/` during build). The build also needs the network (GitHub Releases for the Changelog) and full git history (the per-page "Last updated" line).
- The build writes only gitignored output (`.verify/astro/` and the `.astro/` cache), so a run leaves no tracked diff.
- **Isolation.** It never touches `dist/` or a dev server on `:3000`, and binds only to loopback. There is **one instance per checkout** (state is in `.verify/run`); a second `launch.sh` reports "already running". For parallel runs use a separate `git worktree`. Never drive an instance this run did not start.

## Doctor

`$S/doctor.sh` is read-only and answers "is this instance worth driving?". Run it first, and again whenever anything looks off. It checks: the pid is alive; port 3100 is **owned by that pid**; the build revision against `HEAD`; the build is not stale; `/`, `/docs`, `/docs/Installation` and `/docs/Changelog` return 200; and whether `api.github.com` is reachable (WARN only). It ends `DOCTOR: OK` or `DOCTOR: FAIL` and exits non-zero on FAIL. Feature health, such as whether search returns results, is deliberately **not** in the doctor: it belongs to the feature recipes so one broken feature cannot block the rest.

## Drive

Pick the lightest tool that proves the behavior:

| Need | Tool |
|---|---|
| Click, type, press keys, expand things, follow links | `drive.mjs` |
| Static page evidence (DOM + screenshot) and text assertions | `capture.sh` + `expect.sh` |
| Every referenced image or video is actually served | `media-check.sh` |

**`drive.mjs <label> <step>...`** launches its own headless Chromium (own profile, stopped when it ends), runs the steps in order and stops at the first failure, saving `<label>.fail.png` and `<label>.fail.dom.html`. A step is `name|arg|arg`; quote it, since `|` separates the arguments.

| Step | Meaning |
|---|---|
| `goto\|/docs/Changelog` | open a site path and wait for load |
| `waitfor\|css[\|ms]` | wait until the selector exists (default 8000 ms) |
| `click\|css` / `click-text\|css\|substring` | click the first match / the first match whose text contains the substring |
| `press\|/` | keypress on the page: `/`, `Escape`, `Enter` or one character |
| `type\|install` | type into the focused element |
| `assert-count\|css\|>=\|20` | match count; operators `== >= <= > <` |
| `assert-text\|css\|substring` | first match's text contains it |
| `assert-url\|/docs/Packages` | path starts with it (waits up to 5 s) |
| `assert-js\|expression` | page JavaScript must be truthy (may contain `\|`) |
| `viewport\|width\|height` | resize the page (the window starts at 1500x1000) |
| `count\|css`, `text\|css`, `sleep\|ms` | print a count / print text / wait |
| `shot\|name`, `dom\|name` | save `<label>.<name>.png` / `.dom.html` |

**Stable handles on this site** (prefer these over position or coordinates): `#nd-sidebar` (sidebar), `#nd-page` (page body), `#nd-sidebar a[data-active="true"]` (current page), `button[data-search-full]` and `input[role="combobox"][aria-label="Search"]` (search), `#fd-search-list` (results, `hidden` when empty), `details > summary` (Changelog notes), `button[aria-label^="Play"]` (YouTube lite embed), `figure[data-clip] video` and `figure figcaption` (clips and stills), `figure[data-clip] button` and `input[type=range]` (clip player overlay). Page text is the best handle for content.

**`capture.sh <path> <label> [--size 1500x2000] [--budget 5000] [--no-shot] [--no-dom]`** writes `<label>.dom.html` (DOM after scripts ran) and `<label>.png`. `--budget` is virtual time in ms for client fetches and icon requests to finish. **`expect.sh <dom> <needle>...`**: `text` must appear, `!text` must not, `~regex` must match, `!~regex` must not; it saves `<dom>.expect.txt` and exits 1 on any failure.

## Evidence

Everything a run proves lands in **`.verify/evidence/<run-id>/`** (gitignored, and never deleted by cleanup):

- `<label>.steps.txt`: the transcript, one PASS or FAIL line per step.
- `<label>.<name>.png` / `.dom.html`: screenshots and DOM; `<label>.fail.*` on a failure.
- `*.expect.txt`, `media-check.txt`, `INDEX.tsv`, and `server.log` (copied in at cleanup).

Proof standards:

- **Exercise the real user path.** Search is proven by opening the dialog and typing, not by fetching `/api/search.json`. Navigation is proven by clicking the sidebar link, not by requesting the URL.
- **Capture the action and the resulting state**, not just the final screen: the transcript plus a screenshot that shows the app (title or sidebar visible).
- **Add a second view** where one exists: `gh api repos/UmmItOS/UmmItOS/releases/latest --jq .tag_name` against the homepage badge; `git log -1 --format=%cI -- content/docs/<file>` against "Last updated"; `curl -I` for an asset.
- **No mocks.** The site calls real services (GitHub, Iconify, YouTube). If one is unreachable, report the unmet precondition; do not count that run as a pass.
- There is **no dry-run or test mode**, and nothing to restore: the site is read-only.
- Report the build revision from `launch.sh`, the evidence paths, and any feature you did not drive, with the reason. Never report a skipped entry point as verified through another path.

## Cleanup

`$S/cleanup.sh [--purge]` signals only the process group of the pid recorded by `launch.sh` (never by process name), copies `server.log` into the evidence folder, removes run state and browser profiles, keeps `.verify/astro` so the next launch is fast (`--purge` deletes it), and confirms the port is released. Run it after a failed attempt too, so nothing is stranded. To check that no browser was left behind use `pgrep -x chromium`; `pgrep -f` matches your own shell and gives false alarms.

## Gotchas that apply everywhere

- **Never rebuild into the directory a server is serving from.** `astro preview` serves files from disk per request, so rebuilding under a running preview (the served `.verify/astro`, or `dist/` for a hand-run preview) makes pages 404 mid-build. This skill builds into `.verify/astro` and rebuilds only when nothing is running (the already-running guard); if you build by hand into a served dir, restart the server afterwards.
- **A reverted file still makes the build look stale.** Editing a source file and restoring it with `git checkout` (for example while proving a check catches a break) leaves a newer timestamp, so `doctor.sh` reports `STALE build`. The content is the same, but relaunch with `launch.sh --rebuild` before driving.
- **`drive.mjs press` takes only `/`, `Escape`, `Enter` or one character.** For a chord such as Ctrl+K dispatch the event with `assert-js`. Dialogs fade out, so `sleep|1000` after `Escape` before asserting they are gone.
- **Do not free a port with `fuser -k` or `pkill astro`.** It kills other people's servers. Use `cleanup.sh`.
- **Content moves daily.** Release versions, dates and counts change. Assert patterns (`~v[0-9]+\.[0-9]+\.[0-9]+`), never a literal version.
- **Network dependencies.** Build time: GitHub Releases API (Changelog). Browser runtime: `api.github.com` (repo card on the Overview page), `api.iconify.design` (every icon), `youtube.com` and `img.youtube.com`. Offline, icons render blank and the Changelog shows its fallback; report that as an unmet precondition. The unauthenticated GitHub limit is 60 requests an hour, and `doctor.sh` shows what is left.
- **Clips in view play, so a screenshot shows a mid-clip frame.** Prove clips by markup, served assets and a decode check (`assert-js` with `readyState`), not by a visual match.
- **`Last built` on the homepage is the time of the isolated build**, not production's. "Last updated on" needs full git history.
- The pre-commit hook runs a full `bun run build`; it is unrelated to verification.

## Feature map

[`features/README.md`](features/README.md) is the maintained source for what to verify and how: Changelog, docs navigation, homepage, embedded media, search, and SEO and link previews. Keep the map honest as the app changes with `/maintain-verification-skill`.
