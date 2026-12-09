import type { CollectionConfig } from 'payload'
import { anyone, canEditContent } from '../access'
import { slugField } from '../fields/slug'
import { faqField } from '../fields/faq'

/**
 * Категорії з деревом (parent) і схемою характеристик.
 * Схема задає, які характеристики є у товарів категорії і які з них стають фільтрами.
 */
export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Категорія', plural: 'Категорії' },
  admin: { useAsTitle: 'title', group: 'Каталог', defaultColumns: ['title', 'parent', 'vertical', 'sortOrder'] },
  access: { read: anyone, create: canEditContent, update: canEditContent, delete: canEditContent },
  defaultSort: 'sortOrder',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Контент',
          fields: [
            { name: 'title', label: 'Назва (H1)', type: 'text', required: true, localized: true },
            {
              name: 'intro',
              label: 'Вступ: коротка відповідь',
              type: 'textarea',
              localized: true,
              admin: { description: '2–4 речення: що це за прилади і як обрати. Показується над товарами.' },
            },
            { name: 'body', label: 'Текст під товарами', type: 'richText', localized: true },
            faqField,
            { name: 'guides', label: 'Пов’язані гайди', type: 'relationship', relationTo: 'articles', hasMany: true },
          ],
        },
        {
          label: 'Схема характеристик',
          fields: [
            {
              name: 'specFields',
              label: 'Характеристики товарів цієї категорії',
              type: 'array',
              labels: { singular: 'Характеристика', plural: 'Характеристики' },
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'key', label: 'Ключ', type: 'text', required: true, admin: { width: '25%', description: 'латиницею: freq_max' } },
                    { name: 'label', label: 'Назва', type: 'text', required: true, localized: true, admin: { width: '35%' } },
                    { name: 'unit', label: 'Одиниця', type: 'text', admin: { width: '15%' } },
                    {
                      name: 'type',
                      label: 'Тип',
                      type: 'select',
                      defaultValue: 'text',
                      admin: { width: '25%' },
                      options: [
                        { label: 'Число', value: 'number' },
                        { label: 'Текст', value: 'text' },
                        { label: 'Так/ні', value: 'boolean' },
                      ],
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'filterable', label: 'Фільтр у каталозі', type: 'checkbox' },
                    { name: 'showInCard', label: 'Показувати в картці', type: 'checkbox' },
                    { name: 'showInCompare', label: 'У таблиці порівняння', type: 'checkbox', defaultValue: true },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    slugField('title'),
    {
      name: 'parent',
      label: 'Батьківська категорія',
      type: 'relationship',
      relationTo: 'categories',
      admin: { position: 'sidebar' },
    },
    {
      name: 'vertical',
      label: 'Напрям',
      type: 'select',
      admin: { position: 'sidebar' },
      options: [
        { label: 'ВЧ', value: 'rf' },
        { label: 'Оптика', value: 'fiber' },
        { label: 'Електрика', value: 'electrical' },
        { label: 'Лабораторія і електроніка', value: 'other' },
      ],
    },
    { name: 'image', label: 'Зображення', type: 'upload', relationTo: 'media', admin: { position: 'sidebar' } },
    { name: 'sortOrder', label: 'Порядок', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
    {
      name: 'promGroupIds',
      label: 'ID груп Prom',
      type: 'array',
      admin: { position: 'sidebar', description: 'Товари з цих груп AllTest потрапляють у категорію при імпорті.' },
      fields: [{ name: 'groupId', type: 'number', required: true }],
    },
  ],
}
