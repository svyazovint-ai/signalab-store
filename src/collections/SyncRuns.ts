import type { CollectionConfig } from 'payload'
import { isAdmin, isStaff } from '../access'

/** Журнал запусків синхронізації (Prom і «Таблиця товарів»). */
export const SyncRuns: CollectionConfig = {
  slug: 'sync-runs',
  labels: { singular: 'Синхронізація', plural: 'Журнал синхронізації' },
  admin: { useAsTitle: 'kind', group: 'Налаштування', defaultColumns: ['createdAt', 'kind', 'status', 'created', 'updated', 'errors'] },
  access: { read: isStaff, create: isAdmin, update: isAdmin, delete: isAdmin },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'kind',
      label: 'Тип',
      type: 'select',
      required: true,
      options: [
        { label: 'Ціни і наявність', value: 'prices' },
        { label: 'Імпорт нових товарів', value: 'import' },
        { label: 'Таблиця товарів (ціни, вкл/викл)', value: 'sheet' },
      ],
    },
    {
      name: 'status',
      label: 'Результат',
      type: 'select',
      options: [
        { label: 'Успішно', value: 'ok' },
        { label: 'З помилками', value: 'partial' },
        { label: 'Помилка', value: 'failed' },
      ],
    },
    { name: 'created', label: 'Створено', type: 'number' },
    { name: 'updated', label: 'Оновлено', type: 'number' },
    { name: 'unchanged', label: 'Без змін', type: 'number' },
    { name: 'errors', label: 'Помилок', type: 'number' },
    { name: 'log', label: 'Деталі', type: 'textarea' },
  ],
}
