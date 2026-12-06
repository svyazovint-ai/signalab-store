import { randomBytes } from 'crypto'
import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { canHandleOrders, isAdmin } from '../access'

const assignNumber: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== 'create' || data.number) return data
  const last = await req.payload.find({
    collection: 'order-requests',
    sort: '-seq',
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const seq = ((last.docs[0]?.seq as number | undefined) ?? 1000) + 1
  return { ...data, seq, number: `SL-${seq}`, accessToken: data.accessToken || randomBytes(18).toString('base64url') }
}

const computeTotal: CollectionBeforeChangeHook = ({ data }) => {
  if (Array.isArray(data.items)) {
    data.total = data.items.reduce(
      (sum: number, i: { price?: number; qty?: number }) => sum + (i.price ?? 0) * (i.qty ?? 0),
      0,
    )
  }
  return data
}

/** Заявки з сайту. Онлайн-оплати немає: менеджер підтверджує наявність, потім рахунок або накладений платіж. */
export const OrderRequests: CollectionConfig = {
  slug: 'order-requests',
  labels: { singular: 'Заявка', plural: 'Заявки' },
  admin: {
    useAsTitle: 'number',
    group: 'Продажі',
    defaultColumns: ['number', 'createdAt', 'buyerType', 'contactName', 'total', 'status'],
  },
  access: { read: canHandleOrders, create: canHandleOrders, update: canHandleOrders, delete: isAdmin },
  hooks: { beforeChange: [assignNumber, computeTotal] },
  defaultSort: '-createdAt',
  fields: [
    { name: 'number', label: 'Номер', type: 'text', unique: true, admin: { readOnly: true, position: 'sidebar' } },
    { name: 'seq', type: 'number', index: true, admin: { hidden: true } },
    // Секрет для посилання на PDF-рахунок у листі покупцю.
    { name: 'accessToken', type: 'text', index: true, admin: { hidden: true }, access: { read: () => false } },
    {
      name: 'status',
      label: 'Статус',
      type: 'select',
      defaultValue: 'new',
      index: true,
      admin: { position: 'sidebar' },
      options: [
        { label: 'Нова', value: 'new' },
        { label: 'Підтверджена', value: 'confirmed' },
        { label: 'Очікує оплату', value: 'awaiting_payment' },
        { label: 'Відправлена', value: 'shipped' },
        { label: 'Виконана', value: 'completed' },
        { label: 'Скасована', value: 'cancelled' },
      ],
    },
    {
      name: 'buyerType',
      label: 'Покупець',
      type: 'radio',
      required: true,
      defaultValue: 'person',
      options: [
        { label: 'Фізична особа', value: 'person' },
        { label: 'Організація або ФОП', value: 'organization' },
      ],
    },
    {
      type: 'row',
      admin: { condition: (d) => d?.buyerType === 'organization' },
      fields: [
        { name: 'edrpou', label: 'ЄДРПОУ / ІПН', type: 'text' },
        { name: 'organizationName', label: 'Назва організації', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'contactName', label: 'Імʼя', type: 'text', required: true },
        { name: 'phone', label: 'Телефон', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'email' },
      ],
    },
    {
      name: 'delivery',
      label: 'Доставка Новою Поштою',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'city', label: 'Місто', type: 'text' },
            { name: 'cityRef', type: 'text', admin: { hidden: true } },
            { name: 'warehouse', label: 'Відділення / поштомат', type: 'text' },
            { name: 'warehouseRef', type: 'text', admin: { hidden: true } },
          ],
        },
        { name: 'ttn', label: 'ТТН', type: 'text' },
      ],
    },
    {
      name: 'payment',
      label: 'Оплата',
      type: 'select',
      required: true,
      defaultValue: 'cod',
      options: [
        { label: 'Накладений платіж', value: 'cod' },
        { label: 'Безготівковий рахунок', value: 'invoice' },
      ],
    },
    {
      name: 'items',
      label: 'Товари',
      type: 'array',
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'product', label: 'Товар', type: 'relationship', relationTo: 'products', admin: { width: '40%' } },
            { name: 'sku', label: 'Артикул', type: 'text', admin: { width: '15%' } },
            { name: 'title', label: 'Назва на момент заявки', type: 'text', admin: { width: '25%' } },
            { name: 'qty', label: 'К-сть', type: 'number', required: true, min: 1, defaultValue: 1, admin: { width: '10%' } },
            { name: 'price', label: 'Ціна', type: 'number', required: true, admin: { width: '10%' } },
          ],
        },
      ],
    },
    { name: 'total', label: 'Сума, ₴', type: 'number', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'comment', label: 'Коментар покупця', type: 'textarea' },
    { name: 'managerNotes', label: 'Нотатки менеджера', type: 'textarea' },
    { name: 'invoicePdf', label: 'Рахунок PDF', type: 'upload', relationTo: 'media', admin: { position: 'sidebar' } },
    {
      name: 'attribution',
      label: 'Звідки прийшов',
      type: 'group',
      admin: { position: 'sidebar', readOnly: true },
      fields: [
        { name: 'landingPage', label: 'Сторінка входу', type: 'text' },
        { name: 'referrer', label: 'Реферер', type: 'text' },
        { name: 'utm', label: 'UTM', type: 'text' },
      ],
    },
  ],
}
