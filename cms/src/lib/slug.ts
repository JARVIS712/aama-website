import type { FieldHook, TextField } from 'payload'

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

/** A slug field filled from another field when left empty. */
export const slugField = (from: string): TextField => {
  const fill: FieldHook = ({ value, data }) => {
    if (typeof value === 'string' && value.trim()) return slugify(value)
    const src = data?.[from]
    return typeof src === 'string' ? slugify(src) : value
  }
  return {
    name: 'slug',
    type: 'text',
    unique: true,
    index: true,
    admin: { position: 'sidebar', description: `Web address. Filled from the ${from} if left empty.` },
    hooks: { beforeValidate: [fill] },
  }
}
