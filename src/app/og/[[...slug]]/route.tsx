import { ImageResponse } from 'next/og';
import { notFound } from 'next/navigation';
import { source } from '@/lib/source';
import { OG_SIZE, cardFor, homeCard, latestPages, ogPath } from '@/lib/seo';
import { OgCard, ogFonts } from '@/lib/og-card';

export const dynamic = 'force-static';

// One image per page of the latest docs, plus the homepage. Frozen versions share the latest page's image.
export function generateStaticParams() {
  return [
    { slug: ['home.png'] },
    ...latestPages().map((p) => ({ slug: ogPath(p.slugs).replace(/^\/og\//, '').split('/') })),
  ];
}

export async function GET(_req: Request, ctx: { params: Promise<{ slug?: string[] }> }) {
  const parts = [...((await ctx.params).slug ?? [])];
  const last = parts.pop()?.replace(/\.png$/, '');
  if (!last) notFound();

  let card;
  if (parts.length === 0 && last === 'home') card = homeCard();
  else {
    const page = source.getPage(last === 'index' && parts.length === 0 ? [] : [...parts, last]);
    if (!page) notFound();
    card = cardFor(page);
  }
  return new ImageResponse(<OgCard card={card} />, { ...OG_SIZE, fonts: ogFonts() });
}
