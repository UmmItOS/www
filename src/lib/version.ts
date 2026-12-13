import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export async function getVersion(): Promise<string> {
  try {
    const res = await fetch('https://api.github.com/repos/UmmItOS/UmmItOS/releases/latest');
    if (res.ok) {
      const data = await res.json() as { tag_name?: string };
      if (data?.tag_name) return data.tag_name;
    }
  } catch {}
  try {
    const meta = JSON.parse(readFileSync(join(process.cwd(), 'content/docs/(latest)/meta.json'), 'utf8')) as {
      title?: string;
    };
    if (meta.title && /^v\d+\.\d+\.\d+$/.test(meta.title)) return meta.title;
  } catch {}
  return 'v0.7.0';
}
