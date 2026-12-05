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

export function PostCard({ post, big }: { post: Post; big?: boolean }) {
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
          <h3>{post.title}</h3>
          <p className="pcard__ex">{post.excerpt}</p>
          <span className="pcard__go" aria-hidden="true">
            Read →
          </span>
        </div>
      </Link>
    </article>
  )
}
