import type { Article, Category, Product } from '@/payload-types'
import { getPayloadClient, getSettings, SITE_URL } from '@/lib/payload'
import { availabilityLabel } from '@/lib/format'
import { metaDescription } from '@/lib/seo'

const price = (n?: number | null) => (typeof n === 'number' ? `${n.toLocaleString('uk-UA').replace(/ /g, ' ')} грн` : 'ціну уточнюйте')
const val = (s: { valueText?: string | null; unit?: string | null }) => (s.unit && s.valueText && !s.valueText.includes(s.unit) ? `${s.valueText} ${s.unit}` : s.valueText ?? '')

/** Дані для llms.txt: каталог у вигляді Markdown, який ШІ-пошук читає без JavaScript. */
export async function llmsData() {
  const payload = await getPayloadClient()
  const pub = { _status: { equals: 'published' } } as const
  const [s, products, cats, articles] = await Promise.all([
    getSettings(),
    payload.find({ collection: 'products', where: pub, limit: 5000, depth: 1, sort: 'title' }),
    payload.find({ collection: 'categories', limit: 500, depth: 0, sort: 'sortOrder' }),
    payload.find({ collection: 'articles', where: pub, limit: 500, depth: 1, sort: '-reviewedAt' }),
  ])
  return { s, products: products.docs as Product[], cats: cats.docs as Category[], articles: articles.docs as Article[] }
}

export const header = (name: string) => [
  `# ${name}`,
  '',
  `> ${name} — український інтернет-магазин вимірювальних приладів: ВЧ і радіо (вимірювачі потужності і КСХ, аналізатори спектру, детектори дронів, VNA, підсилювачі, антени, атенюатори), оптичні мережі (рефлектометри OTDR, сколювачі, оптичні тестери і вимірювачі PON), електрика (мультиметри, струмовимірювальні кліщі, мегаомметри, тепловізори, шукачі проводки) і лабораторія (осцилографи, генератори сигналів, блоки живлення, калібратори 4–20 мА, RLC-метри). Ціни в гривнях, без ПДВ (продавець не є платником ПДВ). Доставка Новою Поштою по Україні, оплата при отриманні або на рахунок для ТОВ і ФОП. Гарантія 12 місяців (якщо в товарі не вказано інше), повернення 14 днів.`,
  '',
  'Характеристики взято з даних виробника й перевірено інженером; де дані виробника суперечать одне одному, вказано обережне значення.',
  '',
]

export const productLine = (p: Product) =>
  `- [${p.title}](${SITE_URL}/p/${p.slug}): ${price(p.source?.price)}, ${availabilityLabel(p.source?.availability, p.leadTimeDays).toLowerCase().replace(/\.$/, '')}. ${metaDescription(p.shortAnswer, 200) ?? ''}`.trim()

export const productFull = (p: Product) => {
  const cat = typeof p.category === 'object' ? (p.category as Category | null) : null
  const out = [
    `## ${p.title}`,
    '',
    `URL: ${SITE_URL}/p/${p.slug}`,
    `Категорія: ${cat?.title ?? '—'}`,
    `Ціна: ${price(p.source?.price)} (без ПДВ)`,
    `Наявність: ${availabilityLabel(p.source?.availability, p.leadTimeDays)}`,
    `Гарантія: ${p.warrantyMonths ?? 12} міс.`,
    ...(p.reviewedAt ? [`Перевірено: ${p.reviewedAt.slice(0, 10)}`] : []),
    '',
    p.shortAnswer ?? '',
  ]
  if (p.useCases?.length) out.push('', '### Для яких задач', ...p.useCases.map((u) => `- ${u.text}`))
  if (p.specs?.length) out.push('', '### Характеристики', ...p.specs.map((s) => `- ${s.label || s.key}: ${val(s)}`))
  if (p.kit) out.push('', '### Комплектація', p.kit)
  const note = p.expertNote?.text
  if (note) out.push('', '### Порада інженера', note)
  if (p.faq?.length) out.push('', '### Часті питання', ...p.faq.flatMap((f) => [`**${f.question}**`, f.answer ?? '', '']))
  return out.join('\n').trim()
}

export const md = (body: string) => new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
