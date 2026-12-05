import { listPosts, postURL, SITE_URL } from '@/lib/blog'

export const dynamic = 'force-dynamic'

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`)

export async function GET() {
  const { docs } = await listPosts()
  const items = docs
    .map((p) => {
      const link = `${SITE_URL}${postURL(p.slug)}`
      return `<item><title>${esc(p.title)}</title><link>${link}</link><guid>${link}</guid>${
        p.publishedAt ? `<pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : ''
      }<description>${esc(p.excerpt)}</description></item>`
    })
    .join('')
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>AADS Blog</title><link>${SITE_URL}/blog</link><description>Notes from AADS on business systems.</description><language>en</language>${items}</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' } })
}
