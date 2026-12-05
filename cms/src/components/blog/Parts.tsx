import Link from 'next/link'
import { categoryURL } from '@/lib/blog'

export function BlogHead({ kicker = 'Blog', title, sub }: { kicker?: string; title: string; sub?: string | null }) {
  return (
    <section className="bhead">
      <p className="kick">{kicker}</p>
      <h1>{title}</h1>
      {sub ? <p className="bhead__sub">{sub}</p> : null}
    </section>
  )
}

export function CategoryBar({ categories, active }: { categories: { id: number; title: string; slug?: string | null }[]; active?: string }) {
  if (!categories.length) return null
  return (
    <section className="bcats" aria-label="Topics">
      <nav>
        <Link href="/blog" aria-current={!active ? 'page' : undefined}>
          All
        </Link>
        {categories.map((c) => (
          <Link key={c.id} href={categoryURL(c.slug)} aria-current={active === c.slug ? 'page' : undefined}>
            {c.title}
          </Link>
        ))}
      </nav>
    </section>
  )
}

export function Pager({ page, total, base }: { page: number; total: number; base: string }) {
  if (total <= 1) return null
  const href = (n: number) => (n === 1 ? base : `${base}?page=${n}`)
  return (
    <section className="bpager">
      {page > 1 ? <Link href={href(page - 1)}>← Newer</Link> : <span />}
      <span className="bpager__n">
        Page {page} of {total}
      </span>
      {page < total ? <Link href={href(page + 1)}>Older →</Link> : <span />}
    </section>
  )
}
