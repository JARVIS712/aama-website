import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { listCategories, listPosts } from '@/lib/blog'
import { PostCard } from '@/components/blog/PostCard'
import { TalkBand } from '@/components/blog/Chrome'
import { BlogHead, CategoryBar, Pager } from '@/components/blog/Parts'
import type { Post } from '@/payload-types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { absolute: 'Zoho, ERPNext & IT Guides for Sri Lankan Businesses | AADS Blog' },
  description: 'Practical guides from AADS on Zoho, ERPNext, payroll, websites and AI for small and medium businesses in Sri Lanka.',
  alternates: { canonical: '/blog' },
  openGraph: { type: 'website', url: '/blog', title: 'Blog | AADS', images: [{ url: '/og.png', width: 1200, height: 630 }] },
}

type Props = { searchParams: Promise<{ page?: string }> }

export default async function BlogIndex({ searchParams }: Props) {
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const [posts, categories] = await Promise.all([listPosts({ page }), listCategories()])
  if (page > 1 && !posts.docs.length) notFound()

  const docs = posts.docs as Post[]
  const lead = page === 1 ? (docs.find((p) => p.featured) ?? docs[0]) : undefined
  const rest = docs.filter((p) => p !== lead)

  return (
    <>
      <BlogHead
        title="Notes from the team that sets it up."
        sub="How we set up Zoho, Frappe and ERPNext, build websites, connect AI and keep it all running. Written by the people doing the work."
      />
      <CategoryBar categories={categories} />
      {docs.length === 0 ? (
        <section className="bempty">
          <p>No posts yet. The first ones are on their way.</p>
        </section>
      ) : (
        <>
          {lead && (
            <section className="blead">
              <PostCard post={lead} big />
            </section>
          )}
          {rest.length > 0 && (
            <section className="bgrid">
              {rest.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </section>
          )}
          <Pager page={posts.page ?? 1} total={posts.totalPages} base="/blog" />
        </>
      )}
      <TalkBand />
    </>
  )
}
