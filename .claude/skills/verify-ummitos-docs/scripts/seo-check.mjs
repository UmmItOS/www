#!/usr/bin/env node
// Checks the SEO metadata and link-preview images of the running isolated instance (launch.sh).
// Every page in /sitemap.xml: a title of at most 60 characters, a description of 50 to 160, og and twitter tags,
// a canonical link, and an og:image that is served as a 1200x630 PNG. Also checks robots.txt, the sitemap, the
// homepage and that a frozen page points to the latest page. Exits 1 on any failure.
import { readFileSync } from 'node:fs';

const base = `http://127.0.0.1:${readFileSync('.verify/run/port', 'utf8').trim()}`;
const SITE = 'https://docs.ummit.dev';
const local = (u) => u.replace(SITE, base);
const unescape = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };

const get = async (path) => { const r = await fetch(local(path.startsWith('http') ? path : base + path)); return { r, body: Buffer.from(await r.arrayBuffer()) }; };
const tag = (html, re) => { const m = re.exec(html); return m ? unescape(m[1]) : undefined; };
const meta = (html, key) => tag(html, new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`));

async function pageTags(url) {
  const { r, body } = await get(url);
  check(r.status === 200, `${url}: HTTP ${r.status}`);
  const html = body.toString('utf8');
  return {
    title: tag(html, /<title>([^<]*)<\/title>/), description: meta(html, 'description'),
    ogTitle: meta(html, 'og:title'), ogDescription: meta(html, 'og:description'), ogImage: meta(html, 'og:image'),
    ogUrl: meta(html, 'og:url'), siteName: meta(html, 'og:site_name'), locale: meta(html, 'og:locale'), twitterCard: meta(html, 'twitter:card'), twitterImage: meta(html, 'twitter:image'),
    canonical: tag(html, /<link rel="canonical" href="([^"]*)"/),
  };
}

async function checkImage(url, where) {
  const { r, body } = await get(url);
  check(r.status === 200, `${where}: og:image ${url} is HTTP ${r.status}`);
  check((r.headers.get('content-type') ?? '').startsWith('image/png'), `${where}: og:image is ${r.headers.get('content-type')}, not image/png`);
  const w = body.readUInt32BE(16), h = body.readUInt32BE(20);
  check(w === 1200 && h === 630, `${where}: og:image is ${w}x${h}, not 1200x630`);
  check(body.length < 3_000_000, `${where}: og:image is ${body.length} bytes (apps reject large images)`);
  return body.length;
}

const robots = (await get('/robots.txt')).body.toString();
check(robots.includes(`Sitemap: ${SITE}/sitemap.xml`), 'robots.txt has no Sitemap line');
check(/Disallow: \/api\//.test(robots), 'robots.txt does not disallow /api/');

const urls = [...(await get('/sitemap.xml')).body.toString().matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
check(urls.length > 20, `sitemap has only ${urls.length} URLs`);
check(!urls.some((u) => /\/docs\/v\d/.test(u)), 'sitemap lists a frozen version');
check(urls.includes(SITE) || urls.includes(`${SITE}/`), 'sitemap lacks the homepage');

const titles = new Map();
let bytes = 0;
for (const url of urls) {
  const t = await pageTags(url);
  const at = new URL(url).pathname;
  check(!!t.title && t.title.length >= 10 && t.title.length <= 60, `${at}: title is ${t.title?.length} chars (${t.title})`);
  check(!!t.description && t.description.length >= 50 && t.description.length <= 160, `${at}: description is ${t.description?.length} chars`);
  check(t.ogTitle && t.ogDescription && t.ogUrl, `${at}: missing og:title, og:description or og:url`);
  check(t.siteName === 'UmmItOS Docs' && !!t.locale, `${at}: og:site_name is ${t.siteName}, og:locale is ${t.locale}`);
  check(t.twitterCard === 'summary_large_image' && !!t.twitterImage, `${at}: twitter card is ${t.twitterCard}`);
  check(t.canonical === url || t.canonical === `${url}/` || `${t.canonical}/` === url, `${at}: canonical is ${t.canonical}`);
  check(t.ogImage?.startsWith(`${SITE}/og/`), `${at}: og:image is ${t.ogImage}`);
  if (titles.has(t.title)) fails.push(`${at}: title repeats ${titles.get(t.title)}`); else titles.set(t.title, at);
  if (t.ogImage) bytes += await checkImage(t.ogImage, at);
}

const home = await pageTags(SITE);
check(home.title?.startsWith('UmmItOS |') && home.ogImage === `${SITE}/og/home.png`, `homepage: title ${home.title}, og:image ${home.ogImage}`);

const frozen = await pageTags(`${SITE}/docs/v1.9.0/Installation`);
check(frozen.canonical === `${SITE}/docs/Installation`, `frozen page: canonical is ${frozen.canonical}`);
check(frozen.ogImage === `${SITE}/og/Installation.png`, `frozen page: og:image is ${frozen.ogImage}`);
check(frozen.title?.includes('(v1.9.0)'), `frozen page: title is ${frozen.title}`);

console.log(`pages=${urls.length} images=${(bytes / 1e6).toFixed(1)}MB`);
if (fails.length) { console.log(fails.join('\n')); console.log(`SEO: FAIL ${fails.length}`); process.exit(1); }
console.log('SEO: OK');
