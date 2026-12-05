import { abs, mediaOf } from '@/lib/blog'

type Props = { media: unknown; size?: 'thumbnail' | 'card'; className?: string; priority?: boolean; sizes?: string }

/** A plain <img> with srcset from the Media sizes. Works on both the CMS and the proxied site. */
export function Img({ media, size, className, priority, sizes = '(max-width: 860px) 100vw, 50vw' }: Props) {
  const m = mediaOf(media)
  if (!m?.url) return null
  const s = m.sizes
  const set = [
    s?.thumbnail?.url && s.thumbnail.width ? `${abs(s.thumbnail.url)} ${s.thumbnail.width}w` : null,
    s?.card?.url && s.card.width ? `${abs(s.card.url)} ${s.card.width}w` : null,
    m.width ? `${abs(m.url)} ${m.width}w` : null,
  ].filter(Boolean)
  const src = (size && s?.[size]?.url) || m.url
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={abs(src)}
      srcSet={set.length ? set.join(', ') : undefined}
      sizes={set.length ? sizes : undefined}
      alt={m.alt ?? ''}
      width={m.width ?? undefined}
      height={m.height ?? undefined}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
