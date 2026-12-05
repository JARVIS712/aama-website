import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'
import { loggedIn } from '../access'

export const NEEDS = [
  { label: 'Zoho & Frappe', value: 'zoho-frappe' },
  { label: 'Website or app', value: 'web-app' },
  { label: 'AI integration', value: 'ai' },
  { label: 'Managed IT', value: 'managed-it' },
  { label: 'Not sure yet', value: 'not-sure' },
]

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
