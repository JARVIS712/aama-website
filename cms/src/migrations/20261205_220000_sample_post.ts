import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import sharp from 'sharp'

/**
 * Content, not schema: adds the blog topics, an "AADS team" author and one sample post so the
 * blog has something to show. Runs once. Edit or delete the post in the admin like any other.
 */

const SLUG = 'moving-invoicing-off-spreadsheets'

const topics = [
  { title: 'ERPNext & Frappe', slug: 'erpnext-frappe', description: 'Setting up and running ERPNext, Frappe and Frappe HR.' },
  { title: 'Zoho', slug: 'zoho', description: 'Zoho Books, Inventory, CRM and the rest of the suite.' },
  { title: 'Websites & apps', slug: 'websites-apps', description: 'Sites, stores and apps that talk to your systems.' },
  { title: 'AI', slug: 'ai', description: 'Assistants and automations that work on your own data.' },
  { title: 'Managed IT', slug: 'managed-it', description: 'Hosting, backups, email and keeping things up.' },
]

// --- tiny Lexical builders ---
const base = { version: 1, direction: 'ltr' as const, format: '' as const, indent: 0 }
const t = (text: string, format = 0) => ({ type: 'text', text, format, version: 1, detail: 0, mode: 'normal', style: '' })
const p = (...children: ReturnType<typeof t>[]) => ({ ...base, type: 'paragraph', textFormat: 0, children })
const h2 = (s: string) => ({ ...base, type: 'heading', tag: 'h2', children: [t(s)] })
const ul = (items: string[]) => ({
  ...base,
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  children: items.map((s, i) => ({ ...base, type: 'listitem', value: i + 1, children: [t(s)] })),
})
const quote = (s: string) => ({ ...base, type: 'quote', children: [t(s)] })
const block = (fields: Record<string, unknown>) => ({ type: 'block', version: 2, format: '', fields })
const B = 1 // bold

const content = {
  root: {
    ...base,
    type: 'root',
    children: [
      p(
        t('Most businesses come to us in the same place: a spreadsheet of customers, an invoice template in Word or Excel, and one person who knows which numbers are right. It works until the second branch opens, or a customer asks for a statement of everything they owe.'),
      ),
      p(t('Moving to ERPNext fixes that, but only if things are set up in the right order. This is the order we follow.')),

      h2('1. Customers and items first'),
      p(
        t('Before a single invoice, we load the two lists everything else depends on: '),
        t('customers', B),
        t(' (with credit terms and the sales rep who looks after them) and '),
        t('items', B),
        t(' (with prices and tax). If these are clean, invoices fill themselves in. If they are not, every invoice needs fixing by hand.'),
      ),
      ul([
        'One customer record per business, not one per branch or per spelling.',
        'Item codes your team already uses, so nobody has to learn new ones.',
        'Tax set on the item, so the invoice works it out.',
      ]),

      h2('2. An invoice that fits how you sell'),
      p(
        t('ERPNext’s standard invoice is a good start, but most businesses need a few fields of their own. A wholesaler wants the delivery route; an exporter wants the lot number. We add only what you use, so the form stays short.'),
      ),
      block({
        blockType: 'code',
        blockName: '',
        filename: 'sales_invoice.yaml',
        language: 'ERPNext',
        code: 'doctype: Sales Invoice\ncustom_fields:\n  - fieldname: route\n    fieldtype: Link\n    options: Delivery Route\n  - fieldname: credit_days\n    fieldtype: Int',
      }),
      p(t('Your accountant never has to look at this. It is how we describe the setup, and it goes into your handover notes so anyone can see what was changed.')),

      h2('3. Approvals where money leaves the usual path'),
      p(
        t('Most invoices should go out without anyone stopping them. The ones that need a second look are the exceptions: a large discount, a customer over their credit limit. We put an approval step on those, and nowhere else.'),
      ),
      block({
        blockType: 'callout',
        blockName: '',
        tone: 'tip',
        text: 'Start with one rule, such as “discounts over 10% need the sales manager”. Add more only when you see a real problem.',
      }),

      h2('4. Bring over what is open, not all of history'),
      p(
        t('It is tempting to move every old invoice across. We usually do not. We bring over '),
        t('open balances', B),
        t(' (what each customer still owes, and what you owe suppliers) and keep the old spreadsheet as a read-only archive. You start clean, and your old records are still there if anyone asks.'),
      ),

      h2('5. Train on your own invoices'),
      p(
        t('Training works best with real work. On go-live day we sit with the people who raise invoices and do that day’s invoices together in the new system. Questions come up when they are real, and get answered then.'),
      ),
      quote('The goal for week one is simple: every invoice goes out of ERPNext, and nobody opens the old spreadsheet.'),

      h2('What comes next'),
      p(
        t('Once invoicing is steady, the next steps follow from it: stock, so invoices update what is on the shelf; payments, so you can see who has paid; and WhatsApp, so invoices and reminders reach customers where they already are. One at a time, each after the last one works.'),
      ),
      p(t('If you want to talk through where to start, tell us what you use today.')),
    ],
  },
}

const coverSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b1c1b"/><stop offset="1" stop-color="#223a2f"/></linearGradient>
    <pattern id="d" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.2" fill="#9ff0c8" opacity=".18"/></pattern>
  </defs>
  <rect width="1600" height="1000" fill="url(#g)"/>
  <rect width="1600" height="1000" fill="url(#d)"/>
  <g fill="none" stroke="#3a3b39">${Array.from({ length: 9 }, (_, i) => `<line x1="120" y1="${220 + i * 64}" x2="760" y2="${220 + i * 64}"/>`).join('')}
    <line x1="320" y1="220" x2="320" y2="732"/><line x1="560" y1="220" x2="560" y2="732"/></g>
  <path d="M760 476 C 900 476, 900 476, 1000 476" fill="none" stroke="#9ff0c8" stroke-width="2"/>
  <circle cx="1180" cy="476" r="180" fill="none" stroke="#9ff0c8" stroke-width="2"/>
  <circle cx="1180" cy="476" r="120" fill="none" stroke="#9ff0c8" stroke-width="1" opacity=".5"/>
  <path d="M1132 548 1172 404h16l40 144h-28l-20-74-20 74z" fill="#9ff0c8"/>
</svg>`

export async function up(args: MigrateUpArgs): Promise<void> {
  // Sample content must never stop the server from starting: log and move on.
  try {
    await addSamplePost(args)
  } catch (err) {
    args.payload.logger.error({ err, msg: 'Sample post was not added. Add posts in the admin instead.' })
  }
}

async function addSamplePost({ payload, req }: MigrateUpArgs): Promise<void> {
  const existing = await payload.find({ collection: 'posts', where: { slug: { equals: SLUG } }, limit: 1, req, draft: true })
  if (existing.docs.length) return

  const catCount = await payload.count({ collection: 'categories', req })
  if (catCount.totalDocs === 0) {
    for (const [i, c] of topics.entries()) await payload.create({ collection: 'categories', data: { ...c, order: i }, req })
  }
  const erp = await payload.find({ collection: 'categories', where: { slug: { equals: 'erpnext-frappe' } }, limit: 1, req })

  const authorFound = await payload.find({ collection: 'authors', where: { slug: { equals: 'aads-team' } }, limit: 1, req })
  const author =
    authorFound.docs[0] ??
    (await payload.create({ collection: 'authors', data: { name: 'AADS team', slug: 'aads-team', role: 'Aadhi Digital Services' }, req }))

  let cover: number | undefined
  try {
    const data = await sharp(Buffer.from(coverSVG)).jpeg({ quality: 86 }).toBuffer()
    const media = await payload.create({
      collection: 'media',
      data: { alt: 'A spreadsheet grid feeding into the AADS mark' },
      file: { data, mimetype: 'image/jpeg', name: 'invoicing-cover.jpg', size: data.length },
      // Own transaction: if storage fails, only the image is lost, not the topics and post.
    })
    cover = media.id
  } catch (err) {
    payload.logger.warn({ err, msg: 'Sample post: cover image not created; publishing without one.' })
  }

  await payload.create({
    collection: 'posts',
    data: {
      title: 'Moving invoicing off spreadsheets: what to set up first',
      slug: SLUG,
      excerpt:
        'Most businesses come to us with invoices in a spreadsheet and one person who knows which numbers are right. This is the order we set things up in ERPNext, and why.',
      cover,
      content: content as never,
      category: erp.docs[0]?.id,
      authors: [author.id],
      featured: true,
      _status: 'published',
      publishedAt: new Date().toISOString(),
    },
    req,
  })
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({ collection: 'posts', where: { slug: { equals: SLUG } }, req })
}
