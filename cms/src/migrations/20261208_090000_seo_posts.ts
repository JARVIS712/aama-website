import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * Content, not schema: two guides aimed at what Sri Lankan businesses search for before they
 * choose a system. Runs once; edit or delete the posts in the admin like any other.
 */

const SITE = 'https://aads.lk'

// --- tiny Lexical builders (same shape as the sample post) ---
const base = { version: 1, direction: 'ltr' as const, format: '' as const, indent: 0 }
type N = Record<string, unknown>
const t = (text: string, format = 0): N => ({ type: 'text', text, format, version: 1, detail: 0, mode: 'normal', style: '' })
const a = (text: string, url: string): N => ({
  ...base,
  type: 'link',
  version: 3,
  fields: { url, newTab: false, linkType: 'custom' },
  children: [t(text)],
})
const p = (...children: (N | string)[]): N => ({
  ...base,
  type: 'paragraph',
  textFormat: 0,
  children: children.map((c) => (typeof c === 'string' ? t(c) : c)),
})
const h2 = (s: string): N => ({ ...base, type: 'heading', tag: 'h2', children: [t(s)] })
const h3 = (s: string): N => ({ ...base, type: 'heading', tag: 'h3', children: [t(s)] })
const ul = (items: (string | (N | string)[])[]): N => ({
  ...base,
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  children: items.map((it, i) => ({
    ...base,
    type: 'listitem',
    value: i + 1,
    children: (Array.isArray(it) ? it : [it]).map((c) => (typeof c === 'string' ? t(c) : c)),
  })),
})
const callout = (tone: 'tip' | 'note' | 'warning', text: string): N => ({
  type: 'block',
  version: 2,
  format: '',
  fields: { blockType: 'callout', blockName: '', tone, text },
})
const B = 1
const doc = (...children: N[]) => ({ root: { ...base, type: 'root', children } })

const posts = [
  {
    slug: 'erpnext-vs-zoho-vs-odoo-sri-lanka',
    category: 'erpnext-frappe',
    title: 'ERPNext vs Zoho vs Odoo: which suits a small business in Sri Lanka?',
    metaTitle: 'ERPNext vs Zoho vs Odoo for Sri Lankan SMEs',
    excerpt:
      'Three systems come up in almost every conversation we have with Sri Lankan businesses moving off Tally or spreadsheets. Here is how ERPNext, Zoho and Odoo differ on cost, features and support, and how to choose.',
    metaDescription:
      'ERPNext, Zoho or Odoo? A plain comparison of cost, stock, payroll, VAT and local support for small and medium businesses in Sri Lanka.',
    content: doc(
      p(
        'When a Sri Lankan business outgrows Tally or a set of spreadsheets, three names come up again and again: ERPNext, Zoho and Odoo. All three can run accounts, stock and sales. They differ in how you pay for them, how deep they go, and how much looking after they need.',
      ),
      p(
        'We should say where we stand. AADS is an official Zoho reseller and we also implement ERPNext, so we set up both. We do not sell Odoo. This guide is how we explain the choice to customers.',
      ),

      h2('The short answer'),
      ul([
        [t('Choose Zoho', B), t(' if you want hosted apps with almost nothing to maintain, are happy with a monthly subscription, and your stock and manufacturing needs are simple.')],
        [t('Choose ERPNext', B), t(' if stock, batches, manufacturing or many users matter, and you would rather pay for setup and hosting than a per-user licence.')],
        [t('Consider Odoo', B), t(' if you need one of its specialised apps and have a local Odoo partner you trust. The full feature set is in the paid Enterprise edition.')],
      ]),

      h2('How you pay'),
      h3('Zoho'),
      p(
        'Zoho is a subscription. You pay per organisation or per user each month or year, and Zoho runs the servers, updates and backups. Zoho One bundles the whole suite under one per-employee price, which is often cheaper than paying for four or five apps separately.',
      ),
      h3('ERPNext'),
      p(
        'ERPNext is open source, so there is no licence fee per user. You pay for setup, for hosting (or run it on your own server), and for support. As your team grows the software cost does not, which is why it suits businesses with many users on the floor, in the warehouse or across branches.',
      ),
      h3('Odoo'),
      p(
        'Odoo has a free Community edition and a paid Enterprise edition charged per user. Many of the features businesses ask for, including the full accounting app, are in Enterprise, so most companies end up paying per user as well as for implementation.',
      ),

      h2('Accounts and VAT'),
      p(
        'All three handle double-entry accounting, multiple currencies and bank reconciliation, and all three can be set up for Sri Lankan VAT and SSCL with the right tax templates and invoice formats. The work is in the setup: a chart of accounts your accountant recognises, the right tax rates on items, and opening balances that agree with your last audited figures.',
      ),
      callout('tip', 'Whatever you pick, ask your accountant to check the chart of accounts and tax setup before you go live. It takes an hour and saves a messy year-end.'),

      h2('Stock and manufacturing'),
      p(
        'This is where the three differ most. Zoho Inventory covers items, warehouses, batches and reorder levels well, and is plenty for most retailers and distributors. ERPNext and Odoo go further: bills of materials, work orders, landed costs, quality checks and more detailed stock valuation. If you make things, or your stock is your biggest asset, lean towards ERPNext.',
      ),

      h2('Payroll in Sri Lanka'),
      p(
        'Payroll is a common gap. Zoho Payroll is not available in Sri Lanka, so Zoho users usually run Zoho People for leave and attendance and handle salaries elsewhere. ',
        a('Frappe HR', `${SITE}/frappe-hr`),
        ' (the HR app that works with ERPNext) can be set up with EPF, ETF and APIT, and runs payroll in the same system as your accounts. It also works alongside Zoho if you prefer Zoho for everything else.',
      ),

      h2('Maintenance and support'),
      p(
        'Zoho needs the least looking after: updates and backups are handled for you. ERPNext and Odoo need someone to host, back up and update them, either your own IT person or a partner like us. In return you control the server, the data and the upgrade timing.',
      ),
      p(
        'Local support matters more than any feature list. Before you choose, ask who will answer when an invoice will not post at 5pm on the last day of the month, and how quickly.',
      ),

      h2('A simple way to decide'),
      ul([
        'Count the people who will use the system every day. Many users favours ERPNext.',
        'List what you make or hold in stock. Manufacturing or complex stock favours ERPNext.',
        'Ask whether anyone will look after a server. If not, Zoho is simpler.',
        'Check payroll: if you want EPF, ETF and APIT in the same system, plan for Frappe HR.',
        'Start with one area, usually invoicing or stock, and add the rest once it works.',
      ]),
      p(
        'If you want a second opinion on your own case, tell us what you use today. We set up both ',
        a('Zoho', `${SITE}/zoho`),
        ' and ',
        a('ERPNext', `${SITE}/erpnext`),
        ', so we will tell you which one fits.',
      ),
    ),
  },
  {
    slug: 'moving-from-tally-to-zoho-books-or-erpnext',
    category: 'zoho',
    title: 'Moving from Tally to Zoho Books or ERPNext: a step-by-step guide',
    metaTitle: 'Moving from Tally to Zoho Books or ERPNext',
    excerpt:
      'Tally has served a lot of Sri Lankan businesses well. When it stops being enough, here is how to move to Zoho Books or ERPNext without losing your figures or your accountant’s trust.',
    metaDescription:
      'How to move from Tally to Zoho Books or ERPNext in Sri Lanka: what to export, what to leave behind, opening balances, VAT setup and go-live.',
    content: doc(
      p(
        'Tally is still the accounting software on most desks in Sri Lanka, and for good reason: it is fast, accountants know it, and it does the books well. Businesses usually start looking elsewhere when they need more than the books: several people working at once from different places, stock across branches, online orders, or reports the owner can open on a phone.',
      ),
      p(
        'Moving is less work than most people expect, if you move the right things. This is the order we follow when we move customers from Tally to ',
        a('Zoho Books', `${SITE}/zoho`),
        ' or ',
        a('ERPNext', `${SITE}/erpnext`),
        '.',
      ),

      h2('1. Pick a clean cut-over date'),
      p(
        'Move at the start of a month, and ideally at the start of a quarter or financial year, so VAT periods and reports line up. Close the last month in Tally first, so the balances you carry over are final.',
      ),

      h2('2. Export masters, not history'),
      p('From Tally, export the lists everything else depends on:'),
      ul([
        'Chart of accounts (ledgers and groups)',
        'Customers and suppliers, with addresses, VAT numbers and credit terms',
        'Stock items, units, and godowns or warehouses',
        'Tax ledgers and rates',
      ]),
      p(
        'We clean these on the way across: merge duplicate customers, drop ledgers nobody has used in years, and give items consistent codes. A tidy start is worth more than a complete copy.',
      ),
      callout('note', 'You do not need to move every old voucher. Keep Tally (or a full backup of its data) as a read-only archive for audits and look-ups.'),

      h2('3. Bring over opening balances'),
      p(
        'On the cut-over date, enter opening balances for every ledger, plus the details behind them: each unpaid customer invoice, each unpaid supplier bill, and stock quantities and values by warehouse. The trial balance in the new system should match Tally’s to the rupee before you go further.',
      ),

      h2('4. Set up VAT and invoice formats'),
      p(
        'Set up VAT and SSCL rates on items and customers, your VAT registration details, and invoice and credit note formats that meet the requirements for tax invoices. Print a few test invoices and have your accountant sign them off.',
      ),

      h2('5. Decide who does what'),
      p(
        'Tally is often run by one person. Zoho Books and ERPNext let many people work at once, so decide who can raise invoices, who approves discounts, and who can see salaries or profit. Set roles before go-live, not after.',
      ),

      h2('6. Run both for one month'),
      p(
        'For the first month, keep Tally available but enter new transactions only in the new system. At month end, compare the key figures: sales, purchases, VAT, receivables and payables. Once they agree, retire Tally to archive.',
      ),

      h2('Zoho Books or ERPNext?'),
      p(
        'If you mainly need accounts, invoicing and light stock, with nothing to host, Zoho Books is the quicker move. If you hold a lot of stock, manufacture, or have many users, ERPNext is usually the better long-term home. We compare them in more detail in ',
        a('ERPNext vs Zoho vs Odoo', `${SITE}/blog/erpnext-vs-zoho-vs-odoo-sri-lanka`),
        '.',
      ),
      p(
        'If you would like help with the move, tell us what you run today. We do the export, clean-up, setup and training, and stay on for support.',
      ),
    ),
  },
]

export async function up(args: MigrateUpArgs): Promise<void> {
  // Content must never stop the server from starting: log and move on.
  try {
    await addPosts(args)
  } catch (err) {
    args.payload.logger.error({ err, msg: 'SEO posts were not added. Add them in the admin instead.' })
  }
}

async function addPosts({ payload, req }: MigrateUpArgs): Promise<void> {
  const authorFound = await payload.find({ collection: 'authors', where: { slug: { equals: 'aads-team' } }, limit: 1, req })
  const author =
    authorFound.docs[0] ??
    (await payload.create({ collection: 'authors', data: { name: 'AADS team', slug: 'aads-team', role: 'Aadhi Digital Services' }, req }))

  for (const post of posts) {
    const existing = await payload.find({ collection: 'posts', where: { slug: { equals: post.slug } }, limit: 1, req, draft: true })
    if (existing.docs.length) continue
    const cat = await payload.find({ collection: 'categories', where: { slug: { equals: post.category } }, limit: 1, req })
    await payload.create({
      collection: 'posts',
      data: {
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        metaTitle: post.metaTitle,
        metaDescription: post.metaDescription,
        content: post.content as never,
        category: cat.docs[0]?.id,
        authors: [author.id],
        _status: 'published',
        publishedAt: new Date().toISOString(),
      } as never,
      req,
    })
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  for (const post of posts) await payload.delete({ collection: 'posts', where: { slug: { equals: post.slug } }, req })
}
