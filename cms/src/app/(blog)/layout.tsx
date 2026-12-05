import type { Metadata, Viewport } from 'next'
import { SITE_URL } from '@/lib/blog'
import { Footer, Nav } from '@/components/blog/Chrome'
import './blog.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Blog | AADS', template: '%s | AADS' },
  icons: { icon: `${SITE_URL}/favicon.svg` },
  alternates: { types: { 'application/rss+xml': `${SITE_URL}/blog/rss.xml` } },
}

export const viewport: Viewport = { themeColor: '#212221' }

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* The AADS site's own stylesheet and fonts: one source of truth for the look. */}
        <link rel="preload" href={`${SITE_URL}/fonts/geist-latin-wght-normal.woff2`} as="font" type="font/woff2" crossOrigin="" />
        <link rel="stylesheet" href={`${SITE_URL}/css/site.css`} />
        <script src={`${SITE_URL}/js/analytics.js`} defer />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main" className="frame blog">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
