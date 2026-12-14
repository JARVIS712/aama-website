import Link from 'next/link'
import type { Post } from '@/payload-types'
import { categoryOf, fmtDate, postURL } from '@/lib/blog'
import { Img } from './Img'

export function Meta({ post }: { post: Pick<Post, 'publishedAt' | 'readingTime' | 'category'> }) {
  const cat = categoryOf(post.category)
  return (
    <p className="pmeta">
      {cat && <span className="pmeta__cat">{cat.title}</span>}
      {post.publishedAt && <time dateTime={post.publishedAt}>{fmtDate(post.publishedAt)}</time>}
      {post.readingTime ? <span>{post.readingTime} min read</span> : null}
    </p>
  )
}

// Cards sit straight under the page's H1 on listing pages, so their titles are H2.
// Under a section heading (the "Keep reading" H2 on a post), pass heading="h3".
export function PostCard({ post, big, heading: H = 'h2' }: { post: Post; big?: boolean; heading?: 'h2' | 'h3' }) {
  return (
    <article className={big ? 'pcard pcard--big' : 'pcard'}>
      <Link href={postURL(post.slug)} className="pcard__link">
        <div className="pcard__img">
          {post.cover ? (
            <Img media={post.cover} size="card" priority={big} sizes={big ? '(max-width: 860px) 100vw, 60vw' : undefined} />
          ) : (
            <div className="pcard__ph" aria-hidden="true" />
          )}
        </div>
        <div className="pcard__body">
          <Meta post={post} />
          <H className="pcard__t">{post.title}</H>
          <p className="pcard__ex">{post.excerpt}</p>
          <span className="pcard__go" aria-hidden="true">
            Read →
          </span>
        </div>
      </Link>
    </article>
  )
}
