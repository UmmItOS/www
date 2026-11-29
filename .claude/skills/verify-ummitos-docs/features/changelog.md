# Changelog

The Changelog page lists every tagged GitHub release of UmmItOS, newest first. Each release shows its tag, its date, the first paragraph of its notes as a summary (none when the notes start with a list or heading), and a collapsible with the full release notes. The newest non-prerelease carries a Latest badge, and a prerelease carries a Pre-release badge.

## Sub-features

- `changelog-list` shows one entry per GitHub release, each with a "Show full notes" control.
- `changelog-latest` marks the newest release with a Latest badge.
- `changelog-links` links each tag to its GitHub release page.
- `changelog-expand` opens and closes the full notes of a release.
- `changelog-frozen-link` reaches the page from a frozen version: frozen versions have no Changelog page or sidebar entry, and their Overview links to the latest one.
- `changelog-fallback` shows a "view them on GitHub" message when no release data could be loaded.

## How to get to it (user POV)

- Choose `Changelog` in the docs sidebar, directly under `Overview`.
- Open `/docs/Changelog`. The homepage does not link to it.
- Follow the Changelog link on the Overview page. Every version's Overview has it, and in a frozen version (`/docs/v1.9.0/Overview`) it is the only way in, because `/docs/v1.9.0/Changelog` is a 404.

## Driving it with drive.mjs

Preconditions:

- `$S/doctor.sh` reports `DOCTOR: OK` and `api.github.com reachable`. The release data is fetched when the site is **built**, so a build made offline shows the fallback.
- The repository has at least 20 releases (29 on 2026-11-29). The page reads at most 100.

- **Open the page.** Open `/docs/Changelog`. Run `goto|/docs/Changelog` then `waitfor|details|10000`. A timeline of releases renders.
- **Count the releases.** Run `assert-count|details|>=|20` and `assert-count|a[href^="https://github.com/UmmItOS/UmmItOS/releases/tag/"]|>=|20`. Every release has an expand control and a release link.
- **Read the Latest badge.** Run `assert-text|section span[class*="px-2.5"]|Latest`. The first release carries the badge.
- **Expand the notes.** Run `assert-count|details[open]|==|0`, `click|details > summary`, then `assert-count|details[open]|==|1` and `assert-count|details[open] li|>=|1`. The first release opens and shows bulleted notes. Run `shot|expanded`.
- **Collapse the notes.** Run `click|details[open] > summary` then `assert-count|details[open]|==|0`. The notes close. Run `shot|collapsed`.
- **From a frozen version.** Run `goto|/docs/v1.9.0/Overview`, `waitfor|#nd-page|8000`, `assert-count|#nd-sidebar a[href="/docs/Changelog"]|==|0`, `click-text|#nd-page a|Changelog`, `assert-url|/docs/Changelog`, `waitfor|details|10000`, then `assert-js|[...document.querySelectorAll('section span')].some(e=>e.textContent==='Latest')`. The reader lands on the latest tree, where the sidebar has the entry. Use single quotes inside `assert-js`: an unquoted attribute value such as `class*=px-2.5` is an invalid selector.
- **Second view.** Compare the tag shown first with `gh api repos/UmmItOS/UmmItOS/releases/latest --jq .tag_name`, and read the expanded screenshot for the same tag and the "Hide full notes" label.

The whole journey, as it was run:

```sh
$S/drive.mjs changelog \
  'goto|/docs/Changelog' \
  'waitfor|details|10000' \
  'assert-count|details|>=|20' \
  'assert-count|a[href^="https://github.com/UmmItOS/UmmItOS/releases/tag/"]|>=|20' \
  'assert-text|section span[class*="px-2.5"]|Latest' \
  'assert-count|details[open]|==|0' \
  'click|details > summary' \
  'assert-count|details[open]|==|1' \
  'assert-count|details[open] li|>=|1' \
  'shot|expanded' \
  'click|details[open] > summary' \
  'assert-count|details[open]|==|0' \
  'shot|collapsed'
```

Static evidence, no clicks needed: `$S/capture.sh /docs/Changelog changelog-static --no-shot` then `$S/expect.sh .verify/evidence/<run-id>/changelog-static.dom.html 'Every tagged release' '>Latest<' '~releases/tag/v[0-9]+\.[0-9]+\.[0-9]+' '!load releases right now'`.

`changelog-fallback` is **not driven**: it needs a build made with `api.github.com` unreachable. If you can produce that build, expect the text `load releases right now` and a link to `https://github.com/UmmItOS/UmmItOS/releases`.

## Gotchas

- The Latest badge is on the first release that is not a prerelease, so `assert-text|section span[class*="px-2.5"]|Latest` fails if the newest release is a prerelease (its badge reads Pre-release).
- `section span.rounded-full` matches the empty timeline **dot** first, not the badge. Use `span[class*="px-2.5"]`.
- Versions, dates and counts change with every release. Assert `>=` counts and `~v[0-9]+\.[0-9]+\.[0-9]+` patterns, never a literal tag. The badge is on whichever release is newest.
- A release with an empty body has no expand control, so the number of `details` can be below the number of tags. Today every release has notes.
- The page shows what the **build** fetched. A release published after the build does not appear until a rebuild (`launch.sh --rebuild`), and in production the page revalidates hourly.
- Unauthenticated GitHub allows 60 requests an hour. Repeated rebuilds can exhaust it and produce the fallback; `doctor.sh` prints the remaining count.
