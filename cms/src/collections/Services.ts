import type { CollectionConfig } from 'payload'
import { loggedIn, publishedOrLoggedIn } from '../access'

/** The service cards ("Zoho & Frappe", "Websites & apps", ...). */
export const Services: CollectionConfig = {
  slug: 'services',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'order', '_status', 'updatedAt'],
    group: 'Site content',
  },
  defaultSort: 'order',
  versions: { drafts: true },
  access: {
    read: publishedOrLoggedIn,
    create: loggedIn,
    update: loggedIn,
    delete: loggedIn,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'Used in the page anchor, e.g. "zoho-frappe".' },
    },
    { name: 'summary', type: 'textarea', required: true, admin: { description: 'One line under the title.' } },
    {
      name: 'tags',
      type: 'array',
      admin: { description: 'Small mono labels, e.g. zoho · frappe · erpnext.' },
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    { name: 'body', type: 'richText', admin: { description: 'Longer description, for a service page.' } },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
