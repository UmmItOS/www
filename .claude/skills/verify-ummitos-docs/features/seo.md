# SEO and link previews

Every page carries a search title and description, Open Graph and Twitter tags, a canonical link, and a 1200x630 card image that chat apps and social sites show when the link is shared. `robots.txt` and `sitemap.xml` point search engines at the latest docs.

## Sub-features

- `seo-meta` gives each page a `<title>` of at most 60 characters (the page title, or a keyword title from `SEARCH_TITLES`, plus `| UmmItOS Docs`) and a description of 50 to 160 characters from its frontmatter.
- `seo-og` sets `og:title`, `og:description`, `og:url`, `og:site_name`, `og:locale`, `og:image` (with width, height and alt) and `twitter:card` as `summary_large_image`.
- `seo-image` serves `/og/<page>.png` as a 1200x630 PNG under 3 MB for every page of the latest docs, plus `/og/home.png`.
- `seo-canonical` makes the canonical link the page's own URL, and for a frozen version the same page in the latest docs. A frozen page shares the latest page's image and has its version in its title.
- `seo-sitemap` lists the homepage and the latest pages only. `robots.txt` is the preset-managed default and names the sitemap.

## How to get to it (user POV)

- Paste a page link into a chat app, or a social post, and read the preview card.
- View the page source of any page, or open `/og/<page>.png`, `/sitemap.xml` and `/robots.txt` directly.

## Driving it with drive.mjs

Preconditions:

- `$S/doctor.sh` reports `DOCTOR: OK`, and the build is current (`launch.sh --rebuild` after any change to a page, `src/lib/seo.ts` or the card).

- **Whole site.** Run `$S/seo-check.mjs`. It reads `/sitemap.xml`, checks every page and card as above, then the homepage, a frozen page (`/docs/v1.9.0/Installation` points to `/docs/Installation` and `/og/Installation.png`), `robots.txt` and that no title repeats. It prints `SEO: OK` or one line per failure, and exits 1 on a failure.
- **Look at a card.** Run `curl -s localhost:3100/og/configuration/lock-screen.png -o card.png` and open the file. The title is in Inter, the version and domain in JetBrains Mono, and the page's own screenshot is on the right.
- **Second view.** The tags a crawler reads are in the HTML: `curl -s localhost:3100/docs/Installation | grep -oE '<(title|meta (name|property)="(description|og:[a-z:]+|twitter:[a-z:]+)"|link rel="canonical")[^>]*>'`.

Recorded run: 25 pages and 25 cards (11.1 MB in all) passed on build `6dd3266+dirty`. A run with a 263-character description failed as expected, and an earlier run without `og:site_name` failed on all 25 pages.

## Gotchas

- A page's own `openGraph` replaces the site-wide one, so `og:site_name` and `og:locale` come from `OG_COMMON` on every page. A page missing them means that spread was dropped.
- `twitter:card` is derived from the page's image, so changing the root value alone changes nothing on a page that has an image.
- The check maps `https://docs.ummit.dev` to the local instance. It proves the tags and the images, not that production serves them.
- A card shows the first clip poster or still in the page's MDX, or the dashboard poster when there is none. A page whose first poster is a poor picture needs a better first clip, not a code change.
- A card blurb is the description cut at the last comma or colon before about 108 characters, so it can end mid-list.
- Titles must stay unique: the check fails on a repeat. A new page with a short generic title may need a `SEARCH_TITLES` entry.
- Not checked: how an app lays the card out (Discord, WhatsApp and others crop differently), the structured data, and indexing. Paste a link into the app to see it.
