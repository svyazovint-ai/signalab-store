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
        { name: 'email', label: 'Email', type: 'email', defaultValue: 'signalabua@gmail.com' },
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
    {
      name: 'city',
      label: 'Місто відправки (публічно)',
      type: 'text',
      localized: true,
      defaultValue: 'Харків',
      admin: { description: 'На сайті показуємо лише місто. Точну адресу складу публічно не вказуємо.' },
    },
    { name: 'address', label: 'Адреса складу (лише для менеджерів, на сайті не показується)', type: 'text', localized: true },
    { name: 'workHours', label: 'Графік', type: 'text', localized: true, defaultValue: 'Пн–Пт 9:00–18:00' },
    {
      name: 'legal',
      label: 'Реквізити продавця',
      admin: { description: 'Показуються лише на сторінці «Продавець і реквізити» та в PDF-рахунку. Не в шапці, футері чи розмітці.' },
      type: 'group',
      access: { read: ({ req }) => Boolean(req.user) },
      fields: [
        { name: 'name', label: 'ФОП / назва', type: 'text' },
        { name: 'code', label: 'РНОКПП / ЄДРПОУ', type: 'text' },
        { name: 'registrationPlace', label: 'Місце реєстрації ФОП (ст. 7 Закону «Про електронну комерцію»)', type: 'text' },
        { name: 'iban', label: 'IBAN', type: 'text' },
        { name: 'bank', label: 'Банк', type: 'text' },
        { name: 'vatPayer', label: 'Платник ПДВ', type: 'checkbox', defaultValue: false },
      ],
    },
    { name: 'social', label: 'Соцмережі', type: 'array', fields: [{ name: 'url', type: 'text', required: true }] },
  ],
}
