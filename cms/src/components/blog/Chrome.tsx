import Link from 'next/link'
import { SITE_URL } from '@/lib/blog'
import { MenuToggle } from './MenuToggle'

const mark = (
  <svg className="mark" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2 21 11 3h2l9 18h-6l-4-8.6L8 21z" />
    <rect x="10" y="17" width="4" height="4" />
  </svg>
)

const links = [
  ['Services', `${SITE_URL}/#services`],
  ['How we work', `${SITE_URL}/#fit`],
  ['Support', `${SITE_URL}/#support`],
] as const

export function Nav() {
  return (
    <header className="nav is-scrolled" id="top">
      <div className="nav__in">
        <a className="logo" href={`${SITE_URL}/`} aria-label="AADS home">
          {mark}
          <span>AADS</span>
        </a>
        <nav className="nav__links" aria-label="Main">
          {links.map(([t, h]) => (
            <a key={t} href={h}>
              {t}
            </a>
          ))}
          <Link href="/blog" aria-current="page" className="nav__on">
            Blog
          </Link>
        </nav>
        <div className="nav__cta">
          <a className="nav__muted" href="https://aama.lk">
            An AAMA company
          </a>
          <a className="btn btn--accent btn--sm" href={`${SITE_URL}/#contact`}>
            Talk to us
          </a>
        </div>
        <MenuToggle />
      </div>
      <nav className="mnav" id="mnav" aria-label="Mobile">
        {links.map(([t, h]) => (
          <a key={t} href={h}>
            {t}
          </a>
        ))}
        <Link href="/blog">Blog</Link>
        <a href={`${SITE_URL}/#contact`}>Talk to us</a>
      </nav>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot__in">
        <div className="foot__cols">
          <div>
            <p>Services</p>
            <a href={`${SITE_URL}/#services`}>Zoho &amp; Frappe</a>
            <a href={`${SITE_URL}/#services`}>Websites &amp; apps</a>
            <a href={`${SITE_URL}/#services`}>AI integration</a>
            <a href={`${SITE_URL}/#services`}>Managed IT</a>
          </div>
          <div>
            <p>How we work</p>
            <a href={`${SITE_URL}/#fit`}>Setup</a>
            <a href={`${SITE_URL}/#handover`}>Handover</a>
            <a href={`${SITE_URL}/#support`}>Support</a>
            <Link href="/blog">Blog</Link>
            <a href={`${SITE_URL}/#contact`}>Contact</a>
          </div>
          <div>
            <p>AAMA</p>
            <a href="https://aama.lk">AAMA group</a>
            <a href="https://politics.aama.lk">AAMA Politics</a>
            <a href="https://paperly.academy" target="_blank" rel="noopener">
              Paperly
            </a>
          </div>
        </div>
        <p className="foot__c">© {new Date().getFullYear()} Aadhi Digital Services. An AAMA company.</p>
      </div>
    </footer>
  )
}

/** The green call-to-action band that closes every blog page. */
export function TalkBand({ title = "Let's sort out your systems." }: { title?: string }) {
  return (
    <section className="cta bcta">
      <div className="bcta__in">
        <h2>{title}</h2>
        <div>
          <p>Tell us what you use today and what's slowing you down. We'll get back to you to talk it through.</p>
          <a className="btn btn--dark" href={`${SITE_URL}/#contact`}>
            Talk to us
          </a>
        </div>
      </div>
    </section>
  )
}
