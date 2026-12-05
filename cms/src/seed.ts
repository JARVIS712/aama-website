/**
 * Seeds the CMS with the content currently on aads.aama.lk.
 * Run once on an empty database: pnpm seed
 * Skips any collection that already has entries.
 */
import { getPayload } from 'payload'
import config from './payload.config'

const services = [
  { title: 'Zoho & Frappe', slug: 'zoho-frappe', summary: 'Accounts, stock, sales, HR and payroll, set up for how you work.', tags: ['zoho', 'frappe', 'erpnext'] },
  { title: 'Websites & apps', slug: 'websites-apps', summary: 'Sites, online stores and apps that connect to your systems.', tags: ['web', 'ios', 'android'] },
  { title: 'AI integration', slug: 'ai-integration', summary: 'Assistants and automations that read and update your own data.', tags: ['agents', 'automations'] },
  { title: 'Managed IT', slug: 'managed-it', summary: 'Hosting, backups, email and devices, watched and kept up.', tags: ['support', 'backups', 'hosting'] },
]

const setups = [
  { business: 'Hardware wholesaler', system: 'ERPNext, three branches', fields: [['route', 'Link(Delivery Route)'], ['credit_days', 'Int'], ['sales_rep', 'Link(Employee)']] },
  { business: 'Private clinic', system: 'Frappe and Zoho Books', fields: [['patient_ref', 'Data'], ['practitioner', 'Link(Doctor)'], ['insurer', 'Select']] },
  { business: 'Tea exporter', system: 'Zoho Inventory', fields: [['grade', 'Select'], ['lot_no', 'Data'], ['fob_usd', 'Currency']] },
]

const platforms = ['Zoho', 'Frappe', 'ERPNext', 'Frappe HR', 'WhatsApp Business', 'Google Workspace']

const categories = [
  { title: 'ERPNext & Frappe', description: 'Setting up and running ERPNext, Frappe and Frappe HR.' },
  { title: 'Zoho', description: 'Zoho Books, Inventory, CRM and the rest of the suite.' },
  { title: 'Websites & apps', description: 'Sites, stores and apps that talk to your systems.' },
  { title: 'AI', description: 'Assistants and automations that work on your own data.' },
  { title: 'Managed IT', description: 'Hosting, backups, email and keeping things up.' },
]

const payload = await getPayload({ config })

const empty = async (collection: 'services' | 'setups' | 'platforms' | 'categories') =>
  (await payload.count({ collection, overrideAccess: true })).totalDocs === 0

if (await empty('services')) {
  for (const [i, s] of services.entries()) {
    await payload.create({
      collection: 'services',
      data: { ...s, tags: s.tags.map((label) => ({ label })), order: i, _status: 'published' },
    })
  }
  payload.logger.info(`Seeded ${services.length} services`)
}

if (await empty('setups')) {
  for (const [i, s] of setups.entries()) {
    await payload.create({
      collection: 'setups',
      data: { ...s, fields: s.fields.map(([name, type]) => ({ name, type })), order: i, _status: 'published' },
    })
  }
  payload.logger.info(`Seeded ${setups.length} example setups`)
}

if (await empty('platforms')) {
  for (const [i, name] of platforms.entries()) {
    await payload.create({ collection: 'platforms', data: { name, order: i } })
  }
  payload.logger.info(`Seeded ${platforms.length} platforms`)
}

if (await empty('categories')) {
  for (const [i, c] of categories.entries()) {
    await payload.create({ collection: 'categories', data: { ...c, order: i } })
  }
  payload.logger.info(`Seeded ${categories.length} blog categories`)
}

process.exit(0)
