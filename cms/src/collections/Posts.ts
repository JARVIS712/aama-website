import type { CollectionConfig, FieldHook } from 'payload'
import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { loggedIn, publishedOrLoggedIn } from '../access'
import { slugField } from '../lib/slug'
import { CalloutBlock, CodeBlock } from '../blocks/Code'

/** Rough reading time from the Lexical JSON: 220 words a minute. */
const readingTime: FieldHook = ({ data }) => {
  let words = 0
  const walk = (n: unknown) => {
    if (!n || typeof n !== 'object') return
    const node = n as { text?: unknown; children?: unknown[]; fields?: { code?: unknown } }
    if (typeof node.text === 'string') words += node.text.split(/\s+/).filter(Boolean).length
    if (typeof node.fields?.code === 'string') words += node.fields.code.split(/\s+/).length / 3
    node.children?.forEach(walk)
  }
  walk(data?.content?.root)
  return Math.max(1, Math.round(words / 220))
}

const setPublishedAt: FieldHook = ({ value, siblingData }) => {
  if (!value && siblingData?._status === 'published') return new Date().toISOString()
  return value
}

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', '_status'],
    group: 'Blog',
    livePreview: {
      url: ({ data }) => `/blog/preview?slug=${encodeURIComponent(String(data?.slug ?? ''))}`,
    },
    preview: (doc) => `/blog/preview?slug=${encodeURIComponent(String(doc?.slug ?? ''))}`,
  },
  defaultSort: '-publishedAt',
  versions: { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 30 },
  access: {
    read: publishedOrLoggedIn,
    create: loggedIn,
    update: loggedIn,
    delete: loggedIn,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: { description: 'One or two sentences. Shown on the blog list and in search results.' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'cover', type: 'upload', relationTo: 'media' },
            {
              name: 'content',
              type: 'richText',
              required: true,
              editor: lexicalEditor({
                features: ({ defaultFeatures }) => [
                  ...defaultFeatures.filter((f) => f.key !== 'heading'),
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
                  FixedToolbarFeature(),
                  BlocksFeature({ blocks: [CodeBlock, CalloutBlock] }),
                ],
              }),
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'metaTitle', type: 'text', admin: { description: 'Defaults to the title. Keep it under 53 characters so " | AADS" still fits in search results.' } },
            { name: 'metaDescription', type: 'textarea', admin: { description: 'Defaults to the excerpt. Aim for 70–160 characters.' } },
            { name: 'ogImage', type: 'upload', relationTo: 'media', admin: { description: 'Defaults to the cover.' } },
          ],
        },
      ],
    },
    slugField('title'),
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
      hooks: { beforeChange: [setPublishedAt] },
    },
    { name: 'category', type: 'relationship', relationTo: 'categories', admin: { position: 'sidebar' } },
    { name: 'authors', type: 'relationship', relationTo: 'authors', hasMany: true, admin: { position: 'sidebar' } },
    {
      name: 'services',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      admin: { position: 'sidebar', description: 'Services this post is about.' },
    },
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar', description: 'Show large at the top of the blog.' } },
    {
      name: 'readingTime',
      type: 'number',
      admin: { position: 'sidebar', readOnly: true, description: 'Minutes, worked out on save.' },
      hooks: { beforeChange: [readingTime] },
    },
  ],
}
