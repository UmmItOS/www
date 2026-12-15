import { createPress, recommendedPreset } from '@fumapress/astro/config';
import { docsSource } from './src/lib/source';
import { OG_COMMON, SITE_NAME, SITE_URL, isFrozen, latestEquivalent, ogImageFor, searchTitle } from './src/lib/seo';
import { getVersionChanges } from './src/lib/version-changes';
import { markVersionChanges } from './src/lib/version-change-marks';
import type { HeadTag, Plugin } from '@fumapress/core';

const FONT_LINKS: HeadTag[] = [
  { tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' } },
  { tag: 'link', attrs: { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' } },
  { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
  {
    tag: 'link',
    attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
  },
  {
    tag: 'link',
    attrs: {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap',
    },
  },
];

// Managed slugs carry the `docs` base; the seo helpers expect slugs without it.
const seoSlugs = (slugs: readonly string[]) => (slugs[0] === 'docs' ? slugs.slice(1) : slugs);

// The home page route renders its sitemap loc with a trailing slash; the entry below keeps the bare origin.
const homeSitemap = {
  name: 'site:home-sitemap',
  transformPage(_data: unknown, env: { route?: unknown; path?: string }) {
    if (env.route && env.path === '/') return { sitemap: false as const };
  },
};

function DocsFooter({ githubUrl }: { githubUrl?: string }) {
  return (
    <footer className="mt-14 border-t border-fd-border/60 pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {githubUrl && (
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-2 text-sm font-medium text-fd-muted-foreground hover:text-fd-foreground transition-colors"
        >
          Found an issue? Edit this page
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="w-3.5 h-3.5 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:opacity-80"
          >
            <path d="M15 3h6v6" />
            <path d="M10 14 21 3" />
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          </svg>
        </a>
      )}
      <div className="flex items-center gap-2.5 text-xs text-fd-muted-foreground">
        <a href="https://github.com/UmmItOS" target="_blank" rel="noopener noreferrer" className="hover:text-fd-foreground transition-colors">
          GitHub
        </a>
        <span className="h-1 w-1 rounded-full bg-fd-muted-foreground/40" />
        <a
          href="https://github.com/UmmItOS/UmmItOS/blob/main/LICENSE"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-fd-foreground transition-colors"
        >
          AGPL-3.0
        </a>
        <span className="h-1 w-1 rounded-full bg-fd-muted-foreground/40" />
        <span>© {new Date().getFullYear()} UmmIt Kin</span>
      </div>
    </footer>
  );
}

const docsFooterPlugin = {
  name: 'site:docs-footer',
  async slots(env: { page?: unknown }) {
    if (!env.page) return;
    const data = await this.getPageData(env.page as never);
    return [
      {
        name: 'site:docs-footer',
        region: 'footer',
        component: DocsFooter,
        props: { githubUrl: data.githubUrl },
      },
    ];
  },
} as Plugin<any, any>;

export const app = createPress(docsSource).plugins(homeSitemap, docsFooterPlugin);

export default app.config({
  preset: recommendedPreset({
    ogImage: false,
    robots: { rules: [{ userAgent: '*', allow: '/', disallow: '/api/' }] },
    sitemap: {
      additionalEntries: [{ loc: SITE_URL }],
      async getEntry(page) {
        if (isFrozen(seoSlugs(page.slugs))) return undefined;
        const [lastmod, alternates] = await Promise.all([
          this.getPageLastModified(page),
          this.getPageAlternates(page),
        ]);
        return { loc: this.absoluteUrl(page.url), lastmod, priority: 0.8, alternates };
      },
    },
  }),
  site: {
    name: 'UmmItOS Docs',
    git: { user: 'UmmItOS', repo: 'www', branch: 'master' },
  },
  head({ page }) {
    if (!page) return FONT_LINKS;
    const slugs = seoSlugs(page.slugs);
    const title = searchTitle(page as unknown as Parameters<typeof searchTitle>[0]);
    const shared = `${title} | ${SITE_NAME}`;
    // The seo source double-prefixes its urls with the docs base.
    const equivalent = latestEquivalent(slugs);
    const targetUrl = equivalent ? equivalent.url.replace(/^\/docs\/docs(?=\/|$)/, '/docs') : page.url;
    const canonical = this.absoluteUrl(targetUrl);
    const image = this.absoluteUrl(ogImageFor(page as unknown as Parameters<typeof ogImageFor>[0]));
    return [
      { tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' } },
      { tag: 'link', attrs: { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' } },
      { tag: 'title', children: shared },
      { tag: 'meta', attrs: { property: 'og:title', content: shared } },
      { tag: 'meta', attrs: { name: 'twitter:title', content: shared } },
      { tag: 'link', attrs: { rel: 'canonical', href: canonical } },
      { tag: 'meta', attrs: { property: 'og:url', content: canonical } },
      { tag: 'meta', attrs: { property: 'og:image', content: image } },
      { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
      { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
      { tag: 'meta', attrs: { property: 'og:locale', content: OG_COMMON.locale } },
      { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
      { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
    ];
  },
  ui: {
    renderPage(props) {
      if (!('page' in props) || !props.page) return props.renderDefault();
      return props.renderDefault({
        layoutProps: { tree: markVersionChanges(props.layoutProps.tree, getVersionChanges()) },
      });
    },
    providerProps: {
      theme: { forcedTheme: 'dark', defaultTheme: 'dark', enableSystem: false },
      search: {
        options: { type: 'static' },
        hotKey: [
          {
            // Inline svg: an Icon component would serialize to an empty slot span.
            display: (
              <span className="inline-flex items-center gap-0.5 h-6">
                <svg xmlns="http://www.w3.org/2000/svg" width={10} height={10} viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M0 .786C0 .352.336 0 .75 0h5.805c.414 0 .75.352.75.786V3.93c0 .425-.322.772-.724.786v1.38l1.977-1.863A.8.8 0 0 1 8.5 3.93V.786C8.5.352 8.836 0 9.25 0h6c.414 0 .75.352.75.786V3.93a.8.8 0 0 1-.24.576L4.167 15.79a.73.73 0 0 1-.51.21h-1.45a.73.73 0 0 1-.415-.132l-.725-.506a.8.8 0 0 1-.334-.654V4.716C.327 4.706 0 4.358 0 3.93zm1.5 2.358c.406.01.733.358.733.786v10.357l.202.141h.927L14.5 3.588V1.571H10v1.572c.31 0 .589.2.7.505a.81.81 0 0 1-.198.865l-4.17 3.93a.72.72 0 0 1-.807.134a.79.79 0 0 1-.444-.718V3.93c0-.425.322-.771.724-.786V1.572H1.5z"
                  />
                </svg>
              </span>
            ),
            key: '/', // Vim-style search hotkey
          },
        ],
      },
    },
    layoutProps: {
      nav: {
        title: (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" width={30} height={30} viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 2c-.89 2.18-1.43 3.61-2.42 5.73c.61.64 1.35 1.39 2.56 2.24c-1.3-.54-2.19-1.07-2.85-1.63C8 11 6.03 14.75 2 22c3.17-1.83 5.63-2.96 7.92-3.39c-.1-.42-.16-.88-.15-1.36v-.1c.05-2.03 1.11-3.59 2.36-3.48c1.25.1 2.22 1.83 2.17 3.87c-.01.38-.05.75-.12 1.09c2.26.44 4.69 1.56 7.82 3.37c-.62-1.14-1.17-2.16-1.69-3.13c-.81-.64-1.7-1.48-3.46-2.37c1.21.3 2.08.66 2.76 1.07C14.26 7.62 13.83 6.3 12 2"
              />
            </svg>
            UmmItOS
          </>
        ),
      },
      themeSwitch: { enabled: false },
      links: [],
    },
  },
});
