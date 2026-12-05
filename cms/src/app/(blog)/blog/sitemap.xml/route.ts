import { categoryURL, payload, postURL, SITE_URL } from '@/lib/blog'

export const dynamic = 'force-dynamic'

/** Blog sitemap. Add https://aads.aama.lk/blog/sitemap.xml to the site's robots.txt. */
export async function GET() {
  const p = await payload()
  const [posts, cats] = await Promise.all([
    p.find({ collection: 'posts', where: { _status: { equals: 'published' } }, limit: 1000, depth: 0, select: { slug: true, updatedAt: true }, overrideAccess: false }),
    p.find({ collection: 'categories', limit: 100, depth: 0, select: { slug: true } }),
  ])
  const u = (loc: string, mod?: string) => `<url><loc>${SITE_URL}${loc}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}</url>`
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[
    u('/blog'),
    ...cats.docs.map((c) => u(categoryURL(c.slug))),
    ...posts.docs.map((d) => u(postURL(d.slug), d.updatedAt)),
  ].join('')}</urlset>`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' } })
}
