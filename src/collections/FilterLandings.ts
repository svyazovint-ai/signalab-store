import type { CollectionConfig } from 'payload'
import { anyone, canEditContent } from '../access'
import { slugField } from '../fields/slug'

/**
 * Посадкові сторінки фільтрів, які ми свідомо віддаємо в індекс
 * (наприклад "вимірювачі потужності до 6 ГГц"). Решта комбінацій фільтрів — noindex + canonical.
 */
export const FilterLandings: CollectionConfig = {
  slug: 'filter-landings',
  labels: { singular: 'Сторінка фільтра', plural: 'Сторінки фільтрів' },
  admin: { useAsTitle: 'title', group: 'Каталог', defaultColumns: ['title', 'category', 'indexable'] },
  access: { read: anyone, create: canEditContent, update: canEditContent, delete: canEditContent },
  fields: [
    { name: 'category', label: 'Категорія', type: 'relationship', relationTo: 'categories', required: true },
    { name: 'title', label: 'Заголовок (H1)', type: 'text', required: true, localized: true },
    slugField('title'),
    { name: 'intro', label: 'Вступ', type: 'textarea', localized: true },
    {
      name: 'conditions',
      label: 'Умови фільтра',
      type: 'array',
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'key', label: 'Ключ характеристики', type: 'text', required: true },
            { name: 'equals', label: 'Дорівнює', type: 'text' },
            { name: 'min', label: 'Від', type: 'number' },
            { name: 'max', label: 'До', type: 'number' },
          ],
        },
      ],
    },
    { name: 'indexable', label: 'Індексувати', type: 'checkbox', defaultValue: true },
  ],
}
