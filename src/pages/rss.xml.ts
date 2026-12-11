import { getCollection } from 'astro:content';

// Hand-rolled RSS 2.0 — no external feed packages (nothing Google-dependent,
// and Astro's official RSS helper pulls @astrojs/rss + fast-xml-parser deps).
const SITE_STRING = 'https://www.alecf.me';
const SITE = new URL(SITE_STRING);
const FEED_URL = new URL('/rss.xml', SITE).href;

export async function GET() {
  const articles = (await getCollection('articles', ({ data }) =>
    import.meta.env.PROD ? data.published : true
  )).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  const esc = (s) => String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

  const items = articles.map((a) => {
    const d = a.data;
    const link = new URL(`/articles/${d.slug}/`, SITE).href;
    return [
      '    <item>',
      `      <title>${esc(d.title)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <pubDate>${d.date.toUTCString()}</pubDate>`,
      `      <category>${esc(d.category)}</category>`,
      d.description ? `      <description>${esc(d.description)}</description>` : '',
      d.tags.map((t) => `      <category>${esc(t)}</category>`).join('\n'),
      '    </item>',
    ].filter(Boolean).join('\n');
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>alecf.me</title>
    <link>${SITE.href}</link>
    <description>The personal magazine of Alec Fredericks.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${FEED_URL}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
