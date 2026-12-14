import { draftMode } from 'next/headers'
import { getPayload, type Where } from 'payload'
import config from '@/payload.config'
import type { Author, Category, Media, Post } from '@/payload-types'

/** The public site the blog belongs to. Canonical URLs and nav links point here. */
export const SITE_URL = (process.env.SITE_URL || 'https://aads.lk').replace(/\/$/, '')
/** Where the CMS answers. Media URLs are made absolute with it, so they work when the blog is proxied. */
export const CMS_URL = (process.env.CMS_PUBLIC_URL || 'https://cms.aads.lk').replace(/\/$/, '')

export const PAGE_SIZE = 12

export const postURL = (slug?: string | null) => `/blog/${slug ?? ''}`
export const categoryURL = (slug?: string | null) => `/blog/category/${slug ?? ''}`

export const payload = async () => getPayload({ config })

export const abs = (url?: string | null) => {
  if (!url) return undefined
  return /^https?:\/\//.test(url) ? url : `${CMS_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

export const asDoc = <T extends object>(v: unknown): T | null =>
  v && typeof v === 'object' ? (v as T) : null

export const mediaOf = (v: unknown) => asDoc<Media>(v)
export const categoryOf = (v: unknown) => asDoc<Category>(v)
export const authorsOf = (v: unknown) =>
  (Array.isArray(v) ? v : []).map((a) => asDoc<Author>(a)).filter((a): a is Author => Boolean(a))

export const fmtDate = (iso?: string | null) =>
  iso
    ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Colombo' }).format(
        new Date(iso),
      )
    : ''

const published: Where = { _status: { equals: 'published' } }

export async function listPosts({ page = 1, category }: { page?: number; category?: string } = {}) {
  const p = await payload()
  const where: Where = category ? { and: [published, { 'category.slug': { equals: category } }] } : published
  return p.find({
    collection: 'posts',
    where,
    sort: '-publishedAt',
    limit: PAGE_SIZE,
    page,
    depth: 1,
    overrideAccess: false,
    select: { title: true, slug: true, excerpt: true, cover: true, category: true, publishedAt: true, readingTime: true, featured: true, authors: true },
  })
}

export async function getPost(slug: string) {
  const { isEnabled: draft } = await draftMode()
  const p = await payload()
  const res = await p.find({
    collection: 'posts',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft,
    // Drafts are only reachable through /blog/preview, which checks the editor is logged in.
    overrideAccess: draft,
  })
  return { post: (res.docs[0] as Post | undefined) ?? null, draft }
}

export async function relatedPosts(post: Post, limit = 3) {
  const p = await payload()
  const cat = categoryOf(post.category)
  const res = await p.find({
    collection: 'posts',
    where: {
      and: [published, { id: { not_equals: post.id } }, ...(cat ? [{ category: { equals: cat.id } }] : [])],
    },
    sort: '-publishedAt',
    limit,
    depth: 1,
    overrideAccess: false,
  })
  return res.docs
}

export async function listCategories() {
  const p = await payload()
  const res = await p.find({ collection: 'categories', limit: 50, sort: 'order', depth: 0 })
  return res.docs
}

export async function getCategory(slug: string) {
  const p = await payload()
  const res = await p.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  return res.docs[0] ?? null
}

// Search results show about 60 characters of a title and 160 of a description.
const TITLE_MAX = 60
const DESC_MAX = 160
const SUFFIX = ' | AADS' // the layout's title template

/** A page title for the layout's "%s | AADS" template, dropping the suffix when it would push the title past 60 characters. */
export function fitTitle(title: string): string | { absolute: string } {
  return title.length + SUFFIX.length > TITLE_MAX ? { absolute: title } : title
}

/** Shortens text to 160 characters at a word boundary, for descriptions that fall back to body copy. */
export function clip(text: string, max = DESC_MAX): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.–-]+$/, '')}…`
}
