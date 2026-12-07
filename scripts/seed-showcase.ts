/**
 * Вітрина з 10 реальних товарів AllTest (alltestua.com.ua), ціни й наявність станом на 07.12.2026.
 * Характеристики взято зі сторінок AllTest; де дані суперечать одне одному, взято консервативне значення.
 * Контакти, реквізити й експерт поки демо. Лише для розробки: скрипт видаляє всі товари, категорії й статті.
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
for (const c of ['order-requests', 'products', 'articles', 'filter-landings', 'categories', 'brands', 'authors'] as const) {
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

type Def = { key: string; label: string; unit?: string; type?: 'text' | 'number'; filterable?: boolean; showInCard?: boolean; showInCompare?: boolean }
const f = (key: string, label: string, o: Partial<Def> = {}): Def => ({ key, label, type: 'text', showInCompare: false, ...o })
const C = { showInCompare: true }
const CC = { showInCompare: true, showInCard: true }
const CCF = { showInCompare: true, showInCard: true, filterable: true }

const cat = async (title: string, vertical: 'rf' | 'fiber' | 'electrical', sortOrder: number, intro: string, specFields: Def[], faq: { question: string; answer: string }[] = []) =>
  payload.create({ collection: 'categories', data: { title, vertical, sortOrder, intro, specFields: specFields as never, faq: faq as never } })

const invoiceFaq = { question: 'Чи дасте рахунок для ТОВ або ФОП?', answer: 'Так. Оберіть «ТОВ або ФОП» при оформленні заявки, і PDF-рахунок прийде на email одразу. Ціни без ПДВ.' }

const pmCat = await cat('Вимірювачі потужності ВЧ', 'rf', 10,
  'Вимірювач потужності ВЧ показує, скільки енергії реально видає передавач або підсилювач на заданій частоті. Головне при виборі: діапазон частот, межа вхідної потужності і розʼєм. Усе, що потужніше за межу входу, міряють через атенюатор.',
  [f('freq', 'Діапазон частот', CCF), f('prange', 'Діапазон вимірювання', { unit: 'dBm', ...CC }), f('connector', 'Розʼєм', { ...C, filterable: true }), f('supply', 'Живлення', C), f('resolution', 'Роздільна здатність', { unit: 'dB' }), f('display', 'Екран'), f('weight', 'Вага')],
  [
    { question: 'Чи можна міряти потужний підсилювач напряму?', answer: 'Ні. Вимірювач витримує обмежену потужність: наприклад, ALT V7 до +30 dBm (1 Вт). Для потужніших сигналів ставлять атенюатор і додають його загасання до показу.' },
    { question: 'Чим вимірювач потужності відрізняється від аналізатора спектру?', answer: 'Вимірювач показує загальну потужність сигналу одним числом. Аналізатор спектру показує, на яких частотах ця потужність: основний канал, гармоніки, завади.' },
    invoiceFaq,
  ])
const attCat = await cat('Атенюатори', 'rf', 15,
  'Атенюатор зменшує рівень сигналу на відому кількість децибел, щоб безпечно подати потужний сигнал на вимірювач або аналізатор. Обирають за трьома параметрами: загасання в dB, допустима потужність у ватах і верхня частота.',
  [f('att', 'Загасання', { unit: 'dB', type: 'number', ...CCF }), f('pmax', 'Потужність', { unit: 'Вт', type: 'number', ...CCF }), f('freq', 'Діапазон частот', C), f('connector', 'Розʼєми', { ...C, filterable: true }), f('size', 'Розміри')],
  [
    { question: 'Як порахувати, скільки dBm прийде на прилад?', answer: 'Від вихідної потужності в dBm відніміть загасання атенюатора. Наприклад, 8 Вт це 39 dBm; після атенюатора 30 dB на вимірювач прийде 9 dBm.' },
    { question: 'Що важливіше: dB чи вати?', answer: 'Обидва. Ватність каже, скільки атенюатор витримає без перегріву. Децибели кажуть, наскільки він зменшить сигнал для вашого приладу.' },
  ])
const saCat = await cat('Аналізатори спектру', 'rf', 18,
  'Аналізатор спектру показує, на яких частотах є сигнал і якої він сили. Ним шукають завади, перевіряють чистоту передавача і зайнятість каналів. Перед підключенням передавача перевірте максимальний вхідний рівень приладу.',
  [f('freq', 'Діапазон частот', CCF), f('maxin', 'Макс. вхідний рівень', { unit: 'dBm', ...CC }), f('display', 'Екран', C), f('gen', 'Генератор сигналу', C), f('rbw', 'Смуга RBW'), f('battery', 'Акумулятор')])
const vnaCat = await cat('Векторні аналізатори (VNA)', 'rf', 20,
  'Векторний аналізатор (VNA) вимірює, як антена, кабель чи фільтр пропускає і відбиває сигнал: КСХ, S11, S21, імпеданс. Для антен до 6 ГГц вистачає портативного двопортового VNA з калібрувальним набором SMA.',
  [f('freq', 'Діапазон частот', CCF), f('dr', 'Динамічний діапазон', CC), f('display', 'Екран', C), f('battery', 'Живлення', C), f('points', 'Точок сканування'), f('ports', 'Порти')],
  [
    { question: 'Навіщо калібрувати VNA?', answer: 'Калібрування OPEN, SHORT, LOAD прибирає з вимірювання вплив кабелів і перехідників. Без нього КСХ антени буде неточним.' },
    { question: 'Чим VNA відрізняється від вимірювача потужності?', answer: 'Вимірювач показує потужність сигналу. VNA сам генерує тестовий сигнал і вимірює, як його пропускає і відбиває антена чи фільтр.' },
    invoiceFaq,
  ])
const ampCat = await cat('Підсилювачі потужності', 'rf', 30,
  'Двонаправлені підсилювачі для Wi-Fi, відеолінків і каналів керування на 2,4 і 5,8 ГГц. Порівнюйте вихідну потужність за P1dB, підсилення на передачу й прийом, мінімальний вхідний сигнал і живлення.',
  [f('freq', 'Діапазон частот', CCF), f('pout', 'Вихід P1dB', { unit: 'dBm', ...CC }), f('gain', 'Підсилення', C), f('supply', 'Живлення', C), f('input', 'Вхідний сигнал', { unit: 'dBm' }), f('nf', 'Коефіцієнт шуму'), f('channels', 'Канали')],
  [{ question: 'Чи можна вмикати підсилювач без антени?', answer: 'Ні. Без антени або навантаження на виході потужність відбивається назад і може пошкодити вихідний каскад.' }])
const antCat = await cat('Антени', 'rf', 40,
  'Направлені широкосмугові антени для пошуку сигналу, прийому і тестових вимірювань. Дивіться на діапазон частот, підсилення, допустиму потужність і поляризацію.',
  [f('freq', 'Діапазон частот', CCF), f('gain', 'Підсилення', CC), f('pmax', 'Макс. потужність', { unit: 'Вт', ...C }), f('pol', 'Поляризація', C), f('rl', 'Зворотні втрати', { unit: 'dB' }), f('size', 'Розміри')])
const otdrCat = await cat('Рефлектометри OTDR', 'fiber', 50,
  'Оптичний рефлектометр (OTDR) показує, де саме в лінії обрив, зварка, конектор чи вигин і яке там загасання. Для FTTx і міських мереж головне: динамічний діапазон, мертві зони і вбудовані функції (VFL, вимірювач потужності, джерело).',
  [f('dr', 'Динамічний діапазон', { unit: 'dB', ...CC }), f('edz', 'Мертва зона подій', { unit: 'м', ...CC }), f('adz', 'Мертва зона загасання', { unit: 'м', ...C }), f('range', 'Дальність', C), f('funcs', 'Функції'), f('display', 'Екран'), f('battery', 'Акумулятор')],
  [
    { question: 'Чи потрібен OTDR, якщо є оптичний тестер?', answer: 'Тестер показує загальне загасання лінії. OTDR показує, де саме проблема і на якій відстані.' },
    invoiceFaq,
  ])

const brand = async (name: string, country?: string) => payload.create({ collection: 'brands', data: { name, country } as never })
const alt = await brand('ALT')
const edup = await brand('EDUP', 'Китай')
const tinysa = await brand('tinySA')

type Spec = { key: string; valueText: string; label?: string; unit?: string }
const s = (key: string, valueText: string, label?: string): Spec => ({ key, valueText, ...(label ? { label } : {}) })
type Avail = 'in_stock' | 'on_order' | 'out_of_stock'
const reviewedAt = new Date().toISOString()
const prod = (o: { title: string; category: number; brand?: number; promId: number; price: number; availability: Avail; leadTimeDays?: number; image: string; specs: Spec[]; extra?: Record<string, unknown> }) =>
  payload.create({
    collection: 'products',
    draft: false,
    data: {
      _status: 'published', contentStatus: 'approved', reviewedAt, warrantyMonths: 12,
      title: o.title, category: o.category, brand: o.brand, specs: o.specs, leadTimeDays: o.leadTimeDays,
      source: { promId: o.promId, price: o.price, availability: o.availability, currency: 'UAH', images: [{ url: o.image }], syncedAt: reviewedAt },
      ...o.extra,
    } as never,
  })
const note = (text: string) => ({ author: expert.id, text })
const uses = (...t: string[]) => t.map((text) => ({ text }))

// 1. Атенюатор 30 dB / 50 Вт
const att50 = await prod({
  title: 'Атенюатор ALT 30 dB, 50 Вт, до 4 ГГц, N-type', category: attCat.id, brand: alt.id, promId: 2123602230, price: 1600, availability: 'in_stock',
  image: 'https://images.prom.ua/5250519440_attenyuator-alt-50w-30db-4ghz-n.jpg',
  specs: [s('att', '30'), s('pmax', '50'), s('freq', 'до 4 ГГц'), s('connector', 'N-тато / N-мама'), s('size', '103 × Ø50 мм'), s('imp', '50 Ом', 'Імпеданс')],
  extra: {
    shortAnswer: 'Фіксований атенюатор на 30 dB для вимірювання потужних передавачів і підсилювачів: розсіює до 50 Вт і працює до 4 ГГц. Розʼєми N-тато / N-мама, 50 Ом, тому стає прямо на вхід вимірювача потужності з N-розʼємом.',
    useCases: uses('Вимірювання підсилювачів 2,4 ГГц на 4–8 Вт вимірювачем з межею входу 1 Вт', 'Захист входу вимірювача або аналізатора від перевантаження', 'Зниження рівня сигналу в тестовому стенді на відомі 30 dB'),
    kit: 'Атенюатор ALT 50W-30dB-4GHz-N — 1 шт.',
    expertNote: note('Цей атенюатор працює лише до 4 ГГц. Для 433 МГц, 900 МГц, 1,2 і 2,4 ГГц він підходить, для 5,8 ГГц ні: там потрібен атенюатор з робочим діапазоном до 6 ГГц.'),
    faq: [
      { question: 'Скільки dBm прийде на вимірювач після атенюатора?', answer: 'Вихідна потужність мінус 30 dB. Підсилювач на 8 Вт (39 dBm) дасть на вимірювачі 9 dBm, передавач на 50 Вт (47 dBm) дасть 17 dBm.' },
      { question: 'Чи підходить для 5,8 ГГц?', answer: 'Ні. Робочий діапазон до 4 ГГц. Для 5,8 ГГц потрібен атенюатор з діапазоном до 6 ГГц і запасом за потужністю.' },
    ],
  },
})
// 2. Атенюатор 15 dB / 2 Вт SMA
const att2 = await prod({
  title: 'Атенюатор ALT 15 dB, 2 Вт, SMA', category: attCat.id, brand: alt.id, promId: 2101408397, price: 400, availability: 'in_stock',
  image: 'https://images.prom.ua/7737924009_attenyuator-alt-2w-15db-8ghz-sma.jpg',
  specs: [s('att', '15'), s('pmax', '2'), s('freq', 'до 6 ГГц'), s('connector', 'SMA-тато / SMA-мама'), s('size', '28 × Ø8 мм')],
  extra: {
    shortAnswer: 'Мініатюрний SMA-атенюатор на 15 dB для слабких сигналів: витримує до 2 Вт (33 dBm) і працює до 6 ГГц. Накручується прямо на SMA-вихід відеопередавача чи модуля, щоб безпечно подати сигнал на аналізатор спектру або VNA.',
    useCases: uses('Захист входу tinySA або NanoVNA при перевірці передавача', 'Перевірка відеопередавачів малої потужності аналізатором спектру', 'Узгодження рівнів у тестовому тракті з SMA-розʼємами'),
    kit: 'Атенюатор ALT 2W-15dB-SMA — 1 шт.',
    expertNote: note('Максимальний вхід tinySA Ultra +10 dBm. З цим атенюатором на нього можна подавати сигнал до +25 dBm, тобто приблизно до 300 мВт. Потужніший передавач гасіть сильніше.'),
    faq: [{ question: 'Який передавач можна підключити до tinySA через цей атенюатор?', answer: 'До +25 dBm (близько 300 мВт): після 15 dB на вході аналізатора буде не більше +10 dBm, його максимуму.' }],
  },
})
// 3. ALT RF Power Meter V7
const v7 = await prod({
  title: 'Вимірювач потужності ВЧ ALT RF Power Meter V7, до 10 ГГц', category: pmCat.id, brand: alt.id, promId: 2612445718, price: 5350, availability: 'in_stock',
  image: 'https://images.prom.ua/7762839004_vimiryuvach-potuzhnosti-alt.jpg',
  specs: [s('freq', 'до 10 ГГц'), s('prange', '−60…+30'), s('connector', 'N (штекер), 50 Ом'), s('supply', 'акумулятор, USB Type-C 5 В'), s('resolution', '0,1'), s('display', '1,3″ TFT'), s('weight', 'менше 100 г')],
  extra: {
    featured: true,
    shortAnswer: 'ALT RF Power Meter V7 — портативний вимірювач ВЧ-потужності до 10 ГГц з діапазоном від −60 до +30 dBm (до 1 Вт) без зовнішнього атенюатора. Має вхід N-type 50 Ом, екран 1,3″ і вбудований акумулятор із зарядкою від USB Type-C. Для передавачів потужніших за 1 Вт потрібен атенюатор.',
    useCases: uses('Перевірка вихідної потужності відеопередавача перед вильотом', 'Контроль підсилювача після ремонту або заміни (через атенюатор)', 'Порівняння втрат у кабелях, перехідниках і фільтрах', 'Налаштування рівнів у тракті радіозвʼязку'),
    kit: 'Вимірювач ALT RF Power Meter V7, 1 шт.; кабель USB Type-C, 1 шт.',
    expertNote: note('Межа входу +30 dBm — це 1 Вт. Підсилювач на 4 Вт видає 36 dBm, тому між ним і вимірювачем ставте атенюатор 30 dB: на вхід прийде близько 6 dBm. До показу додайте 30 dB, і отримаєте реальну потужність.'),
    faq: [
      { question: 'Чи можна виміряти підсилювач на 4–8 Вт?', answer: 'Так, але тільки через атенюатор. Напряму вимірювач приймає до +30 dBm (1 Вт). З атенюатором 30 dB / 50 Вт до показу додають 30 dB.' },
      { question: 'Який розʼєм на вході?', answer: 'N-type (штекер), 50 Ом. Для кабелів з SMA потрібен перехідник N–SMA.' },
      { question: 'Як заряджати?', answer: 'Від USB Type-C 5 В. Кабель є в комплекті.' },
    ],
  },
})
// 4. tinySA Ultra
const tiny = await prod({
  title: 'Аналізатор спектру tinySA Ultra 4″, до 6 ГГц', category: saCat.id, brand: tinysa.id, promId: 1804979472, price: 6100, availability: 'in_stock',
  image: 'https://images.prom.ua/7763869449_analizator-spektru-tinysa.jpg',
  specs: [s('freq', '100 кГц–6 ГГц (Ultra)'), s('maxin', '+10'), s('display', '4″, кольоровий'), s('gen', 'до 800 МГц; меандр до 4,4 ГГц'), s('rbw', '200 Гц–850 кГц'), s('battery', 'від 2 год роботи')],
  extra: {
    featured: true,
    shortAnswer: 'tinySA Ultra — кишеньковий аналізатор спектру з екраном 4″: до 800 МГц у базовому режимі і до 6 ГГц у режимі Ultra. Має вбудований генератор сигналу до 800 МГц і акумулятор щонайменше на 2 години. Максимальний вхідний рівень +10 dBm, тому сильні сигнали подають через атенюатор.',
    useCases: uses('Пошук завад і вільних каналів на 433, 868, 915 МГц, 1,2, 2,4 і 5,8 ГГц', 'Перевірка, чи немає в передавача гармонік і побічних сигналів', 'Генерація тестового сигналу для перевірки приймача', 'Пошук джерела сигналу разом з направленою антеною'),
    kit: 'Аналізатор спектру tinySA Ultra.',
    expertNote: note('Діапазон вище 800 МГц вмикається режимом Ultra: у меню вводиться код 4321. Перед підключенням передавача порахуйте рівень: на вході не більше +10 dBm, решту гасіть атенюатором.'),
    accessories: [att2.id],
    faq: [
      { question: 'Чим аналізатор спектру відрізняється від вимірювача потужності?', answer: 'Вимірювач показує загальну потужність одним числом. Аналізатор показує спектр: на яких частотах сигнал, завади і гармоніки.' },
      { question: 'Чи можна підключити відеопередавач напряму?', answer: 'Лише якщо його рівень не більший за +10 dBm (10 мВт). Інакше ставте атенюатор: з 15 dB можна подавати до +25 dBm.' },
    ],
  },
})
// 5. EDUP EP-AB025
const ab025 = await prod({
  title: 'Підсилювач EDUP EP-AB025, 5,8 ГГц, 4 Вт, 2 канали', category: ampCat.id, brand: edup.id, promId: 2298203569, price: 3500, availability: 'on_order', leadTimeDays: 30,
  image: 'https://images.prom.ua/7727668682_pidsilyuvach-edup-ep-ab025.jpg',
  specs: [s('freq', '5,725–5,85 ГГц'), s('pout', '36'), s('gain', 'TX 18 dB, RX 16 dB'), s('supply', '5–16 В'), s('input', '3…20'), s('nf', 'менше 3 dB'), s('channels', '2')],
  extra: {
    shortAnswer: 'EDUP EP-AB025 — двоканальний двонаправлений підсилювач для 5,8 ГГц (5725–5850 МГц) з вихідною потужністю до 36 dBm (4 Вт) і підсиленням 18 dB на передачу та 16 dB на прийом. Живиться від 5–16 В: адаптера 12 В, павербанка 5 В або акумулятора. Для запуску потрібен вхідний сигнал від 3 dBm.',
    useCases: uses('Збільшення дальності Wi-Fi-мосту або відеолінку 5,8 ГГц', 'Системи з двома антенами: два незалежні канали', 'Живлення в полі від павербанка 5 В або акумулятора'),
    kit: 'Підсилювач, 1 шт.; блок живлення 12 В, 1 шт.; антена, 2 шт.; дроти і пігтейли, 1 комплект.',
    expertNote: note('Не вмикайте підсилювач без антени на виході. Щоб перевірити 4 Вт на 5,8 ГГц, потрібен атенюатор до 6 ГГц потужністю від 5 Вт: атенюатор 30 dB / 50 Вт з нашого каталогу працює лише до 4 ГГц.'),
    faq: [
      { question: 'Який вхідний сигнал потрібен?', answer: 'Від 3 dBm (2 мВт) до 20 dBm (100 мВт). Слабший сигнал підсилювач не «побачить», сильніший його перевантажить.' },
      { question: 'Від чого живити в полі?', answer: 'Від 5 до 16 В: адаптер 12 В з комплекту, павербанк 5 В або акумулятор.' },
    ],
  },
})
// 6. EDUP EP-AB003
const ab003 = await prod({
  title: 'Підсилювач EDUP EP-AB003, 2,4 ГГц', category: ampCat.id, brand: edup.id, promId: 3026645197, price: 2450, availability: 'in_stock',
  image: 'https://images.prom.ua/7724677347_pidsilyuvach-edup-ep-ab003.jpg',
  specs: [s('freq', '2,4–2,5 ГГц'), s('pout', '37'), s('gain', 'TX 15 dB, RX 25 dB'), s('supply', '12 В'), s('input', '3…20'), s('temp', '−40…+70 °C', 'Робоча температура')],
  extra: {
    featured: true,
    shortAnswer: 'EDUP EP-AB003 — двонаправлений підсилювач для 2,4–2,5 ГГц з вихідною потужністю 37 dBm за P1dB (близько 5 Вт), підсиленням 15 dB на передачу і 25 dB на прийом. Працює від 12 В, блок живлення є в комплекті, запускається від вхідного сигналу 3–20 dBm. Робоча температура від −40 до +70 °C.',
    useCases: uses('Підсилення Wi-Fi 2,4 ГГц на дальніх лінках', 'Канали керування і телеметрії 2,4 ГГц', 'Робота взимку: від −40 °C'),
    kit: 'Підсилювач, 1 шт.; блок живлення 12 В 1,5 А, 1 шт.; антена, 1 шт.; дроти і пігтейли, 1 комплект.',
    expertNote: note('37 dBm на виході — більше, ніж приймає портативний вимірювач V7 (+30 dBm). Для перевірки ставте атенюатор 30 dB / 50 Вт: на вимірювач прийде близько 7 dBm.'),
    accessories: [att50.id, v7.id],
    faq: [
      { question: 'Скільки це у ватах?', answer: 'За паспортом P1dB 37 dBm, це близько 5 Вт. Саме цю цифру беріть для розрахунку атенюатора і тепла.' },
      { question: 'Чи працює на морозі?', answer: 'Так, робоча температура від −40 до +70 °C.' },
    ],
  },
})
// 7. Vivaldi R101C
const r101 = await prod({
  title: 'Направлена антена Vivaldi R101C, 730 МГц–6,5 ГГц', category: antCat.id, promId: 1910196112, price: 1100, availability: 'out_of_stock',
  image: 'https://images.prom.ua/4744527541_napravlena-ntenna-r101c.jpg',
  specs: [s('freq', '730 МГц–6,5 ГГц'), s('gain', '7 dB'), s('pmax', '5'), s('pol', 'лінійна'), s('rl', '10'), s('size', '≈ 230 × 225 мм')],
  extra: {
    shortAnswer: 'R101C — широкосмугова направлена антена Vivaldi на 730 МГц–6,5 ГГц з підсиленням близько 7 dB і лінійною поляризацією. Розмір приблизно 23 × 22,5 см, допустима потужність до 5 Вт. Одна антена перекриває 900 МГц, 1,2, 2,4 і 5,8 ГГц, тому її беруть для пошуку сигналу і тестових вимірювань.',
    useCases: uses('Пошук і пеленгація джерела сигналу разом з аналізатором спектру', 'Прийомна антена для сканерів і детекторів', 'Тестова антена для вимірювань на кількох діапазонах'),
    kit: 'Антена R101C — 1 шт.',
    expertNote: note('Vivaldi має лінійну поляризацію. Шукаючи джерело, повертайте антену не лише вліво-вправо, а й на 90° навколо осі: максимум сигналу буде при збігу поляризацій.'),
    faq: [{ question: 'Коли буде в наявності?', answer: 'Зараз немає на складі. Напишіть або зателефонуйте, і менеджер скаже термін надходження.' }],
  },
})
// 8. NanoVNA-F V3
const nano = await prod({
  title: 'Векторний аналізатор NanoVNA-F V3, до 6 ГГц', category: vnaCat.id, promId: 2452651781, price: 12750, availability: 'in_stock',
  image: 'https://images.prom.ua/7763058021_analizator-antenn-nanovna-f.jpg',
  specs: [s('freq', '1 МГц–6 ГГц'), s('dr', 'S21 65 dB, S11 50 dB'), s('display', '4,3″ IPS, сенсорний'), s('battery', 'акумулятор 4500 мА·год, до 5 год'), s('points', 'до 801'), s('ports', '2 × SMA'), s('size', '125 × 75 × 20 мм', 'Розміри'), s('extra', 'TDR (довжина кабелю), 4 маркери, 12 комірок памʼяті', 'Додатково')],
  extra: {
    featured: true,
    shortAnswer: 'NanoVNA-F V3 — портативний двопортовий векторний аналізатор від 1 МГц до 6 ГГц з динамічним діапазоном 65 dB (S21) і сенсорним екраном 4,3″. Вимірює КСХ, S11, S21, імпеданс і довжину кабелю (TDR). Металевий корпус, акумулятор 4500 мА·год до 5 годин роботи, калібрувальний набір SMA у комплекті.',
    useCases: uses('Налаштування антен 433 МГц–5,8 ГГц за КСХ', 'Перевірка смуги пропускання фільтрів (S21)', 'Пошук пошкодження і довжини кабелю функцією TDR', 'Перевірка фідерів і перехідників'),
    kit: 'NanoVNA-F V3, 1 шт.; калібрувальний набір SMA (LOAD, OPEN, SHORT); перехідники SMA мама–мама і мама–тато; SMA JKW, 1 шт.; кабелі RG405 20 см, 2 шт.; кабель USB Type-C, 1 шт.',
    expertNote: note('Калібруйте прилад у тому ж діапазоні частот і на кінці того ж кабелю, яким підключаєте антену. Інакше кабель потрапить у вимірювання, і КСХ буде кращим, ніж насправді.'),
    faq: [
      { question: 'Чим NanoVNA-F V3 відрізняється від LiteVNA 64?', answer: 'NanoVNA-F V3 має металевий корпус, сенсорний екран 4,3″ і акумулятор 4500 мА·год, і він є на складі. LiteVNA 64 дешевша і починається з 50 кГц, але зараз під замовлення.' },
      { question: 'Чи є калібрувальний набір?', answer: 'Так, OPEN, SHORT і LOAD з розʼємами SMA, а також два кабелі RG405 по 20 см.' },
    ],
  },
})
// 9. LiteVNA 64
const lite = await prod({
  title: 'Векторний аналізатор LiteVNA 64, до 6,3 ГГц', category: vnaCat.id, promId: 1848020326, price: 8100, availability: 'on_order', leadTimeDays: 21,
  image: 'https://images.prom.ua/7727673629_analizator-antenn-litevna.jpg',
  specs: [s('freq', '50 кГц–6,3 ГГц'), s('battery', 'акумулятор'), s('ports', '2 × SMA'), s('temp', '−10…+50 °C', 'Робоча температура')],
  extra: {
    shortAnswer: 'LiteVNA 64 — компактний двопортовий векторний аналізатор від 50 кГц до 6,3 ГГц з живленням від акумулятора. Вимірює КСХ і S-параметри антен, кабелів і фільтрів. У комплекті два кабелі SMA по 30 см і калібрувальний набір OPEN, SHORT, LOAD.',
    useCases: uses('Налаштування антен і фідерів до 6,3 ГГц', 'Перевірка фільтрів і кабельних збірок', 'Вимірювання нижче 1 МГц, де NanoVNA-F V3 не працює'),
    kit: 'LiteVNA 64, 1 шт.; кабель USB Type-C, 1 шт.; кабелі SMA тато–тато 30 см, 2 шт.; калібрувальні навантаження SMA OPEN, SHORT, LOAD; перехідник SMA мама–мама, 1 шт.',
    expertNote: note('Якщо прилад потрібен сьогодні, дивіться NanoVNA-F V3: він є на складі і має більший екран. LiteVNA 64 вигідніша за ціною, якщо можете почекати.'),
    faq: [{ question: 'Коли відправка?', answer: 'Під замовлення, орієнтовно 3 тижні. Точний термін менеджер підтвердить до оплати.' }],
  },
})
await payload.update({ collection: 'products', id: nano.id, data: { related: [lite.id, tiny.id] } as never })
await payload.update({ collection: 'products', id: lite.id, data: { related: [nano.id] } as never })
// 10. OTDR 980 Pro
const otdrP = await prod({
  title: 'Оптичний рефлектометр OTDR 980 Pro', category: otdrCat.id, promId: 1721480509, price: 11750, availability: 'on_order', leadTimeDays: 12,
  image: 'https://images.prom.ua/7725470462_optichnij-reflektometr-otdr.jpg',
  specs: [s('dr', '24/22'), s('edz', '3'), s('adz', '8'), s('range', 'до 60 км'), s('funcs', 'OTDR, карта подій, OPM, джерело 1310/1550 нм, VFL 650 нм, тестер RJ45'), s('display', '3,5″, сенсорний'), s('battery', '4000 мА·год, ≈12 год'),
    s('opm', '−70…+10 dBm, 850–1625 нм', 'Вимірювач потужності'), s('pulse', '3 нс–10 мкс', 'Ширина імпульсу'), s('mem', '500 рефлектограм + microSD', 'Памʼять'), s('size', '220 × 125 × 100 мм', 'Розміри')],
  extra: {
    featured: true,
    shortAnswer: 'OTDR 980 Pro — портативний оптичний рефлектометр «все в одному» для FTTx і міських ліній: динамічний діапазон 24/22 dB, мертва зона подій 3 м, дальність до 60 км. Крім рефлектометра має вимірювач оптичної потужності, джерело 1310/1550 нм, візуальний локатор VFL 650 нм і тестер кабелю RJ45. Сенсорний екран 3,5″, акумулятор 4000 мА·год приблизно на 12 годин.',
    useCases: uses('Пошук обриву, зварки з великими втратами або вигину в лінії FTTx', 'Вимірювання загасання лінії джерелом і вимірювачем потужності', 'Пошук пошкоджень у патч-кордах і кросі червоним лазером VFL', 'Перевірка мідних кабелів RJ45 тим самим приладом'),
    kit: 'Рефлектометр; кейс; інструкція; кабель USB; диск з ПЗ; зарядний пристрій; адаптери FC/UPC, SC/UPC і RJ45.',
    expertNote: note('Мертва зона подій 3 м означає: два конектори ближче ніж 3 м один від одного прилад покаже як одну подію. Щоб побачити перші метри лінії, підключайтеся через котушку нормалізації (launch fiber).'),
    faq: [
      { question: 'Яка реальна дальність?', answer: 'До 60 км за паспортом. Реальна дальність залежить від загасання лінії і кількості сплітерів: прилад «пробиває» до 24 dB.' },
      { question: 'Які розʼєми підтримує?', answer: 'У комплекті адаптери FC/UPC і SC/UPC. Для ліній з APC-конекторами потрібен відповідний патч-корд.' },
    ],
  },
})
await payload.update({ collection: 'products', id: v7.id, data: { accessories: [att50.id, att2.id], related: [tiny.id] } as never })
await payload.update({ collection: 'products', id: ab025.id, data: { related: [ab003.id] } as never })
await payload.update({ collection: 'products', id: r101.id, data: { related: [tiny.id] } as never })

const now = new Date().toISOString()
await payload.create({
  collection: 'articles', draft: false,
  data: {
    _status: 'published', title: 'Як обрати рефлектометр OTDR для вашої мережі', author: expert.id, reviewedAt: now, readingMinutes: 8, kind: 'guide',
    shortAnswer: 'Для більшості задач з одномодовим волокном потрібен OTDR з довжинами хвиль 1310 і 1550 нм. Далі дивіться на динамічний діапазон (від нього залежить, яку довжину лінії видно) і мертві зони (від них залежить, чи побачите близькі події, наприклад конектори в кросі).',
    body: doc(
      h2('Довжини хвиль'), para('1310 і 1550 нм покривають більшість робіт з одномодовим волокном: 1550 нм краще показує вигини кабелю, 1310 нм точніше на коротких ділянках. 1625 нм потрібна, коли треба тестувати лінію під трафіком.'),
      h2('Динамічний діапазон'), para('Показує, яке загасання прилад може «пробити». Чим він більший, тим довшу лінію або більше сплітерів видно на рефлектограмі. Наприклад, у OTDR 980 Pro це 24/22 dB.'),
      h2('Мертві зони'), para('Відстань після події, на якій прилад «сліпне». Якщо у вас багато коротких патч-кордів і конекторів поруч, обирайте прилад з меншою мертвою зоною або підключайтеся через котушку нормалізації.'),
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
await payload.create({
  collection: 'articles', draft: false,
  data: {
    _status: 'published', title: 'Вимірювач потужності ВЧ: як не спалити вхід', author: expert.id, reviewedAt: now, readingMinutes: 6, kind: 'guide',
    shortAnswer: 'Перед вимірюванням переведіть потужність передавача в dBm і порівняйте з межею входу вимірювача. Якщо сигнал сильніший, поставте атенюатор: його загасання віднімається від сигналу на вході і додається до показу. Атенюатор має витримувати потужність передавача і працювати на його частоті.',
    body: doc(
      h2('Вати і dBm'), para('0 dBm це 1 мВт. Кожні +10 dB це у 10 разів більше: 20 dBm = 100 мВт, 30 dBm = 1 Вт, 40 dBm = 10 Вт. Підсилювач на 4 Вт видає 36 dBm, на 5 Вт 37 dBm, на 8 Вт 39 dBm.'),
      h2('Межа входу'), para('Портативний вимірювач ALT V7 приймає до +30 dBm (1 Вт), аналізатор спектру tinySA Ultra до +10 dBm. Усе, що вище, подається тільки через атенюатор.'),
      h2('Частота атенюатора'), para('Атенюатор, розрахований до 4 ГГц, не підходить для 5,8 ГГц, навіть якщо витримує потрібні вати. Перевіряйте обидва параметри.'),
    ),
    comparison: {
      caption: 'Який атенюатор поставити перед вимірювачем з межею +30 dBm',
      columns: [{ label: 'Передавач' }, { label: 'Потужність, dBm' }, { label: 'Атенюатор' }, { label: 'На вході, dBm' }],
      rows: [
        { cells: [{ value: '1 Вт' }, { value: '30' }, { value: '15 dB для запасу' }, { value: '15' }] },
        { cells: [{ value: '4 Вт' }, { value: '36' }, { value: '30 dB' }, { value: '6' }] },
        { cells: [{ value: '8 Вт' }, { value: '39' }, { value: '30 dB' }, { value: '9' }] },
        { cells: [{ value: '50 Вт' }, { value: '47' }, { value: '30 dB / 50 Вт' }, { value: '17' }] },
      ],
    },
    recommended: [v7.id, att50.id, att2.id],
    faq: [{ question: 'Чому показ треба збільшити?', answer: 'Вимірювач бачить сигнал уже після атенюатора. Щоб отримати потужність передавача, додайте загасання атенюатора до показу.' }],
  } as never,
})
await payload.create({
  collection: 'articles', draft: false,
  data: {
    _status: 'published', title: 'NanoVNA-F V3 чи LiteVNA 64: що взяти', author: expert.id, reviewedAt: now, readingMinutes: 5, kind: 'comparison',
    shortAnswer: 'NanoVNA-F V3 краще для щоденної роботи в полі: металевий корпус, сенсорний екран 4,3″, акумулятор до 5 годин, і він є на складі. LiteVNA 64 дешевша на 4 650 грн і працює від 50 кГц до 6,3 ГГц, але зараз під замовлення.',
    body: doc(
      h2('Коли брати NanoVNA-F V3'), para('Якщо прилад потрібен зараз, працюєте в полі й цінуєте великий екран та автономність. Динамічний діапазон 65 dB (S21) вистачає для перевірки фільтрів.'),
      h2('Коли брати LiteVNA 64'), para('Якщо бюджет важливіший за строки, а також коли потрібні вимірювання нижче 1 МГц: LiteVNA починає з 50 кГц.'),
    ),
    comparison: {
      caption: 'NanoVNA-F V3 і LiteVNA 64',
      columns: [{ label: 'Параметр' }, { label: 'NanoVNA-F V3' }, { label: 'LiteVNA 64' }],
      rows: [
        { cells: [{ value: 'Діапазон частот' }, { value: '1 МГц–6 ГГц' }, { value: '50 кГц–6,3 ГГц' }] },
        { cells: [{ value: 'Динамічний діапазон' }, { value: 'S21 65 dB, S11 50 dB' }, { value: 'не вказано виробником' }] },
        { cells: [{ value: 'Екран' }, { value: '4,3″ IPS, сенсорний' }, { value: 'не вказано виробником' }] },
        { cells: [{ value: 'Акумулятор' }, { value: '4500 мА·год, до 5 год' }, { value: 'є' }] },
        { cells: [{ value: 'Калібрувальний набір' }, { value: 'є' }, { value: 'є' }] },
        { cells: [{ value: 'Ціна' }, { value: '12 750 грн' }, { value: '8 100 грн' }] },
        { cells: [{ value: 'Наявність' }, { value: 'на складі' }, { value: 'під замовлення' }] },
      ],
    },
    recommended: [nano.id, lite.id],
  } as never,
})
console.log('showcase seeded: 10 real AllTest products')
process.exit(0)
