import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { docsVersion, isFrozen } from '@/lib/seo';

export type ChangeStatus = 'added' | 'updated' | 'removed';
export type LatestChange = {
  relativePath: string;
  title: string;
  status: ChangeStatus;
  latestUrl: string | null;
  previousUrl: string | null;
};
export type LatestChanges = { latestVersion: string; previousVersion: string; changes: LatestChange[] };

const DOCS = join(process.cwd(), 'content/docs');

// MDX paths under dir in sidebar order: meta.json pages first, then the rest by name.
function walk(dir: string, prefix = ''): string[] {
  const metaFile = join(dir, 'meta.json');
  const listed: string[] = existsSync(metaFile) ? (JSON.parse(readFileSync(metaFile, 'utf8')).pages ?? []) : [];
  const rank = (name: string) => {
    const i = listed.indexOf(name.replace(/\.mdx$/, ''));
    return i < 0 ? listed.length : i;
  };
  return readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => rank(a.name) - rank(b.name) || (a.name < b.name ? -1 : 1))
    .flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name), `${prefix}${e.name}/`) : e.name.endsWith('.mdx') ? [prefix + e.name] : [],
    );
}

function mdxFiles(version: string): Map<string, string> {
  return new Map(
    walk(join(DOCS, version))
      // Frozen versions drop the Changelog on purpose.
      .filter((rel) => rel !== 'Changelog.mdx')
      .map((rel) => [rel, readFileSync(join(DOCS, version, rel), 'utf8')]),
  );
}

function titleOf(mdx: string, rel: string): string {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(mdx)?.[1] ?? '';
  const title = /^title:(.*)$/m.exec(frontmatter)?.[1].trim().replace(/^(['"])(.*)\1$/, '$2');
  return title || rel.split('/').pop()!.replace(/\.mdx$/, '');
}

function urlFor(base: string, rel: string): string {
  const slug = rel.replace(/\.mdx$/, '').replace(/(^|\/)index$/, '');
  return slug ? `${base}/${slug}` : base;
}

function compute(): LatestChanges | null {
  const versions: string[] = JSON.parse(readFileSync(join(DOCS, 'meta.json'), 'utf8')).pages;
  const i = versions.indexOf('(latest)');
  const previousVersion = i < 0 ? undefined : versions[i + 1];
  if (!previousVersion || !isFrozen([previousVersion]) || !existsSync(join(DOCS, previousVersion))) return null;

  const latest = mdxFiles('(latest)');
  const previous = mdxFiles(previousVersion);
  const changes: LatestChange[] = [];
  for (const rel of new Set([...latest.keys(), ...previous.keys()])) {
    const latestMdx = latest.get(rel) ?? null;
    // Undo the freeze script's link rewrite so only real edits count.
    const previousMdx = previous.get(rel)?.replaceAll(`/docs/${previousVersion}`, '/docs') ?? null;
    if (latestMdx === previousMdx) continue;
    changes.push({
      relativePath: rel,
      title: titleOf(latestMdx ?? previousMdx!, rel),
      status: previousMdx === null ? 'added' : latestMdx === null ? 'removed' : 'updated',
      latestUrl: latestMdx === null ? null : urlFor('/docs', rel),
      previousUrl: previousMdx === null ? null : urlFor(`/docs/${previousVersion}`, rel),
    });
  }
  return { latestVersion: docsVersion(), previousVersion, changes };
}

let cached: LatestChanges | null | undefined;

export function getLatestChanges(): LatestChanges | null {
  if (cached === undefined) cached = compute();
  return cached;
}
