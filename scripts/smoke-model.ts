import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
const cat = await payload.create({
  collection: 'categories',
  data: {
    title: 'Вимірювачі потужності ВЧ',
    vertical: 'rf',
    specFields: [
      { key: 'freq_max', label: 'Верхня частота', unit: 'МГц', type: 'number', filterable: true, showInCard: true },
      { key: 'connector', label: 'Роз’єм', type: 'text' },
    ],
  },
})
const prod = await payload.create({
  collection: 'products',
  draft: true,
  data: {
    title: 'Вимірювач потужності ВЧ ALT RF Power Meter V7',
    category: cat.id,
    specs: [{ key: 'freq_max', valueText: '6000 МГц' }, { key: 'connector', valueText: 'SMA' }],
    source: { promId: 123456, sku: 'TEST-V7', price: 1000, availability: 'in_stock' },
  },
})
console.log('slug:', cat.slug, '|', prod.slug)
console.log('specs:', JSON.stringify(prod.specs?.map((s) => [s.key, s.label, s.valueNumber, s.unit])))
console.log('status:', prod._status, prod.contentStatus)
const order = await payload.create({
  collection: 'order-requests',
  data: {
    buyerType: 'person',
    contactName: 'Тест',
    phone: '+380000000000',
    payment: 'cod',
    items: [{ product: prod.id, title: prod.title, qty: 2, price: 1000 }],
  },
})
console.log('order:', order.number, order.total)
const anon = await payload.find({ collection: 'products', overrideAccess: false })
console.log('public sees drafts:', anon.totalDocs)
await payload.delete({ collection: 'order-requests', id: order.id })
await payload.delete({ collection: 'products', id: prod.id })
await payload.delete({ collection: 'categories', id: cat.id })
process.exit(0)
