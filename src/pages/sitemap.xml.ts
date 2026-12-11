import { getCollection } from 'astro:content';

// Hand-rolled sitemap.xml — @astrojs/sitemap is unnecessary for this site size
// and adds dependencies. All published article URLs, lastmod = date.
export async function GET({ site }) {
  const SITE = site ?? new URL('https://www.alecf.me');
  const articles = await getCollection('articles', ({ data }) =>
    import.meta.env.PROD ? data.published : true
  );

  const urls = [
    { loc: new URL('/', SITE).href, lastmod: undefined },
    ...articles
      .sort((a, b) => a.data.date.valueOf() - b.data.date.valueOf())
      .map((a) => ({
        loc: new URL(`/articles/${a.data.slug}/`, SITE).href,
        lastmod: a.data.date.toISOString(),
      })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url>\n    <loc>${u.loc}</loc>${
        u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''
      }\n  </url>`
  )
  .join('\n')}
</urlset>
`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
