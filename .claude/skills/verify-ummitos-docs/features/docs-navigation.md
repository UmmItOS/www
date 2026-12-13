# Docs navigation

Every docs page shares one shell: a sidebar that groups pages under INSTALL, CONFIGURE and DEVELOP, with a version dropdown at the top, and highlights the current page, previous and next links at the bottom, a "Found an issue? Edit this page" link to the page's source on GitHub, and a "Last updated on" date taken from git.

## Sub-features

- `nav-sidebar-groups` shows the page tree with the INSTALL, CONFIGURE and DEVELOP group labels.
- `nav-versions` switches between the latest docs (labelled with the current UmmItOS version) and the frozen versions, and keeps the reader on the same page. A page the older version does not have (for example `configuration/wallpaper` in v1.5.0) leads to that version's front page, not a 404. Frozen versions have no Changelog entry.
- `nav-active-page` highlights the page the reader is on.
- `nav-sidebar-click` opens another page from the sidebar without a full reload.
- `nav-prev-next` links to the neighbouring pages at the bottom of the page.
- `nav-edit-link` links to the page's `.mdx` source on GitHub.
- `nav-last-updated` shows "Last updated on" with the date of the page's last commit.
- `nav-latest-changes` marks, in every version's sidebar, each page that changed since that version's previous version with a pill at the end of its row that says Added (emerald), Updated (violet) or Removed (rose) next to a dot of the same colour. Each folder and each group label (INSTALL, CONFIGURE, DEVELOP) that holds a changed page gets a dot of the most important status inside it, Removed before Added before Updated, with the status word for screen readers. A removed page has no row, so only the folders it lived in get the Removed dot. It compares each folder in `content/docs/meta.json` with the next one, ignores `Changelog.mdx` and the freeze script's `/docs/<version>` link rewrite on both sides, and the earliest version with no predecessor carries no marks.

## How to get to it (user POV)

- Choose `Read Documentation` on the homepage, which opens `/docs`.
- Open any `/docs/<Page>` URL directly, for example `/docs/Installation`.
- Use the sidebar links, the previous and next links, the version dropdown, or search.

## Driving it with drive.mjs

Preconditions:

- `$S/doctor.sh` reports `DOCTOR: OK`.
- The checkout has full git history, or `nav-last-updated` shows no date.

- **Open a page.** Open `/docs/Installation`. Run `goto|/docs/Installation` then `waitfor|#nd-sidebar|8000`. The sidebar and page render.
- **Read the groups.** Run `assert-text|#nd-sidebar|Install` and `assert-text|#nd-sidebar|Configure` and `assert-text|#nd-sidebar|Develop`. All three group labels are present.
- **Read the active page.** Run `assert-count|#nd-sidebar a[href="/docs/Installation"]|==|1` and `assert-text|#nd-sidebar a[data-active="true"]|Installation`. The current page is the one active link.
- **Read previous and next.** Run `assert-count|a[href="/docs/Prerequisites"]|>=|2` and `assert-count|a[href="/docs/Post-install"]|>=|2`. Each neighbour is linked from the sidebar and from the bottom of the page.
- **Read the edit link.** Run `assert-count|a[href="https://github.com/UmmItOS/www/blob/master/content/docs/(latest)/Installation.mdx"]|==|1`. One link points at the page's source file.
- **Read last updated.** Run `sleep|1500` (the date is written after hydration), `assert-text|#nd-page|Last updated on`, then run `shot|page`. The date is on the page. Second view: `git log -1 --format=%cI -- 'content/docs/(latest)/Installation.mdx'` (quote the path) gives roughly the commit time it reflects; the page skips commits that left the file's content unchanged and follows renames, so a copied frozen page shows the copy's date.
- **Follow a sidebar link.** Run `click|#nd-sidebar a[href="/docs/Packages"]`, `assert-url|/docs/Packages`, `assert-text|h1|Packages`, `assert-text|#nd-sidebar a[data-active="true"]|Packages`, then `shot|after-sidebar-click`. The URL, the title and the highlighted link all move to the new page.

- **Switch version.** Run `goto|/docs/Installation`, `click-text|#nd-sidebar button|v1.9.1`, `waitfor|a[href="/docs/v1.9.0/Installation"]|5000`, `click|a[href="/docs/v1.9.0/Installation"]`, `assert-url|/docs/v1.9.0/Installation`, `assert-count|#nd-sidebar a[href="/docs/Changelog"]|==|0`, and `assert-count|a[href="https://github.com/UmmItOS/www/blob/master/content/docs/v1.9.0/Installation.mdx"]|==|1`. Back through the dropdown, `click|a[href="/docs/Installation"]` returns to the latest page. On a frozen page the sidebar and neighbour links carry `/docs/v1.9.0/...`, so the selectors in the other steps apply to the latest version only. From `/docs/configuration/wallpaper` the v1.5.0 option links to `/docs/v1.5.0`.

- **Read the latest change marks.** For v1.13.0 against v1.12.1 there are 9 Updated pages, nothing Added or Removed: Getting Started, Overview, Prerequisites, Installation, Staying Updated, Desktop Shell, Shell tools, Common Software Keybindings and Development. Run `goto|/docs/Installation`, `waitfor|#nd-sidebar [data-latest-change]|8000`, `assert-count|#nd-sidebar [data-latest-change]|==|9`, `assert-count|#nd-sidebar [data-latest-change="updated"]|==|9`, `assert-count|#nd-sidebar a[href="/docs/configuration/quickshell"] [data-latest-change="updated"]|==|1`, `assert-text|#nd-sidebar a[href="/docs/configuration/quickshell"] [data-latest-change]|Updated`, `assert-count|#nd-sidebar a[href="/docs/Packages"] [data-latest-change]|==|0`, then the dots: `assert-count|#nd-sidebar p [data-latest-change-dot="updated"]|==|3` (INSTALL, CONFIGURE, DEVELOP), `assert-count|#nd-sidebar button [data-latest-change-dot="updated"]|==|2` (the Configuration folder and its Keybindings folder), `assert-count|#nd-sidebar [data-latest-change-dot]|==|5`, `assert-js|getComputedStyle(document.querySelector('#nd-sidebar [data-latest-change]')).display !== 'none'`, `assert-js|[...document.querySelectorAll('[data-latest-change],[data-latest-change-dot]')].filter((e) => !e.closest('#nd-sidebar') && e.offsetParent !== null).length === 0` (the hidden copies in the page footer and mobile header stay hidden), then `shot|latest-changes`. Then on an intermediate frozen page run `goto|/docs/v1.12.0/Installation`, `waitfor|#nd-sidebar [data-latest-change]|8000`, `assert-count|#nd-sidebar [data-latest-change]|==|7` (1 Added and 6 Updated against v1.11.0), and `assert-count|#nd-sidebar a[href="/docs/v1.12.0/configuration/meetings"] [data-latest-change="added"]|==|1`. On the earliest version run `goto|/docs/v1.5.0/Installation`, `waitfor|#nd-sidebar|8000`, and `assert-count|[data-latest-change],[data-latest-change-dot]|==|0`. Second view: `git diff --no-index --stat 'content/docs/v1.12.1' 'content/docs/(latest)'` lists those 9 pages plus `Changelog.mdx`, `meta.json` and the pages that differ only by the link rewrite, which the marks ignore.

The whole journey, as it was run:

```sh
$S/drive.mjs nav-installation \
  'goto|/docs/Installation' \
  'waitfor|#nd-sidebar|8000' \
  'assert-text|#nd-sidebar|Install' \
  'assert-text|#nd-sidebar|Configure' \
  'assert-count|#nd-sidebar a[href="/docs/Installation"]|==|1' \
  'assert-text|#nd-sidebar a[data-active="true"]|Installation' \
  'assert-count|a[href="/docs/Prerequisites"]|>=|2' \
  'assert-count|a[href="/docs/Post-install"]|>=|2' \
  'assert-count|a[href="https://github.com/UmmItOS/www/blob/master/content/docs/(latest)/Installation.mdx"]|==|1' \
  'assert-text|#nd-page|Last updated on' \
  'shot|page' \
  'click|#nd-sidebar a[href="/docs/Packages"]' \
  'assert-url|/docs/Packages' \
  'assert-text|h1|Packages' \
  'assert-text|#nd-sidebar a[data-active="true"]|Packages' \
  'shot|after-sidebar-click'
```

To cover more pages without writing a journey each, `$S/media-check.sh` already visits every sidebar page and fails if one does not respond.

## Gotchas

- The group labels render uppercase through CSS, but the text is `Install` and `Configure`. Assert the mixed-case text.
- `Installation` and `Post-install` appear three times each as links (sidebar, neighbour link, and the page's own text), so assert `>=`, not `==`, on neighbour links.
- Pages whose MDX body starts with its own `#` heading render two `h1` elements, so `h1` is only unambiguous on pages like `Packages`.
- The sidebar is the source of truth for which pages exist. A page missing from `content/docs/(latest)/meta.json` (or its version's own `meta.json`) renders but has no sidebar link.
- "Last updated on" depends on git history at build time. On a shallow clone the line is simply absent, which is a precondition failure, not a pass.
- The edit link is built from the file path, so a renamed or moved page changes its URL, and a frozen page links to its own folder (`content/docs/v1.9.0/...`), not to `(latest)`.
- The latest change marks live in the page tree's names, so the breadcrumb, the previous and next cards and the mobile TOC header also hold them, hidden by CSS outside `#nd-sidebar` and `#nd-sidebar-mobile`. Scope mark counts to `#nd-sidebar`. Every page's inline tree payload names the marks as text, so grep the rendered elements, not the raw HTML.
- The dropdown trigger has no id or label: find it by its text (`v1.9.1`, or whichever version is open). Its popover is outside `#nd-sidebar`, so match the options with a global `a[href]`.
