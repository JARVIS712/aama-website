import { NextResponse, type NextRequest } from 'next/server'

/**
 * The blog's public home is aads.lk/blog. aads.lk's nginx proxies /blog here and marks each request
 * with X-AADS-Proxy. A /blog request without that mark came straight to the CMS (cms.aads.lk/blog,
 * the Roar address, or the old cms.aads.aama.lk), so send it to the same path on aads.lk for good.
 *
 * Editors still preview drafts here: /blog/preview turns on draft mode, and requests that carry the
 * draft-mode cookie are left alone.
 */
const SITE_URL = (process.env.SITE_URL || 'https://aads.lk').replace(/\/$/, '')
const SITE_HOST = new URL(SITE_URL).host

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  if (pathname === '/blog/preview') return NextResponse.next()
  if (req.cookies.has('__prerender_bypass')) return NextResponse.next()
  if (req.headers.get('x-aads-proxy')) return NextResponse.next()
  const fwdHost = req.headers.get('x-forwarded-host')?.split(',')[0]?.trim()
  if (fwdHost === SITE_HOST || fwdHost === `www.${SITE_HOST}`) return NextResponse.next()
  return NextResponse.redirect(`${SITE_URL}${pathname}${search}`, 301)
}

export const config = { matcher: ['/blog', '/blog/:path*'] }
