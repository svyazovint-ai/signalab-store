import type { CollectionConfig } from 'payload'
import { canEditContent, isAdmin, publishedOrStaff } from '../access'
import { slugField } from '../fields/slug'
import { faqField } from '../fields/faq'

/** Гайди, порівняння, інструкції. Структура "спершу відповідь" для SEO і GEO. */
export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'Матеріал', plural: 'Гайди і статті' },
  admin: { useAsTitle: 'title', group: 'Контент', defaultColumns: ['title', 'kind', 'author', 'reviewedAt', '_status'] },
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 30 },
  access: { read: publishedOrStaff, create: canEditContent, update: canEditContent, delete: isAdmin },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Контент',
          fields: [
            { name: 'title', label: 'Заголовок (H1)', type: 'text', required: true, localized: true },
            {
              name: 'shortAnswer',
              label: 'Коротка відповідь',
              type: 'textarea',
              required: true,
              localized: true,
              admin: { description: 'Відповідь на питання із заголовка за 2–4 речення. Йде першою на сторінці.' },
            },
            { name: 'body', label: 'Текст', type: 'richText', localized: true },
            {
              name: 'comparison',
              label: 'Таблиця вибору',
              type: 'group',
              fields: [
                { name: 'caption', label: 'Заголовок таблиці', type: 'text', localized: true },
                { name: 'columns', label: 'Колонки', type: 'array', fields: [{ name: 'label', type: 'text', required: true, localized: true }] },
                {
                  name: 'rows',
                  label: 'Рядки',
                  type: 'array',
                  fields: [{ name: 'cells', type: 'array', fields: [{ name: 'value', type: 'text', localized: true }] }],
                },
              ],
            },
            faqField,
          ],
        },
        {
          label: 'Звʼязки',
          fields: [
            { name: 'recommended', label: 'Рекомендовані товари', type: 'relationship', relationTo: 'products', hasMany: true },
            { name: 'categories', label: 'Категорії', type: 'relationship', relationTo: 'categories', hasMany: true },
          ],
        },
      ],
    },
    slugField('title'),
    {
      name: 'kind',
      label: 'Тип',
      type: 'select',
      defaultValue: 'guide',
      admin: { position: 'sidebar' },
      options: [
        { label: 'Гайд з вибору', value: 'guide' },
        { label: 'Порівняння', value: 'comparison' },
        { label: 'Інструкція', value: 'howto' },
        { label: 'Огляд', value: 'review' },
      ],
    },
    { name: 'author', label: 'Автор / рецензент', type: 'relationship', relationTo: 'authors', required: true, admin: { position: 'sidebar' } },
    { name: 'reviewedAt', label: 'Перевірено', type: 'date', required: true, admin: { position: 'sidebar' } },
    { name: 'readingMinutes', label: 'Хвилин читання', type: 'number', admin: { position: 'sidebar' } },
    { name: 'cover', label: 'Обкладинка', type: 'upload', relationTo: 'media', admin: { position: 'sidebar' } },
  ],
}
