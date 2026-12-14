import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * Content, not schema: search-result descriptions for two posts whose snippets ran past
 * 160 characters (found by a site audit). A post is only changed while its description is
 * still the old text, so anything edited in the admin since is left alone.
 */

const fixes = [
  {
    slug: 'moving-invoicing-off-spreadsheets',
    // No metaDescription was set, so the 163-character excerpt was used.
    from: 'Most businesses come to us with invoices in a spreadsheet and one person who knows which numbers are right. This is the order we set things up in ERPNext, and why.',
    to: 'Most businesses keep invoices in a spreadsheet only one person understands. This is the order we set things up in ERPNext instead, and why.',
  },
  {
    slug: 'sme-website-checklist-sri-lanka',
    from: 'What an SME website in Sri Lanka needs to rank on Google and bring in enquiries: .lk domain, mobile speed, Google Business Profile, WhatsApp, SEO basics and more.',
    to: 'What an SME website in Sri Lanka needs to rank on Google and bring in enquiries: .lk domain, mobile speed, Google Business Profile, WhatsApp and SEO basics.',
  },
]

async function apply({ payload, req }: MigrateUpArgs | MigrateDownArgs, dir: 'up' | 'down'): Promise<void> {
  for (const fix of fixes) {
    const [from, to] = dir === 'up' ? [fix.from, fix.to] : [fix.to, fix.from]
    const found = await payload.find({ collection: 'posts', where: { slug: { equals: fix.slug } }, limit: 1, req, draft: true })
    const post = found.docs[0]
    if (!post || post._status !== 'published') continue // missing, or an unpublished draft is pending: leave it
    if ((post.metaDescription || post.excerpt) !== from) continue
    await payload.update({ collection: 'posts', id: post.id, data: { metaDescription: to }, req })
  }
}

export async function up(args: MigrateUpArgs): Promise<void> {
  try {
    await apply(args, 'up')
  } catch (err) {
    args.payload.logger.error({ err, msg: 'Post meta descriptions were not updated. Edit them in the admin instead.' })
  }
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await apply(args, 'down')
}
