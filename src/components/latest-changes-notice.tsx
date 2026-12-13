'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { LatestChanges } from '@/lib/latest-changes';

const FROZEN_ROUTE = /^\/docs\/v\d+\.\d+\.\d+(\/|$)/;
const STATUS_LABEL = { added: 'Added', updated: 'Updated', removed: 'Removed' } as const;

export function LatestChangesNotice({ data }: { data: LatestChanges | null }) {
  const pathname = usePathname();
  if (!data || data.changes.length === 0 || FROZEN_ROUTE.test(pathname)) return null;
  const { latestVersion, previousVersion, changes } = data;

  return (
    <div data-latest-changes="" className="rounded-lg border bg-fd-secondary/50 p-2.5 text-xs text-fd-muted-foreground">
      <p className="font-medium text-fd-foreground">
        Docs updated in {latestVersion}: {changes.length} {changes.length === 1 ? 'page' : 'pages'} changed since{' '}
        {previousVersion}
      </p>
      <details className="mt-1.5">
        <summary className="cursor-pointer select-none hover:text-fd-accent-foreground">Show changed pages</summary>
        <ul className="mt-2 flex max-h-60 flex-col gap-1.5 overflow-y-auto">
          {changes.map((change) => (
            <li key={change.relativePath} className="flex items-baseline gap-2">
              {change.latestUrl ? (
                <Link href={change.latestUrl} className="min-w-0 flex-1 truncate text-fd-foreground hover:text-fd-primary">
                  {change.title}
                </Link>
              ) : (
                <span className="min-w-0 flex-1 truncate">{change.title}</span>
              )}
              <span className="shrink-0">{STATUS_LABEL[change.status]}</span>
              {change.previousUrl && (
                <Link
                  href={change.previousUrl}
                  aria-label={`${change.title} in ${previousVersion}, the previous version`}
                  className="shrink-0 underline underline-offset-2 hover:text-fd-foreground"
                >
                  {previousVersion}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
