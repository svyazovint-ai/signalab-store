import type { CollectionConfig } from 'payload'
import { canEditContent, isAdmin, publishedOrStaff } from '../access'
import { slugField } from '../fields/slug'

/** Службові сторінки: про нас, доставка і оплата, гарантія, контакти. */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Сторінка', plural: 'Сторінки' },
  admin: { useAsTitle: 'title', group: 'Контент' },
  versions: { drafts: true },
  access: { read: publishedOrStaff, create: canEditContent, update: canEditContent, delete: isAdmin },
  fields: [
    { name: 'title', label: 'Заголовок', type: 'text', required: true, localized: true },
    { name: 'body', label: 'Текст', type: 'richText', localized: true },
    slugField('title'),
  ],
}
