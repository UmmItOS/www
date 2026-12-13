import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export type ChangeStatus = 'added' | 'updated' | 'removed';
export type DocsChange = {
  relativePath: string;
  title: string;
  status: ChangeStatus;
  currentUrl: string | null;
  previousUrl: string | null;
};
// version and previousVersion are folders under content/docs, so the latest one is `(latest)`.
export type VersionChanges = { version: string; previousVersion: string; changes: DocsChange[] };

const DOCS = join(process.cwd(), 'content/docs');
const LATEST = '(latest)';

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
      // Undo the freeze script's link rewrite so only real edits count.
      .map((rel) => [rel, readFileSync(join(DOCS, version, rel), 'utf8').replaceAll(`/docs/${version}`, '/docs')]),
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

const baseOf = (version: string) => (version === LATEST ? '/docs' : `/docs/${version}`);

function compare(version: string, previousVersion: string): VersionChanges {
  const current = mdxFiles(version);
  const previous = mdxFiles(previousVersion);
  const changes: DocsChange[] = [];
  for (const rel of new Set([...current.keys(), ...previous.keys()])) {
    const currentMdx = current.get(rel) ?? null;
    const previousMdx = previous.get(rel) ?? null;
    if (currentMdx === previousMdx) continue;
    changes.push({
      relativePath: rel,
      title: titleOf(currentMdx ?? previousMdx!, rel),
      status: previousMdx === null ? 'added' : currentMdx === null ? 'removed' : 'updated',
      currentUrl: currentMdx === null ? null : urlFor(baseOf(version), rel),
      previousUrl: previousMdx === null ? null : urlFor(baseOf(previousVersion), rel),
    });
  }
  return { version, previousVersion, changes };
}

let cached: VersionChanges[] | undefined;

export function getVersionChanges(): VersionChanges[] {
  if (cached) return cached;
  const versions = (JSON.parse(readFileSync(join(DOCS, 'meta.json'), 'utf8')).pages as string[]).filter((version) =>
    existsSync(join(DOCS, version)),
  );
  cached = versions.slice(0, -1).map((version, i) => compare(version, versions[i + 1]));
  return cached;
}
