/** Демо-вітрина для оцінки дизайну. Ціни й характеристики умовні. Лише для розробки. */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
for (const c of ['order-requests', 'products', 'articles', 'filter-landings', 'categories', 'authors'] as const) {
  await payload.delete({ collection: c, where: { id: { exists: true } } })
}
await payload.updateGlobal({
  slug: 'site-settings',
  data: { siteName: 'Signalab', phone: '+380 67 000 00 00', email: 'hello@signalab.example', workHours: 'Пн–Пт 9:00–18:00', address: 'м. Харків (демо-адреса)', viber: 'viber://chat?number=%2B380670000000', telegram: 'https://t.me/signalab_demo', legal: { name: 'ФОП Прізвище Імʼя По батькові (демо)', code: '0000000000', vatPayer: false } } as never,
})
const expert = await payload.create({ collection: 'authors', data: { name: 'Олександр Коваленко', jobTitle: 'Інженер з ВЧ-вимірювань', bio: 'Демо-профіль експерта.' } })

const txt = (text: string, bold = false) => ({ type: 'text', text, format: bold ? 1 : 0, detail: 0, mode: 'normal', style: '', version: 1 })
const para = (text: string) => ({ type: 'paragraph', format: '', indent: 0, direction: 'ltr', textFormat: 0, version: 1, children: [txt(text)] })
const h2 = (text: string) => ({ type: 'heading', tag: 'h2', format: '', indent: 0, direction: 'ltr', version: 1, children: [txt(text)] })
const doc = (...children: unknown[]) => ({ root: { type: 'root', format: '', indent: 0, direction: 'ltr', version: 1, children } }) as never

const cat = async (title: string, vertical: 'rf' | 'fiber' | 'electrical', sortOrder: number, intro: string, specFields: unknown[] = [], faq: unknown[] = []) =>
  payload.create({ collection: 'categories', data: { title, vertical, sortOrder, intro, specFields: specFields as never, faq: faq as never } })

const rfSpecs = [
  { key: 'freq', label: 'Діапазон частот', type: 'text', filterable: true, showInCard: true, showInCompare: true },
  { key: 'power', label: 'Макс. вхід', unit: 'dBm', type: 'number', filterable: true, showInCard: true, showInCompare: true },
  { key: 'connector', label: 'Розʼєм', type: 'text', filterable: true, showInCompare: true },
  { key: 'supply', label: 'Живлення', type: 'text', showInCompare: true },
]
const pm = await cat('Вимірювачі потужності ВЧ', 'rf', 10,
  'Вимірювач потужності показує, скільки енергії реально видає передавач або підсилювач на заданій частоті. Для відеолінків і систем керування зазвичай вистачає діапазону до 6 ГГц; для потужних підсилювачів потрібен зовнішній атенюатор.',
  rfSpecs,
  [
    { question: 'Чи можна міряти потужний підсилювач напряму?', answer: 'Ні. На вхід вимірювача подається обмежена потужність, тому ставлять атенюатор і додають його загасання до показу.' },
    { question: 'Чим вимірювач потужності відрізняється від VNA?', answer: 'Вимірювач показує потужність сигналу. VNA вимірює, як антена чи фільтр пропускає і відбиває сигнал: КСХ, S11, S21.' },
    { question: 'Чи дасте рахунок для ТОВ?', answer: 'Так. Оберіть «ТОВ або ФОП» при оформленні заявки, і PDF-рахунок прийде на email одразу. Ціни без ПДВ.' },
  ])
const vna = await cat('Векторні аналізатори (VNA)', 'rf', 20, 'VNA вимірює КСХ, імпеданс і втрати. Потрібен для налаштування антен, фідерів і фільтрів.', rfSpecs)
const amp = await cat('Підсилювачі потужності', 'rf', 30, 'Підсилювачі для відеолінків, систем керування і звʼязку на 2.4 і 5.8 ГГц та інших діапазонах.', rfSpecs)
const ant = await cat('Антени і фільтри', 'rf', 40, 'Направлені антени Vivaldi, панельні антени і смугові фільтри для чистого сигналу.', rfSpecs)
const otdr = await cat('Рефлектометри OTDR', 'fiber', 50, 'Пошук пошкоджень і вимір загасання в оптичних лініях. Для FTTx і міських мереж зазвичай достатньо 1310/1550 нм.', [
  { key: 'wl', label: 'Довжини хвиль', unit: 'нм', type: 'text', filterable: true, showInCard: true, showInCompare: true },
  { key: 'dr', label: 'Динамічний діапазон', unit: 'dB', type: 'number', filterable: true, showInCard: true, showInCompare: true },
])
const opt = await cat('Оптичні тестери і VFL', 'fiber', 60, 'Джерела, вимірювачі оптичної потужності, візуальні локатори пошкоджень.')
const mm = await cat('Мультиметри і кліщі', 'electrical', 70, 'Цифрові мультиметри і струмові кліщі для електриків і сервісу.')
await cat('Тестери ізоляції', 'electrical', 80, 'Мегаомметри і тестери заземлення.')

type Spec = { key: string; valueText: string }
const prod = (title: string, category: number, price: number, availability: 'in_stock' | 'on_order', specs: Spec[], extra: Record<string, unknown> = {}) =>
  payload.create({
    collection: 'products',
    draft: false,
    data: {
      _status: 'published', contentStatus: 'approved', title, category, specs, warrantyMonths: 12,
      leadTimeDays: availability === 'on_order' ? 10 : undefined,
      source: { sku: `DEMO-${Math.floor(Math.random() * 9000 + 1000)}`, price, availability, promId: Math.floor(Math.random() * 1e9) },
      ...extra,
    } as never,
  })

const att = await prod('Атенюатор 30 dB, 50 Вт, N-type', pm.id, 2400, 'in_stock', [{ key: 'freq', valueText: 'DC–6 ГГц' }, { key: 'power', valueText: '47' }, { key: 'connector', valueText: 'N' }])
const cable = await prod('Кабель SMA–SMA, 50 см', pm.id, 350, 'in_stock', [{ key: 'freq', valueText: 'DC–6 ГГц' }, { key: 'connector', valueText: 'SMA' }])
const v7 = await prod('Вимірювач потужності ВЧ ALT RF Power Meter V7', pm.id, 3900, 'in_stock',
  [{ key: 'freq', valueText: '1 МГц–8 ГГц' }, { key: 'power', valueText: '20' }, { key: 'connector', valueText: 'SMA' }, { key: 'supply', valueText: 'акумулятор, USB-C' }],
  {
    featured: true,
    shortAnswer: 'Портативний вимірювач для контролю вихідної потужності передавачів і підсилювачів. Підходить для перевірки відеолінків і систем керування в полі. Для сигналів понад 20 dBm потрібен атенюатор.',
    useCases: [{ text: 'Перевірка вихідної потужності відеопередавача перед вильотом' }, { text: 'Контроль підсилювача після ремонту або заміни' }, { text: 'Порівняння антен і кабелів за втратами' }],
    kit: 'Вимірювач, кабель USB-C, перехідник SMA, інструкція українською.',
    expertNote: { author: expert.id, text: 'Для підсилювачів на 2–5 Вт беріть разом атенюатор 30 dB: так прилад працюватиме в безпечному діапазоні.' },
    accessories: [att.id, cable.id],
    faq: [{ question: 'Чи працює без компʼютера?', answer: 'Так, показ на власному екрані, живлення від вбудованого акумулятора.' }],
  })
const v5 = await prod('Вимірювач потужності ВЧ ALT RF Power Meter V5', pm.id, 2900, 'in_stock', [{ key: 'freq', valueText: '1 МГц–6 ГГц' }, { key: 'power', valueText: '15' }, { key: 'connector', valueText: 'SMA' }, { key: 'supply', valueText: 'USB' }])
const pm10 = await prod('Вимірювач потужності ВЧ 10 ГГц з дисплеєм', pm.id, 5600, 'on_order', [{ key: 'freq', valueText: '10 МГц–10 ГГц' }, { key: 'power', valueText: '20' }, { key: 'connector', valueText: 'N' }, { key: 'supply', valueText: 'акумулятор' }])
await payload.update({ collection: 'products', id: v7.id, data: { related: [v5.id, pm10.id] } as never })
const nano = await prod('Векторний аналізатор NanoVNA-F V3', vna.id, 7800, 'in_stock', [{ key: 'freq', valueText: '1 МГц–6 ГГц' }, { key: 'connector', valueText: 'SMA' }, { key: 'supply', valueText: 'акумулятор' }], { featured: true, shortAnswer: 'Компактний двопортовий VNA для налаштування антен, фідерів і фільтрів.' })
await prod('Підсилювач EDUP 5.8 ГГц, 4 Вт', amp.id, 3200, 'in_stock', [{ key: 'freq', valueText: '5.725–5.850 ГГц' }, { key: 'connector', valueText: 'SMA' }])
await prod('Антена Vivaldi R101C', ant.id, 2700, 'on_order', [{ key: 'freq', valueText: '0.8–6 ГГц' }, { key: 'connector', valueText: 'SMA' }], { featured: true })
await prod('Фільтр смуговий 5.8 ГГц', ant.id, 1500, 'in_stock', [{ key: 'freq', valueText: '5.7–5.9 ГГц' }, { key: 'connector', valueText: 'SMA' }])
const otdrP = await prod('Рефлектометр OTDR 980 Pro', otdr.id, 14500, 'in_stock', [{ key: 'wl', valueText: '1310/1550' }, { key: 'dr', valueText: '26' }], { featured: true, shortAnswer: 'Рефлектометр для обслуговування FTTx і невеликих міських ліній.' })
await prod('Візуальний локатор пошкоджень VFL 30 мВт', opt.id, 650, 'in_stock', [])
await prod('Мультиметр UNI-T UT61E+', mm.id, 2600, 'in_stock', [])

const now = new Date().toISOString()
await payload.create({
  collection: 'articles', draft: false,
  data: {
    _status: 'published', title: 'Як обрати рефлектометр OTDR для вашої мережі', author: expert.id, reviewedAt: now, readingMinutes: 8, kind: 'guide',
    shortAnswer: 'Для більшості задач з одномодовим волокном потрібен OTDR з довжинами хвиль 1310 і 1550 нм. Далі дивіться на динамічний діапазон (від нього залежить, яку довжину лінії видно) і мертві зони (від них залежить, чи побачите близькі події, наприклад конектори в кросі).',
    body: doc(
      h2('Довжини хвиль'), para('1310 і 1550 нм покривають більшість робіт з одномодовим волокном: 1550 нм краще показує вигини кабелю, 1310 нм точніше на коротких ділянках. 1625 нм потрібна, коли треба тестувати лінію під трафіком.'),
      h2('Динамічний діапазон'), para('Показує, яке загасання прилад може «пробити». Чим він більший, тим довшу лінію або більше сплітерів видно на рефлектограмі.'),
      h2('Мертві зони'), para('Відстань після події, на якій прилад «сліпне». Якщо у вас багато коротких патч-кордів і конекторів поруч, обирайте прилад з меншою мертвою зоною.'),
    ),
    comparison: {
      caption: 'Що обрати під задачу',
      columns: [{ label: 'Задача' }, { label: 'Довжини хвиль' }, { label: 'На що дивитися' }],
      rows: [
        { cells: [{ value: 'FTTx, підключення абонентів' }, { value: '1310 / 1550' }, { value: 'Робота через сплітери' }] },
        { cells: [{ value: 'Міські лінії, кроси' }, { value: '1310 / 1550' }, { value: 'Малі мертві зони' }] },
        { cells: [{ value: 'Магістралі' }, { value: '1310 / 1550' }, { value: 'Великий динамічний діапазон' }] },
        { cells: [{ value: 'Тест під трафіком' }, { value: '1625' }, { value: 'Фільтрований порт' }] },
      ],
    },
    recommended: [otdrP.id],
    faq: [{ question: 'Чи потрібен OTDR, якщо є оптичний тестер?', answer: 'Тестер показує загальне загасання. OTDR показує, де саме проблема і на якій відстані.' }],
  } as never,
})
await payload.create({ collection: 'articles', draft: false, data: { _status: 'published', title: 'Вимірювач потужності ВЧ: на що дивитися', author: expert.id, reviewedAt: now, readingMinutes: 6, kind: 'guide', shortAnswer: 'Частотний діапазон, межа вхідної потужності, атенюатор і точність: чотири речі, які визначають, чи підійде прилад під ваш передавач.', recommended: [v7.id] } as never })
await payload.create({ collection: 'articles', draft: false, data: { _status: 'published', title: 'NanoVNA-F V3 чи LiteVNA: що взяти', author: expert.id, reviewedAt: now, readingMinutes: 5, kind: 'comparison', shortAnswer: 'Таблиця характеристик і для яких задач підходить кожен з двох популярних компактних VNA.', recommended: [nano.id] } as never })
console.log('showcase seeded')
process.exit(0)
