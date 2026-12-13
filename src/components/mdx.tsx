import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { Releases } from '@/components/releases';
import { RepoCard } from '@/components/repo-card';
import { Shot } from '@/components/shot';
import { Video } from '@/components/video';
import { YouTubePlayer } from '@/components/youtube-player';

export default {
  ...defaultMdxComponents,
  Releases,
  RepoCard,
  Shot,
  Video,
  YouTubePlayer,
} satisfies MDXComponents;
