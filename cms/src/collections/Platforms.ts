import type { CollectionConfig } from 'payload'
import { anyone, loggedIn } from '../access'

/** The "We work with" strip. */
export const Platforms: CollectionConfig = {
  slug: 'platforms',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'order'], group: 'Site content' },
  defaultSort: 'order',
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'url', type: 'text' },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
