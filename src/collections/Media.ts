import type { CollectionConfig } from 'payload'
import { anyone, isStaff } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Файл', plural: 'Медіа' },
  admin: { group: 'Контент' },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  fields: [
    {
      name: 'alt',
      label: 'Alt-текст',
      type: 'text',
      required: true,
      localized: true,
      admin: { description: 'Що на фото, українською. Важливо для SEO і доступності.' },
    },
    {
      name: 'origin',
      label: 'Походження',
      type: 'select',
      defaultValue: 'own',
      options: [
        { label: 'Власне фото', value: 'own' },
        { label: 'Фото виробника', value: 'manufacturer' },
        { label: 'Імпорт з Prom', value: 'prom' },
      ],
    },
  ],
  upload: {
    mimeTypes: ['image/*', 'application/pdf', 'video/mp4'],
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      { name: 'thumb', width: 320, height: 320, fit: 'inside', formatOptions: { format: 'webp' } },
      { name: 'card', width: 640, height: 480, fit: 'inside', formatOptions: { format: 'webp' } },
      { name: 'medium', width: 1080, height: 1080, fit: 'inside', formatOptions: { format: 'webp' } },
      { name: 'large', width: 1600, fit: 'inside', formatOptions: { format: 'webp' } },
    ],
  },
}
