import type { GlobalConfig } from 'payload'
import { anyone, loggedIn } from '../access'

/** Copy that appears once on the AADS site: hero, contact details, SEO. */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Site content' },
  access: { read: anyone, update: loggedIn },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            { name: 'headline', type: 'text', defaultValue: 'Business systems, set up and kept running.' },
            {
              name: 'subhead',
              type: 'textarea',
              defaultValue:
                'Zoho, Frappe and ERPNext, websites and apps, and AI that works with them. For small and medium businesses.',
            },
            { name: 'quote', type: 'text', defaultValue: 'One team to call, from the first spreadsheet to the system that replaces it.' },
          ],
        },
        {
          label: 'Contact',
          fields: [
            { name: 'email', type: 'email' },
            { name: 'phone', type: 'text' },
            { name: 'whatsapp', type: 'text', admin: { description: 'Number in international format, e.g. 94771234567' } },
            { name: 'address', type: 'textarea' },
            {
              name: 'notifyEmails',
              label: 'Send new enquiries to',
              type: 'text',
              admin: {
                description:
                  'Email addresses, separated by commas. Each new contact-form enquiry is emailed here. Needs email sending (SMTP) to be set up on the server.',
              },
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'metaTitle', type: 'text', defaultValue: 'AADS | Business systems, set up and kept running' },
            { name: 'metaDescription', type: 'textarea' },
            { name: 'ogImage', type: 'upload', relationTo: 'media' },
          ],
        },
      ],
    },
  ],
}
