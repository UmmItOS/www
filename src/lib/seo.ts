import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { source } from '@/lib/source';

export const SITE_URL = 'https://docs.ummit.dev';
export const SITE_NAME = 'UmmItOS Docs';
export const HOME_TITLE = 'UmmItOS | Arch Linux + Hyprland desktop with Quickshell';
export const HOME_DESCRIPTION =
  "Hong Kong's first Linux distribution. An Arch Linux and Hyprland desktop with its own Quickshell bar, launcher, lock screen and settings.";

// A page's openGraph replaces the site-wide one, so every page repeats these.
export const OG_COMMON = { siteName: SITE_NAME, locale: 'en_US' } as const;

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;

type Page = NonNullable<ReturnType<typeof source.getPage>>;

// Search titles for pages whose sidebar title is too short to rank on. The page title stays the sidebar label.
const SEARCH_TITLES: Record<string, string> = {
  '': 'Get started with UmmItOS',
  Overview: 'UmmItOS overview: Arch Linux + Hyprland',
  Installation: 'Install UmmItOS on Arch Linux',
  Updating: 'Update UmmItOS and read the Arch news',
  'configuration/lock-screen': 'UmmItOS lock screen',
  'configuration/quickshell': 'UmmItOS desktop shell (Quickshell)',
  'configuration/keybindings': 'UmmItOS keybindings and cheat sheet',
  'configuration/keybindings/common-software': 'UmmItOS keyboard shortcuts',
};

const FROZEN = /^v\d+\.\d+\.\d+$/;
const DEFAULT_POSTER = 'ummitos-dashboard-poster.jpg';

export const isFrozen = (slugs: readonly string[] = []) => FROZEN.test(slugs[0] ?? '');

// The Astro source prefixes slugs with the `docs` base; the helpers below take slugs without it.
const bare = (slugs: readonly string[]): string[] => (slugs[0] === 'docs' ? slugs.slice(1) : [...slugs]);

export function latestPages(): Page[] {
  return source.getPages().filter((p) => !isFrozen(bare(p.slugs)));
}

// The same page in the latest docs, for a frozen page. The latest page is the one search engines should rank.
export function latestEquivalent(slugs: readonly string[]): Page | undefined {
  const bareSlugs = bare(slugs);
  return isFrozen(bareSlugs) ? source.getPage(['docs', ...bareSlugs.slice(1)]) : undefined;
}

export function docsVersion(): string {
  const meta = JSON.parse(readFileSync(join(process.cwd(), 'content/docs/(latest)/meta.json'), 'utf8'));
  return meta.title as string;
}

export function searchTitle(page: Page): string {
  const slugs = bare(page.slugs);
  const base = SEARCH_TITLES[slugs.join('/')] ?? page.data.title.trim();
  return isFrozen(slugs) ? `${base} (${slugs[0]})` : base;
}

// The group in the sidebar a latest page sits under, read from the separators in the docs meta.json.
function groups(): Map<string, string> {
  const meta = JSON.parse(readFileSync(join(process.cwd(), 'content/docs/(latest)/meta.json'), 'utf8'));
  const map = new Map<string, string>();
  let group = 'Docs';
  for (const entry of meta.pages as string[]) {
    const sep = /^---(.+)---$/.exec(entry);
    if (sep) group = sep[1];
    else map.set(entry, group);
  }
  return map;
}

export const ogPath = (slugs: readonly string[]) => `/og/${slugs.length ? slugs.join('/') : 'index'}.png`;
export const HOME_OG = '/og/home.png';

// The image a page shares: its own for the latest docs, the latest page's for a frozen one.
export function ogImageFor(page: Page): string {
  const target = isFrozen(bare(page.slugs)) ? latestEquivalent(page.slugs) : page;
  return target ? ogPath(bare(target.slugs)) : HOME_OG;
}

export type Card = { title: string; blurb: string; section: string; poster: string; version: string };

// The first clip poster or still on the page, so the card shows the feature itself.
function posterOf(page: Page): string {
  const rel = page.path.startsWith('docs/') ? page.path.slice('docs/'.length) : page.path;
  const mdx = readFileSync(join(process.cwd(), 'content/docs', rel), 'utf8');
  const poster = /poster="\/([^"]+)"/.exec(mdx) ?? /<Shot[^>]*src="\/([^"]+)"/.exec(mdx);
  return poster?.[1] ?? DEFAULT_POSTER;
}

// Cuts at the last comma or colon that leaves a readable clause, else at a word with an ellipsis.
function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  const clause = Math.max(head.lastIndexOf(','), head.lastIndexOf(':'));
  if (clause >= 40) return head.slice(0, clause);
  return `${head.replace(/\s+\S*$/, '').replace(/[,.:;]$/, '')}…`;
}

export function cardFor(page: Page): Card {
  const top = bare(page.slugs)[0] ?? '';
  const section = groups().get(top) ?? 'Docs';
  return {
    title: page.data.title.trim(),
    blurb: shorten((page.data.description ?? '').trim(), 108),
    section: section === 'Docs' ? 'Docs' : `Docs · ${section}`,
    poster: posterOf(page),
    version: docsVersion(),
  };
}

export const homeCard = (): Card => ({
  title: 'Built for power users',
  blurb: "Hong Kong's first Linux distribution, on Arch Linux and Hyprland.",
  section: 'Arch + Hyprland',
  poster: DEFAULT_POSTER,
  version: docsVersion(),
});
