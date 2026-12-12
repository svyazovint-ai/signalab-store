/** Демо-дані лише для локальної розробки. Реальні товари прийдуть з Prom. */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
const exists = await payload.find({ collection: 'categories', limit: 1 })
if (exists.totalDocs) {
  console.log('already seeded')
  process.exit(0)
}
await payload.updateGlobal({ slug: 'site-settings', data: { siteName: 'Signalab', phone: '+380 00 000 00 00', email: 'signalabua@gmail.com', workHours: 'Пн–Пт 9:00–18:00' } })
const expert = await payload.create({ collection: 'authors', data: { name: 'Демо Експерт', jobTitle: 'Інженер' } })
const rf = await payload.create({
  collection: 'categories',
  data: {
    title: 'Вимірювачі потужності ВЧ', vertical: 'rf', sortOrder: 10,
    intro: 'Вимірювач потужності показує, скільки енергії реально видає передавач або підсилювач на заданій частоті. Для потужних підсилювачів потрібен зовнішній атенюатор.',
    specFields: [
      { key: 'freq_max', label: 'Верхня частота', unit: 'ГГц', type: 'number', filterable: true, showInCard: true, showInCompare: true },
      { key: 'power_max', label: 'Макс. вхід', unit: 'dBm', type: 'number', filterable: true, showInCard: true, showInCompare: true },
      { key: 'connector', label: 'Роз’єм', type: 'text', filterable: true, showInCompare: true },
    ],
    faq: [{ question: 'Чи можна міряти потужний підсилювач напряму?', answer: 'Ні, для цього ставлять атенюатор і додають його загасання до показу.' }],
  },
})
await payload.create({ collection: 'categories', data: { title: 'Рефлектометри OTDR', vertical: 'fiber', sortOrder: 20, intro: 'Прилади для пошуку пошкоджень і вимірювання загасання в оптичних лініях.' } })
const mk = (title: string, sku: string, price: number, availability: 'in_stock' | 'on_order', f: string, pw: string, featured = false) =>
  payload.create({
    collection: 'products', draft: false,
    data: {
      title, category: rf.id, featured, _status: 'published', contentStatus: 'approved',
      shortAnswer: 'Демо-опис: портативний вимірювач для контролю вихідної потужності передавачів.',
      useCases: [{ text: 'Перевірка відеопередавача' }, { text: 'Контроль підсилювача після ремонту' }],
      specs: [{ key: 'freq_max', valueText: f }, { key: 'power_max', valueText: pw }, { key: 'connector', valueText: 'SMA' }],
      expertNote: { author: expert.id, text: 'Демо-порада експерта.' },
      source: { sku, price, availability, promId: Math.floor(Math.random() * 1e9) },
    },
  })
await mk('Вимірювач потужності ВЧ ALT RF Power Meter V7 (демо)', 'DEMO-1', 1000, 'in_stock', '6', '20', true)
await mk('Вимірювач потужності ВЧ, демо 2', 'DEMO-2', 2000, 'in_stock', '10', '30', true)
await mk('Вимірювач потужності ВЧ, демо 3', 'DEMO-3', 3000, 'on_order', '6', '30')
await payload.create({
  collection: 'articles', draft: false,
  data: {
    _status: 'published', title: 'Як обрати рефлектометр OTDR', author: expert.id, reviewedAt: new Date().toISOString(), readingMinutes: 8, kind: 'guide',
    shortAnswer: 'Для більшості задач з одномодовим волокном потрібен OTDR з довжинами хвиль 1310 і 1550 нм. Далі дивіться на динамічний діапазон і мертві зони.',
    comparison: { caption: 'Що обрати під задачу', columns: [{ label: 'Задача' }, { label: 'Довжини хвиль' }], rows: [{ cells: [{ value: 'FTTx' }, { value: '1310 / 1550' }] }] },
  },
})
console.log('seeded')
process.exit(0)
