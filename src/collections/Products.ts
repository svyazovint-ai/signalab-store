import type { CollectionConfig } from 'payload'
import { canEditContent, isAdmin, publishedOrStaff } from '../access'
import { slugField } from '../fields/slug'
import { faqField } from '../fields/faq'
import { fillSpecMeta } from '../hooks/fillSpecMeta'

/**
 * Товар має два шари полів:
 *  - source.*  — дані з Prom (AllTest). Синхронізація ЗАВЖДИ їх перезаписує,
 *                КРІМ source.price: ціну й видимість (_status) задає «Таблиця товарів» (src/lib/priceSheet.ts).
 *  - решта     — наш контент. Синхронізація їх НІКОЛИ не чіпає.
 * Нові товари з імпорту створюються як чернетки (versions.drafts).
 */
export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Товар', plural: 'Товари' },
  admin: {
    useAsTitle: 'title',
    group: 'Каталог',
    defaultColumns: ['title', 'category', 'source.price', 'source.availability', 'contentStatus', '_status'],
    listSearchableFields: ['title', 'source.sku', 'source.name'],
  },
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 20 },
  access: { read: publishedOrStaff, create: canEditContent, update: canEditContent, delete: isAdmin },
  hooks: { beforeChange: [fillSpecMeta] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Контент',
          fields: [
            { name: 'title', label: 'Назва (H1)', type: 'text', required: true, localized: true },
            {
              name: 'shortAnswer',
              label: 'Коротко',
              type: 'textarea',
              localized: true,
              admin: { description: '2–3 речення: що це, для яких задач, головне обмеження. Перший абзац для людей і AI.' },
            },
            {
              name: 'useCases',
              label: 'Для яких задач',
              type: 'array',
              localized: true,
              fields: [{ name: 'text', type: 'text', required: true }],
            },
            { name: 'description', label: 'Опис', type: 'richText', localized: true },
            { name: 'kit', label: 'Комплектація', type: 'textarea', localized: true },
            faqField,
            {
              name: 'expertNote',
              label: 'Порада експерта',
              type: 'group',
              fields: [
                { name: 'author', label: 'Експерт', type: 'relationship', relationTo: 'authors' },
                { name: 'text', label: 'Порада', type: 'textarea', localized: true },
              ],
            },
          ],
        },
        {
          label: 'Характеристики',
          fields: [
            {
              name: 'specs',
              label: 'Характеристики',
              type: 'array',
              labels: { singular: 'Характеристика', plural: 'Характеристики' },
              admin: { description: 'Ключ — зі схеми категорії; назва й одиниця підставляться автоматично.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'key', label: 'Ключ', type: 'text', required: true, admin: { width: '20%' } },
                    { name: 'label', label: 'Назва', type: 'text', localized: true, admin: { width: '30%' } },
                    { name: 'valueText', label: 'Значення', type: 'text', localized: true, admin: { width: '25%' } },
                    { name: 'valueNumber', label: 'Число (для фільтра)', type: 'number', admin: { width: '15%' } },
                    { name: 'unit', label: 'Од.', type: 'text', admin: { width: '10%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Медіа і документи',
          fields: [
            { name: 'images', label: 'Фото', type: 'upload', relationTo: 'media', hasMany: true },
            { name: 'videoUrl', label: 'Відеоогляд (YouTube)', type: 'text' },
            {
              name: 'documents',
              label: 'Документи',
              type: 'array',
              fields: [
                { name: 'title', label: 'Назва', type: 'text', required: true, localized: true },
                { name: 'file', label: 'Файл', type: 'upload', relationTo: 'media', required: true },
              ],
            },
          ],
        },
        {
          label: 'Зв’язки',
          fields: [
            { name: 'accessories', label: 'Знадобиться разом', type: 'relationship', relationTo: 'products', hasMany: true },
            { name: 'related', label: 'Схожі товари', type: 'relationship', relationTo: 'products', hasMany: true },
            { name: 'guides', label: 'Гайди', type: 'relationship', relationTo: 'articles', hasMany: true },
          ],
        },
        {
          label: 'Джерело (Prom)',
          description: 'Оновлюється автоматично з AllTest. Ручні зміни тут буде перезаписано.',
          fields: [
            {
              name: 'source',
              type: 'group',
              admin: { readOnly: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'promId', label: 'ID у Prom', type: 'number', index: true, unique: true },
                    { name: 'sku', label: 'Артикул', type: 'text', index: true },
                    { name: 'groupId', label: 'Група Prom', type: 'number' },
                  ],
                },
                { name: 'name', label: 'Назва в Prom', type: 'text' },
                {
                  type: 'row',
                  fields: [
                    { name: 'price', label: 'Ціна без ПДВ', type: 'number', admin: { description: 'Задається в «Таблиці товарів».' } },
                    { name: 'oldPrice', label: 'Стара ціна', type: 'number' },
                    { name: 'currency', label: 'Валюта', type: 'text', defaultValue: 'UAH' },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'availability',
                      label: 'Наявність',
                      type: 'select',
                      index: true,
                      options: [
                        { label: 'Є на складі', value: 'in_stock' },
                        { label: 'Під замовлення', value: 'on_order' },
                        { label: 'Немає', value: 'out_of_stock' },
                      ],
                    },
                    { name: 'quantity', label: 'Кількість', type: 'number' },
                  ],
                },
                { name: 'description', label: 'Опис у Prom (оригінал)', type: 'textarea' },
                { name: 'images', label: 'Фото в Prom', type: 'array', fields: [{ name: 'url', type: 'text' }] },
                { name: 'hash', label: 'Хеш даних', type: 'text', admin: { hidden: true } },
                { name: 'syncedAt', label: 'Синхронізовано', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
              ],
            },
          ],
        },
      ],
    },
    slugField('title'),
    { name: 'category', label: 'Категорія', type: 'relationship', relationTo: 'categories', index: true, admin: { position: 'sidebar' } },
    { name: 'brand', label: 'Бренд', type: 'relationship', relationTo: 'brands', admin: { position: 'sidebar' } },
    {
      name: 'leadTimeDays',
      label: 'Термін під замовлення, днів',
      type: 'number',
      admin: { position: 'sidebar', condition: (_, s) => s?.source?.availability === 'on_order' },
    },
    { name: 'warrantyMonths', label: 'Гарантія, міс.', type: 'number', admin: { position: 'sidebar' } },
    {
      name: 'contentStatus',
      label: 'Стан контенту',
      type: 'select',
      defaultValue: 'imported',
      index: true,
      admin: { position: 'sidebar', description: 'Імпортований текст з Prom не публікуємо як є: спершу переписуємо.' },
      options: [
        { label: 'Імпортовано, не оброблено', value: 'imported' },
        { label: 'Переписано, на перевірці', value: 'review' },
        { label: 'Перевірено експертом', value: 'approved' },
      ],
    },
    { name: 'reviewedAt', label: 'Дата перевірки', type: 'date', admin: { position: 'sidebar' } },
    { name: 'featured', label: 'На головній', type: 'checkbox', admin: { position: 'sidebar' } },
  ],
}
