import '@/app/global.css';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { Inter } from 'next/font/google';
import localFont from 'next/font/local';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, SITE_URL } from '@/lib/seo';
import { Icon } from '@iconify/react';

const inter = Inter({
  subsets: ['latin'],
});

const ebGaramond = localFont({
  src: [
    {
      path: '../../public/fonts/EB_Garamond/static/EBGaramond-Regular.ttf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/EB_Garamond/static/EBGaramond-Medium.ttf',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../../public/fonts/EB_Garamond/static/EBGaramond-SemiBold.ttf',
      weight: '600',
      style: 'normal',
    },
    {
      path: '../../public/fonts/EB_Garamond/static/EBGaramond-Bold.ttf',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-eb-garamond',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s | ${SITE_NAME}` },
  description: HOME_DESCRIPTION,
  applicationName: 'UmmItOS',
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.className} ${ebGaramond.variable} dark`} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <RootProvider
          theme={{ defaultTheme: 'dark', enableSystem: false }}
          search={{
            options: {
              type: 'static',
            },
            hotKey: [
              {
                display: (
                  <span className="inline-flex items-center gap-0.5 h-6">
                    <Icon 
                      icon="nonicons:vim-16" 
                      width={10} 
                      height={10}
                    />
                  </span>
                ),
                key: '/', // Vim-style search hotkey
              },
            ],
          }}
        >
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
