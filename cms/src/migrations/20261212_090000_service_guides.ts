import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * Content, not schema: one guide for each service AADS wants to rank for (ERP setup, Zoho,
 * managed IT, SME websites). Runs once; edit or delete the posts in the admin like any other.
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
    slug: 'erp-implementation-sri-lanka-sme-guide',
    category: 'erpnext-frappe',
    title: 'ERP implementation in Sri Lanka: a step-by-step plan for SMEs',
    metaTitle: 'ERP Implementation in Sri Lanka: A Plan for SMEs',
    excerpt:
      'Most ERP projects that go wrong in small businesses go wrong before the software is even installed. This is the plan we follow when we set up an ERP system for a Sri Lankan SME, from the first meeting to the month after go-live.',
    metaDescription:
      'How to set up an ERP system for a small or medium business in Sri Lanka: scope, data, VAT, training and go-live, step by step, with the mistakes to avoid.',
    content: doc(
      p(
        'An ERP system puts your accounts, stock, sales, purchasing and often payroll in one place, so everyone works from the same numbers. For a growing Sri Lankan business, that usually means leaving behind Tally, a set of spreadsheets, or both.',
      ),
      p(
        'The software matters less than the way it is set up. We implement ',
        a('ERPNext', `${SITE}/erpnext`),
        ' and ',
        a('Zoho', `${SITE}/zoho`),
        ', and the plan below works for either.',
      ),

      h2('Step 1: Decide what the ERP must fix'),
      p(
        'Start with problems, not features. Write down the three or four things that cost you most today: stock that never matches, invoices that take too long, no idea who owes what, payroll that takes a week. Those become the goals of the project, and the yardstick for whether it worked.',
      ),

      h2('Step 2: Start with one area'),
      p(
        'Trying to switch on accounts, stock, sales, purchasing, manufacturing and HR in one go is the most common reason ERP projects stall. Pick the area that hurts most, usually invoicing or stock, and get that live first. Add the next area once people trust the first.',
      ),
      callout('tip', 'A good first phase is small enough to go live in a few weeks. If the plan for phase one runs to months, it is too big.'),

      h2('Step 3: Map how you actually work'),
      p(
        'Sit with the people who raise invoices, receive stock and approve purchases, and write down what they really do, including the exceptions. A wholesaler’s delivery routes, an exporter’s lot numbers and a clinic’s insurers all need a place in the system. This is where the ERP gets shaped to your business, rather than the other way round.',
      ),

      h2('Step 4: Clean the data before you move it'),
      p('Move the master lists, not the whole history:'),
      ul([
        'Customers and suppliers, merged so each business appears once',
        'Items with consistent codes, units and prices',
        'The chart of accounts your accountant recognises',
        'Open balances on the cut-over date: what customers owe, what you owe, and stock on hand',
      ]),
      p('Keep the old system as a read-only archive. You start clean, and nothing is lost.'),

      h2('Step 5: Set up VAT and documents for Sri Lanka'),
      p(
        'Set up VAT and SSCL rates, your registration details, and invoice and credit note formats that meet the requirements for tax invoices. If payroll is in scope, set up EPF, ETF and APIT as salary components (see our ',
        a('HR and payroll', `${SITE}/frappe-hr`),
        ' page). Have your accountant check all of it before go-live.',
      ),

      h2('Step 6: Train on real work, then go live'),
      p(
        'Training works best with the day’s real transactions. On go-live day, sit with each person and do their actual work in the new system. For the first month, compare the key figures with the old system at month end. Once sales, purchases, VAT and balances agree, retire the old system.',
      ),

      h2('Mistakes we see most often'),
      ul([
        'Customising everything in phase one, before anyone has used the standard features.',
        'Moving years of old transactions instead of clean opening balances.',
        'Leaving the accountant out until year-end.',
        'No one inside the business owning the system after the consultants leave.',
      ]),

      h2('Which ERP should a Sri Lankan SME choose?'),
      p(
        'For most small and medium businesses the choice comes down to ERPNext or Zoho. We compare them, along with Odoo, in ',
        a('ERPNext vs Zoho vs Odoo', `${SITE}/blog/erpnext-vs-zoho-vs-odoo-sri-lanka`),
        '. If you are coming from Tally, read ',
        a('moving from Tally to Zoho Books or ERPNext', `${SITE}/blog/moving-from-tally-to-zoho-books-or-erpnext`),
        '.',
      ),
      p('If you would like a second opinion on your own plan, tell us what you use today and what is slowing you down.'),
    ),
  },
  {
    slug: 'zoho-one-or-single-apps-sri-lanka',
    category: 'zoho',
    title: 'Zoho One or single Zoho apps: what should a Sri Lankan SME buy?',
    metaTitle: 'Zoho One or Single Zoho Apps? A Guide for Sri Lankan SMEs',
    excerpt:
      'Zoho sells its apps one by one and as a bundle called Zoho One. Which is better value depends on how many apps you will really use and how many people need them. Here is how we help customers decide.',
    metaDescription:
      'Should your Sri Lankan business buy Zoho One or individual Zoho apps like Books, CRM and Inventory? How to compare, what to start with, and how setup works.',
    content: doc(
      p(
        'Zoho makes more than forty business apps: accounting, inventory, CRM, HR, help desk, email and more. You can buy them one at a time, or get almost all of them together in Zoho One. As an ',
        a('official Zoho reseller in Sri Lanka', `${SITE}/zoho`),
        ', this is the question we are asked most.',
      ),

      h2('How the two options differ'),
      h3('Single apps'),
      p(
        'Each app has its own plans and its own price, usually per organisation or per user. You pay only for what you use, and you can add more later. This suits a business that needs one or two apps, such as Zoho Books for accounts, or Books with Zoho Inventory.',
      ),
      h3('Zoho One'),
      p(
        'Zoho One is one subscription that covers the whole suite. It is priced per employee or per user, depending on the plan, and includes apps you might otherwise pay for separately: Books, Inventory, CRM, People, Desk, Mail, Analytics and more. The apps share one set of users and data, so they work together out of the box.',
      ),
      callout('note', 'Zoho changes its plans and prices from time to time. We always check current pricing for your number of users before you buy.'),

      h2('A simple rule of thumb'),
      ul([
        [t('One or two apps:', B), t(' buy them individually. Zoho Books, or Books plus Inventory, is where most small businesses start.')],
        [t('Three or four apps or more:', B), t(' price Zoho One. It is often cheaper than the separate subscriptions combined, and adds apps you will grow into.')],
        [t('Many staff who only need email or HR:', B), t(' compare carefully, since Zoho One is counted per person.')],
      ]),

      h2('What Sri Lankan businesses usually start with'),
      p(
        'Most of our customers start with Zoho Books set up for VAT and SSCL, then add Inventory if they hold stock and CRM once sales follow-up becomes the bottleneck. Business email on Zoho Mail is a common early addition, because it is affordable and sits alongside the rest.',
      ),
      p(
        'For payroll with EPF, ETF and APIT, Zoho’s own payroll app is not available in Sri Lanka, so we usually pair Zoho with ',
        a('Frappe HR', `${SITE}/frappe-hr`),
        ' for salaries.',
      ),

      h2('Setup matters more than the plan'),
      p(
        'Whichever you choose, the value comes from the setup: a chart of accounts your accountant recognises, tax set up correctly, clean customer and item lists, and apps connected so data is entered once. That is the part we do, along with training and support after go-live.',
      ),
      p(
        'Not sure whether Zoho or ERPNext fits better? Read ',
        a('ERPNext vs Zoho vs Odoo', `${SITE}/blog/erpnext-vs-zoho-vs-odoo-sri-lanka`),
        ', or tell us what you use today and we will price both options for you.',
      ),
    ),
  },
  {
    slug: 'managed-it-checklist-sri-lanka-sme',
    category: 'managed-it',
    title: 'Managed IT for small businesses in Sri Lanka: a checklist',
    metaTitle: 'Managed IT for Small Businesses in Sri Lanka: A Checklist',
    excerpt:
      'Most small businesses do not need a full-time IT person. They do need a handful of things done properly. This is the checklist we use when we take on a new managed IT customer.',
    metaDescription:
      'A practical IT checklist for SMEs in Sri Lanka: business email, backups, two-step login, devices, hosting and support, and what managed IT services cover.',
    content: doc(
      p(
        'In a small business, IT tends to be whoever knows the most about computers. That works until email stops, a laptop with the only copy of the accounts is stolen, or someone who left months ago still has every password.',
      ),
      p(
        'Managed IT means a team looks after these basics for you, for a monthly fee, instead of you calling someone when things break. Whether you use a provider like us or do it in-house, here is what should be in place.',
      ),

      h2('1. Email on your own domain'),
      p(
        'Use addresses like name@yourbusiness.lk on Google Workspace or Zoho Mail, not personal Gmail accounts. When someone leaves, their mailbox stays with the business, and customers see a professional address.',
      ),

      h2('2. Backups you have tested'),
      ul([
        'Accounting and ERP data backed up every night',
        'Backups kept somewhere other than the office, in an account the business owns',
        'A test restore at least every few months, because an untested backup is a guess',
      ]),

      h2('3. Two-step login everywhere that matters'),
      p(
        'Turn on two-step verification for email, accounting, banking and your domain registrar. It stops most account break-ins on its own. A password manager means nobody keeps passwords in a notebook or a WhatsApp chat.',
      ),

      h2('4. Access that changes when staff change'),
      p(
        'Keep a list of every system and who has access. When someone joins, they get only what they need. When they leave, access is removed the same day, including shared passwords.',
      ),

      h2('5. Devices and network looked after'),
      ul([
        'Laptops and desktops kept up to date, with antivirus switched on',
        'Wi-Fi with a strong password, and a separate network for guests',
        'Printers, fingerprint machines and routers recorded, with their admin logins kept safe',
      ]),

      h2('6. Websites and systems monitored'),
      p(
        'If your website or ERP is hosted, someone should be told when it goes down, before a customer does. SSL certificates, domains and hosting should renew automatically, in the business’s name.',
      ),

      h2('7. Everything written down'),
      p(
        'One document listing every system, who owns the login, where backups go and who to call. If your IT person or provider changes, the next one can pick up from there.',
      ),

      h2('What a managed IT service covers'),
      p(
        'Our ',
        a('managed IT services', `${SITE}/managed-it`),
        ' cover all of the above for small businesses in Jaffna and across Sri Lanka: email, backups, hosting, security, devices and support on WhatsApp and email, with a written handover so everything stays in your name.',
      ),
    ),
  },
  {
    slug: 'sme-website-checklist-sri-lanka',
    category: 'websites-apps',
    title: 'What a small business website in Sri Lanka needs: a checklist',
    metaTitle: 'Small Business Website Checklist for Sri Lanka',
    excerpt:
      'A small business website has two jobs: be found, and turn visitors into enquiries. This is the checklist we build every SME website against, from domain and speed to Google and WhatsApp.',
    metaDescription:
      'What an SME website in Sri Lanka needs to rank on Google and bring in enquiries: .lk domain, mobile speed, Google Business Profile, WhatsApp, SEO basics and more.',
    content: doc(
      p(
        'Most small business websites in Sri Lanka look fine and do very little. They are slow on mobile, missing from Google, and every enquiry lands in an inbox nobody checks. A good site is not about more pages or more animation. It is about getting a few basics right.',
      ),

      h2('1. A domain you own'),
      p(
        'Register your own domain, ideally a .lk or .com that matches your business name, in your business’s name rather than the developer’s. A .lk domain tells Google and customers you are a Sri Lankan business.',
      ),

      h2('2. Fast on a phone'),
      p(
        'Most visitors arrive on a phone, often on mobile data. Pages should load in a couple of seconds: compressed images, no heavy sliders, and hosting that is close to your visitors. Speed also affects how Google ranks you.',
      ),

      h2('3. One page for each thing you sell'),
      p(
        'A single page listing every service cannot rank for all of them. Give each main service or product range its own page, with a clear title like “Website design in Jaffna” or “Zoho Books setup in Sri Lanka”, so it can be found for exactly that search.',
      ),

      h2('4. The SEO basics'),
      ul([
        'A unique page title and description on every page',
        'One clear heading per page that says what the page is about',
        'Structured data so Google knows your business name, address and phone',
        'A sitemap submitted to Google Search Console',
        'Real content: prices or price ranges, FAQs, and examples of your work',
      ]),

      h2('5. Google Business Profile'),
      p(
        'For local searches like “web design Jaffna” or “IT support near me”, your Google Business Profile matters as much as your website. Use exactly the same business name, address and phone on both, and ask happy customers for reviews.',
      ),

      h2('6. Easy ways to get in touch'),
      p(
        'A WhatsApp button, a phone number you can tap, and a short contact form. Send enquiries somewhere they get answered, such as your CRM or a shared inbox, not a mailbox nobody checks.',
      ),

      h2('7. Easy to update'),
      p(
        'You should be able to change prices, add products and post news without calling a developer. A site that cannot be updated goes stale, and stale sites slowly drop in search.',
      ),

      h2('8. Connected to how you work'),
      p(
        'The best SME sites feed the rest of the business: enquiries go into the CRM, orders create invoices, and stock on the site matches the warehouse. That is where a website starts saving time instead of just sitting there.',
      ),

      p(
        'We build ',
        a('SME websites in Jaffna and across Sri Lanka', `${SITE}/websites`),
        ' to this checklist, and connect them to Zoho or ERPNext where it helps. Tell us what you have today and we will tell you what to fix first.',
      ),
    ),
  },
]

export async function up(args: MigrateUpArgs): Promise<void> {
  // Content must never stop the server from starting: log and move on.
  try {
    await addPosts(args)
  } catch (err) {
    args.payload.logger.error({ err, msg: 'Service guides were not added. Add them in the admin instead.' })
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
