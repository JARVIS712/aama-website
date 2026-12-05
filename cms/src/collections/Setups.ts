import type { CollectionConfig } from 'payload'
import { loggedIn, publishedOrLoggedIn } from '../access'

/** "Example setups": a kind of business, the system it runs, and the custom fields we added. */
export const Setups: CollectionConfig = {
  slug: 'setups',
  labels: { singular: 'Example setup', plural: 'Example setups' },
  admin: {
    useAsTitle: 'business',
    defaultColumns: ['business', 'system', 'order', '_status'],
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
    { name: 'business', type: 'text', required: true, admin: { description: 'e.g. Hardware wholesaler' } },
    { name: 'system', type: 'text', required: true, admin: { description: 'e.g. ERPNext, three branches' } },
    {
      name: 'fields',
      type: 'array',
      labels: { singular: 'Field', plural: 'Fields' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { width: '50%', description: 'e.g. credit_days' } },
            { name: 'type', type: 'text', required: true, admin: { width: '50%', description: 'e.g. Int, Link(Employee)' } },
          ],
        },
      ],
    },
    { name: 'services', type: 'relationship', relationTo: 'services', hasMany: true },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
