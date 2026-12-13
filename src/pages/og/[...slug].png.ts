import { createElement } from 'react';
import type { APIRoute } from 'astro';
import { render } from 'takumi-js';
import { OgCard, ogFonts } from '@/lib/og-card';
import { cardFor, homeCard, isFrozen, latestEquivalent, type Card } from '@/lib/seo';
import { source } from '@/lib/source';

export const prerender = true;

// Frozen pages share the latest page's card, as ogImageFor did; unknown slugs are never generated.
export function getStaticPaths() {
  const paths = [{ params: { slug: 'home' }, props: { card: homeCard() } }];
  for (const page of source.getPages()) {
    const slugs = page.slugs[0] === 'docs' ? page.slugs.slice(1) : page.slugs;
    const target = isFrozen(slugs) ? latestEquivalent(page.slugs) : page;
    paths.push({
      params: { slug: slugs.length ? slugs.join('/') : 'index' },
      props: { card: target ? cardFor(target) : homeCard() },
    });
  }
  return paths;
}

export const GET: APIRoute = async ({ props }) => {
  const card = props.card as Card;
  const bytes = await render(createElement(OgCard, { card }), {
    width: 1200,
    height: 630,
    format: 'png',
    fonts: ogFonts(),
  });
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/png' } });
};
