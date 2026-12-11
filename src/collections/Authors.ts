import type { CollectionConfig } from 'payload'
import { anyone, canEditContent } from '../access'
import { slugField } from '../fields/slug'

/** Експерти: автор і рецензент контенту (E-E-A-T і довіра для AI-пошуку). */
export const Authors: CollectionConfig = {
  slug: 'authors',
  labels: { singular: 'Експерт', plural: 'Експерти' },
  admin: { useAsTitle: 'name', group: 'Контент' },
  access: { read: anyone, create: canEditContent, update: canEditContent, delete: canEditContent },
  fields: [
    { name: 'name', label: 'Ім’я та прізвище', type: 'text', required: true, localized: true },
    slugField('name'),
    { name: 'jobTitle', label: 'Посада', type: 'text', localized: true, defaultValue: 'Інженер' },
    { name: 'photo', label: 'Фото', type: 'upload', relationTo: 'media' },
    { name: 'bio', label: 'Коротко про досвід', type: 'textarea', localized: true },
    {
      name: 'expertise',
      label: 'Напрями',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'ВЧ-вимірювання', value: 'rf' },
        { label: 'Оптика', value: 'fiber' },
        { label: 'Електрика', value: 'electrical' },
      ],
    },
    {
      name: 'sameAs',
      label: 'Профілі (LinkedIn, YouTube тощо)',
      type: 'array',
      fields: [{ name: 'url', type: 'text', required: true }],
    },
  ],
}
