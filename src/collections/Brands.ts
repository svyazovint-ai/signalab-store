import type { CollectionConfig } from 'payload'
import { anyone, canEditContent } from '../access'
import { slugField } from '../fields/slug'

export const Brands: CollectionConfig = {
  slug: 'brands',
  labels: { singular: 'Бренд', plural: 'Бренди' },
  admin: { useAsTitle: 'name', group: 'Каталог' },
  access: { read: anyone, create: canEditContent, update: canEditContent, delete: canEditContent },
  fields: [
    { name: 'name', label: 'Назва', type: 'text', required: true },
    slugField('name'),
    { name: 'logo', label: 'Логотип', type: 'upload', relationTo: 'media' },
    { name: 'country', label: 'Країна', type: 'text', localized: true },
    { name: 'website', label: 'Офіційний сайт', type: 'text' },
    { name: 'description', label: 'Опис', type: 'textarea', localized: true },
  ],
}
