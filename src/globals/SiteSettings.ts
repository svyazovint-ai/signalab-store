import type { GlobalConfig } from 'payload'
import { isAdmin } from '../access'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Налаштування сайту',
  admin: { group: 'Налаштування' },
  access: { read: () => true, update: isAdmin },
  fields: [
    { name: 'siteName', label: 'Назва магазину', type: 'text', required: true, defaultValue: 'Signalab' },
    { name: 'tagline', label: 'Короткий опис', type: 'text', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'phone', label: 'Телефон', type: 'text' },
        { name: 'email', label: 'Email', type: 'email' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'viber', label: 'Viber (посилання viber://chat?number=...)', type: 'text' },
        { name: 'telegram', label: 'Telegram (посилання https://t.me/...)', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'facebook', label: 'Facebook (https://facebook.com/...)', type: 'text' },
        { name: 'instagram', label: 'Instagram (https://instagram.com/...)', type: 'text' },
        { name: 'youtube', label: 'YouTube (https://youtube.com/@...)', type: 'text' },
      ],
    },
    { name: 'orderNotifyEmails', label: 'Куди надсилати заявки', type: 'array', fields: [{ name: 'email', type: 'email', required: true }] },
    { name: 'address', label: 'Адреса складу', type: 'text', localized: true },
    { name: 'workHours', label: 'Графік', type: 'text', localized: true, defaultValue: 'Пн–Пт 9:00–18:00' },
    {
      name: 'legal',
      label: 'Реквізити для рахунку',
      type: 'group',
      access: { read: ({ req }) => Boolean(req.user) },
      fields: [
        { name: 'name', label: 'ФОП / назва', type: 'text' },
        { name: 'code', label: 'ІПН / ЄДРПОУ', type: 'text' },
        { name: 'iban', label: 'IBAN', type: 'text' },
        { name: 'bank', label: 'Банк', type: 'text' },
        { name: 'vatPayer', label: 'Платник ПДВ', type: 'checkbox', defaultValue: false },
      ],
    },
    { name: 'social', label: 'Соцмережі', type: 'array', fields: [{ name: 'url', type: 'text', required: true }] },
  ],
}
