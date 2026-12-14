import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { abs, authorsOf, categoryOf, categoryURL, clip, fitTitle, getPost, mediaOf, postURL, relatedPosts, SITE_URL } from '@/lib/blog'
import { Body } from '@/components/blog/Body'
import { Img } from '@/components/blog/Img'
import { Meta, PostCard } from '@/components/blog/PostCard'
import { TalkBand } from '@/components/blog/Chrome'
import { LivePreview } from '@/components/blog/LivePreview'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { post } = await getPost((await params).slug)
  if (!post) return {}
  const og = mediaOf(post.ogImage) ?? mediaOf(post.cover)
  const title = post.metaTitle || post.title
  const description = clip(post.metaDescription || post.excerpt)
  return {
    title: fitTitle(title),
    description,
    alternates: { canonical: postURL(post.slug) },
    openGraph: {
      type: 'article',
      url: postURL(post.slug),
      title,
      description,
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt,
      images: og?.url ? [{ url: abs(og.sizes?.card?.url || og.url)!, alt: og.alt }] : [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image' },
  }
}

export default async function PostPage({ params }: Props) {
  const { post, draft } = await getPost((await params).slug)
  if (!post) notFound()

  const cat = categoryOf(post.category)
  const authors = authorsOf(post.authors)
  const related = await relatedPosts(post)
  const cover = mediaOf(post.cover)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    url: `${SITE_URL}${postURL(post.slug)}`,
    image: cover?.url ? abs(cover.url) : undefined,
    author: authors.map((a) => ({ '@type': 'Person', name: a.name })),
    publisher: { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: 'Aadhi Digital Services', url: SITE_URL, logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` } },
    mainEntityOfPage: `${SITE_URL}${postURL(post.slug)}`,
  }

  return (
    <>
      {draft && (
        <>
          <LivePreview />
          <p className="draftbar">
            Preview of a draft. <a href="/blog/preview?exit=1">Leave preview</a>
          </p>
        </>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="phead">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/blog">Blog</Link>
          {cat && (
            <>
              <span aria-hidden="true">/</span>
              <Link href={categoryURL(cat.slug)}>{cat.title}</Link>
            </>
          )}
        </nav>
        <h1>{post.title}</h1>
        <p className="phead__ex">{post.excerpt}</p>
        <div className="phead__foot">
          {authors.length > 0 && (
            <ul className="byline">
              {authors.map((a) => (
                <li key={a.id}>
                  {a.avatar ? <Img media={a.avatar} size="thumbnail" className="byline__av" sizes="40px" /> : (
                    <span className="byline__av byline__av--t" aria-hidden="true">
                      {a.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('')}
                    </span>
                  )}
                  <span>
                    <b>{a.name}</b>
                    {a.role && <i>{a.role}</i>}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Meta post={{ ...post, category: null }} />
        </div>
      </section>

      {cover && (
        <section className="pcover">
          <Img media={cover} priority sizes="(max-width: 1440px) 100vw, 1360px" />
        </section>
      )}

      <section className="light pbody">
        <div className="light__dots" aria-hidden="true" />
        <article className="pbody__in">
          <Body data={post.content as unknown as SerializedEditorState} />
        </article>
      </section>

      {related.length > 0 && (
        <section className="brel">
          <div className="brel__head">
            <h2>Keep reading</h2>
            <Link className="ulink" href="/blog">
              All posts
            </Link>
          </div>
          <div className="bgrid bgrid--flush">
            {related.map((p) => (
              <PostCard key={p.id} post={p} heading="h3" />
            ))}
          </div>
        </section>
      )}
      <TalkBand title="Want this set up for your business?" />
    </>
  )
}
