import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import type { ReactNode } from 'react';
import { baseOptions } from '@/app/layout.config';
import { source } from '@/lib/source';
import { getVersionChanges } from '@/lib/version-changes';
import { markVersionChanges } from '@/lib/version-change-marks';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout tree={markVersionChanges(source.pageTree, getVersionChanges())} {...baseOptions}>
      {children}
    </DocsLayout>
  );
}
