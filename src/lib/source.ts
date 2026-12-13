import { getCollection } from 'astro:content';
import { loader } from 'fumadocs-core/source';
import { toFumadocsSource } from '@fumadocs/astro/source';

export const docsSource = toFumadocsSource(
  await getCollection('docs'),
  await getCollection('meta'),
  { baseDir: 'docs' },
);

export const source = loader({
  baseUrl: '/docs',
  source: docsSource,
});
