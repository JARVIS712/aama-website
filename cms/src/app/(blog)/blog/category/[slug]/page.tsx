import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { categoryURL, getCategory, listCategories, listPosts } from '@/lib/blog'
import { PostCard } from '@/components/blog/PostCard'
import { TalkBand } from '@/components/blog/Chrome'
import { BlogHead, CategoryBar, Pager } from '@/components/blog/Parts'
import type { Post } from '@/payload-types'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cat = await getCategory((await params).slug)
  if (!cat) return {}
  return {
    title: `${cat.title} | Blog`,
    description: cat.description ?? undefined,
    alternates: { canonical: categoryURL(cat.slug) },
  }
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const [cat, categories, posts] = await Promise.all([getCategory(slug), listCategories(), listPosts({ page, category: slug })])
  if (!cat || (page > 1 && !posts.docs.length)) notFound()

  return (
    <>
      <BlogHead kicker="Blog / Topic" title={cat.title} sub={cat.description} />
      <CategoryBar categories={categories} active={slug} />
      {posts.docs.length ? (
        <section className="bgrid">
          {(posts.docs as Post[]).map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </section>
      ) : (
        <section className="bempty">
          <p>Nothing in this topic yet.</p>
        </section>
      )}
      <Pager page={posts.page ?? 1} total={posts.totalPages} base={categoryURL(slug)} />
      <TalkBand />
    </>
  )
}
