import type { MetadataRoute } from 'next';
import { getLastModified } from '@/lib/last-modified';
import { SITE_URL, latestPages } from '@/lib/seo';

// The latest docs only. Frozen versions point to these pages with a canonical link.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    ...latestPages().map((p) => ({ url: `${SITE_URL}${p.url}`, lastModified: getLastModified(p.path) })),
  ];
}
