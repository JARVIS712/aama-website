import type { Block } from 'payload'

export const CodeBlock: Block = {
  slug: 'code',
  interfaceName: 'CodeBlock',
  labels: { singular: 'Code', plural: 'Code' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'filename', type: 'text', admin: { width: '60%', description: 'e.g. sales_invoice.yaml' } },
        { name: 'language', type: 'text', admin: { width: '40%', description: 'e.g. ERPNext, Python, Deluge' } },
      ],
    },
    { name: 'code', type: 'code', required: true },
  ],
}

export const CalloutBlock: Block = {
  slug: 'callout',
  interfaceName: 'CalloutBlock',
  fields: [
    {
      name: 'tone',
      type: 'select',
      defaultValue: 'note',
      options: [
        { label: 'Note', value: 'note' },
        { label: 'Tip', value: 'tip' },
        { label: 'Warning', value: 'warning' },
      ],
    },
    { name: 'text', type: 'textarea', required: true },
  ],
}
