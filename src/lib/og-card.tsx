import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Card } from '@/lib/seo';

// Each folder is a literal so the build traces only that folder, not the whole project.
const ogAsset = (file: string) => readFileSync(join(process.cwd(), 'src/assets/og', file));
const publicFile = (file: string) => readFileSync(join(process.cwd(), 'public', file));
const arrayBuffer = (b: Buffer): ArrayBuffer => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
const dataUri = (mime: string, b: Buffer) => `data:${mime};base64,${b.toString('base64')}`;
const mimeOf = (file: string) => (file.endsWith('.png') ? 'image/png' : 'image/jpeg');

export const ogFonts = () => [
  { name: 'Title', data: arrayBuffer(ogAsset('Inter-Bold.ttf')), weight: 700 as const, style: 'normal' as const },
  { name: 'Body', data: arrayBuffer(ogAsset('Inter-Regular.ttf')), weight: 400 as const, style: 'normal' as const },
  { name: 'Mono', data: arrayBuffer(ogAsset('JetBrainsMono-Regular.ttf')), weight: 400 as const, style: 'normal' as const },
];

// Longer titles get a smaller size so every title fits on two or three lines.
const titleSize = (title: string) => (title.length <= 12 ? 80 : title.length <= 18 ? 70 : title.length <= 24 ? 58 : 48);

const PURPLE = '#a78bfa';

export function OgCard({ card }: { card: Card }) {
  const icon = dataUri('image/jpeg', ogAsset('icon.jpg'));
  const poster = dataUri(mimeOf(card.poster), publicFile(card.poster));
  return (
    <div
      style={{
        display: 'flex',
        width: 1200,
        height: 630,
        background: '#0a0a0f',
        backgroundImage: 'radial-gradient(circle at 100% 100%, rgba(167,139,250,0.30), rgba(10,10,15,0) 60%)',
        fontFamily: 'Body',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 560, padding: '60px 0 60px 64px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={icon} width={56} height={56} style={{ borderRadius: 14 }} alt="" />
          <div style={{ display: 'flex', fontFamily: 'Title', fontSize: 34, color: '#fff' }}>UmmItOS</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 480 }}>
          <div style={{ display: 'flex', fontFamily: 'Title', fontSize: titleSize(card.title), lineHeight: 1.08, color: '#fff' }}>{card.title}</div>
          <div style={{ display: 'flex', fontSize: 27, lineHeight: 1.4, color: '#a1a1aa' }}>{card.blurb}</div>
        </div>
        <div style={{ display: 'flex', fontFamily: 'Mono', fontSize: 24, color: '#71717a' }}>docs.ummit.dev</div>
      </div>
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          right: -40,
          top: 90,
          width: 640,
          height: 450,
          borderRadius: 28,
          overflow: 'hidden',
          border: `3px solid ${PURPLE}`,
          boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} width={640} height={450} style={{ objectFit: 'cover' }} alt="" />
      </div>
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          top: 40,
          right: 56,
          whiteSpace: 'nowrap',
          padding: '8px 20px',
          borderRadius: 999,
          background: 'rgba(167,139,250,0.28)',
          fontFamily: 'Mono',
          fontSize: 24,
          color: '#fff',
        }}
      >
        {card.section} · {card.version}
      </div>
    </div>
  );
}
