import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'
import { loggedIn } from '../access'
import { crmConfigured, pushLead } from '../lib/crm'

/** Guides on aads.lk that people download after leaving their details. `source` is the CRM lead source. */
export const GUIDES = [
  { label: 'LankaQR guide (Card or QR?)', value: 'lankaqr', page: '/lankaqr-guide', source: 'LankaQR Guide' },
]

export const LANGUAGES = [
  { label: 'English', value: 'en' },
  { label: 'Sinhala', value: 'si' },
  { label: 'Tamil', value: 'ta' },
]

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/**
 * Adds the person to the AAMA CRM as a lead before the download is saved, and records the lead's ID.
 * Never blocks the download: if the CRM is down or not set up, the error is kept on the entry instead.
 */
const toCrm: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  const retry = operation === 'update' && data.sendToCrm
  if (operation !== 'create' && !retry) return data
  delete data.sendToCrm
  // Field validation runs after this hook: don't send an entry that is about to be refused.
  if (!String(data.name ?? '').trim() || !String(data.phone ?? '').trim()) return data
  if (!crmConfigured()) {
    data.crmError = 'Not sent: FRAPPE_URL, FRAPPE_API_KEY and FRAPPE_API_SECRET are not set on the CMS.'
    return data
  }
  const guide = GUIDES.find((g) => g.value === data.guide) ?? GUIDES[0]
  const language = LANGUAGES.find((l) => l.value === data.language)?.label ?? 'English'
  const site = (process.env.SITE_URL || 'https://aads.lk').replace(/\/$/, '')
  try {
    const { lead } = await pushLead({
      name: data.name,
      phone: data.phone,
      email: data.email,
      business: data.business,
      source: guide.source,
      note: {
        title: `Downloaded the ${guide.label}, ${language}`,
        content: `<p>Downloaded <a href="${esc(site + guide.page)}">${esc(guide.label)}</a> in ${esc(language)} from aads.lk.</p>${
          data.business ? `<p>Business: ${esc(data.business)}</p>` : ''
        }`,
      },
    })
    data.crmLead = lead
    data.crmError = null
  } catch (err) {
    req.payload.logger.error({ err, msg: 'Guide download not sent to the CRM' })
    data.crmError = String((err as Error)?.message ?? err).slice(0, 500)
  }
  return data
}

/**
 * Details left by people who download a guide on aads.lk (POST /api/guide-downloads).
 * Each one is also added to the AAMA CRM (admin.aama.lk) as a lead. Only staff can read them here.
 */
export const GuideDownloads: CollectionConfig = {
  slug: 'guide-downloads',
  labels: { singular: 'Guide download', plural: 'Guide downloads' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'business', 'phone', 'guide', 'language', 'crmLead', 'createdAt'],
    group: 'Inbox',
  },
  defaultSort: '-createdAt',
  access: {
    create: () => true,
    read: loggedIn,
    update: loggedIn,
    delete: loggedIn,
  },
  hooks: {
    beforeValidate: [
      ({ data, req, operation }) => {
        if (operation !== 'create' || req.user || !data) return data
        // Honeypot: the site's form leaves "website" empty; bots fill it in.
        if (data.website) throw new APIError('Rejected', 400)
        delete data.website
        // Visitors can't set the CRM fields.
        delete data.crmLead
        delete data.crmError
        delete data.sendToCrm
        if (!data.email) delete data.email
        return data
      },
    ],
    beforeChange: [toCrm],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, maxLength: 200 },
        { name: 'business', type: 'text', maxLength: 200 },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', required: true, maxLength: 50, label: 'Phone or WhatsApp' },
        { name: 'email', type: 'email' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'guide', type: 'select', required: true, defaultValue: 'lankaqr', options: GUIDES.map(({ label, value }) => ({ label, value })) },
        { name: 'language', type: 'select', required: true, defaultValue: 'en', options: LANGUAGES },
      ],
    },
    {
      name: 'crmLead',
      type: 'text',
      label: 'CRM lead',
      admin: { readOnly: true, position: 'sidebar', description: 'The lead on admin.aama.lk.' },
    },
    {
      name: 'crmError',
      type: 'textarea',
      label: 'CRM error',
      admin: { readOnly: true, position: 'sidebar', condition: (d) => Boolean(d?.crmError) },
    },
    {
      name: 'sendToCrm',
      type: 'checkbox',
      label: 'Send to the CRM again on save',
      virtual: true,
      admin: { position: 'sidebar', condition: (d) => !d?.crmLead },
    },
    // Honeypot, never stored with a value.
    { name: 'website', type: 'text', admin: { hidden: true } },
  ],
}
