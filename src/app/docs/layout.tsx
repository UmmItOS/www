import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import type { ReactNode } from 'react';
import { baseOptions } from '@/app/layout.config';
import { source } from '@/lib/source';
import { getLatestChanges } from '@/lib/latest-changes';
import { LatestChangesNotice } from '@/components/latest-changes-notice';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      tree={source.pageTree}
      {...baseOptions}
      sidebar={{ banner: <LatestChangesNotice data={getLatestChanges()} /> }}
    >
      {children}
    </DocsLayout>
  );
}
