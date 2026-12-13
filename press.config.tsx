import { createPress } from '@fumapress/astro/config';
import { Icon } from '@iconify/react';
import { docsSource } from './src/lib/source';

export const app = createPress(docsSource);

export default app.config({
  site: {
    name: 'UmmItOS Docs',
    git: { user: 'UmmItOS', repo: 'www', branch: 'master' },
  },
  head: [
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
  ],
  ui: {
    providerProps: {
      theme: { defaultTheme: 'dark', enableSystem: false },
    },
    layoutProps: {
      nav: {
        title: (
          <>
            <Icon icon="mdi:arch" width={30} height={30} />
            UmmItOS
          </>
        ),
      },
      themeSwitch: { enabled: false },
      links: [],
    },
  },
});
