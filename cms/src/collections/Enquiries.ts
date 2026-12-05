import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'
import { loggedIn } from '../access'

export const NEEDS = [
  { label: 'Zoho & Frappe', value: 'zoho-frappe' },
  { label: 'Website or app', value: 'web-app' },
  { label: 'AI integration', value: 'ai' },
  { label: 'Managed IT', value: 'managed-it' },
  { label: 'Not sure yet', value: 'not-sure' },
]

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** Emails each new enquiry to the addresses in Site settings → Contact. Never blocks or fails the submission. */
const notify: CollectionAfterChangeHook = ({ doc, operation, req }) => {
  if (operation !== 'create') return doc
  const send = async () => {
    const settings = await req.payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true })
    const to = String((settings as { notifyEmails?: string | null }).notifyEmails ?? '')
      .split(/[,;\s]+/)
      .filter((a) => /^\S+@\S+\.\S+$/.test(a))
    if (!to.length) return
    const base = (process.env.PAYLOAD_PUBLIC_SERVER_URL || process.env.CMS_PUBLIC_URL || '').replace(/\/$/, '')
    const link = `${base}/admin/collections/enquiries/${doc.id}`
    const needs = (doc.needs ?? []).map((n: string) => NEEDS.find((o) => o.value === n)?.label ?? n).join(', ')
    const rows: [string, unknown][] = [
      ['Name', doc.name],
      ['Business', doc.business],
      ['Email', doc.email],
      ['Phone / WhatsApp', doc.phone],
      ['Needs', needs],
    ]
    await req.payload.sendEmail({
      to,
      replyTo: doc.email,
      subject: `New enquiry: ${doc.name}${doc.business ? ` (${doc.business})` : ''}`,
      text: [...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), '', doc.message ?? '', '', link].join('\n'),
      html: `<table cellpadding="6" style="font:14px/1.5 sans-serif;border-collapse:collapse">${rows
        .filter(([, v]) => v)
        .map(([k, v]) => `<tr><td style="color:#666">${esc(k)}</td><td>${esc(v)}</td></tr>`)
        .join('')}</table><p style="font:14px/1.6 sans-serif;white-space:pre-wrap">${esc(doc.message)}</p><p style="font:14px sans-serif"><a href="${esc(link)}">Open in the CMS</a></p>`,
    })
  }
  // Fire and forget: the visitor's form gets its answer without waiting for the mail server.
  void send().catch((err) => req.payload.logger.error({ err, msg: 'Enquiry email not sent' }))
  return doc
}

/**
 * Contact-form submissions from aads.aama.lk.
 * Anyone may create one (POST /api/enquiries); only logged-in staff can read or change them.
 */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'business', 'email', 'status', 'createdAt'],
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
    afterChange: [notify],
    beforeValidate: [
      ({ data, req, operation }) => {
        if (operation !== 'create' || req.user || !data) return data
        // Honeypot: the site's form leaves "website" empty; bots fill it in.
        if (data.website) throw new APIError('Rejected', 400)
        delete data.website
        // Visitors can't set staff-only fields.
        delete data.status
        delete data.notes
        return data
      },
    ],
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
        { name: 'email', type: 'email', required: true },
        { name: 'phone', type: 'text', maxLength: 50, label: 'Phone or WhatsApp' },
      ],
    },
    { name: 'needs', type: 'select', hasMany: true, options: NEEDS },
    { name: 'message', type: 'textarea', maxLength: 5000 },
    { name: 'source', type: 'text', defaultValue: 'aads', admin: { readOnly: true, position: 'sidebar' } },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Won', value: 'won' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'notes', type: 'textarea', admin: { description: 'Internal notes, never shown to the visitor.' } },
    // Honeypot, never stored with a value.
    { name: 'website', type: 'text', admin: { hidden: true } },
  ],
}
