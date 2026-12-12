/** Речення з пробілом у кінці; не губить текст, коли після скорочення йде дужка («1 од.).»). */
const splitSentences = (t: string) => t.split(/(?<=[.!?])\s+/).filter(Boolean).map((x) => x + ' ')

/** Опис для meta description і сніпетів: цілі речення до ~155 символів, без обрізання посеред слова. */
export const metaDescription = (text?: string | null, max = 155): string | undefined => {
  if (!text) return undefined
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const sentences = splitSentences(clean)
  let out = ''
  for (const s of sentences) {
    if ((out + s).trim().length > max) break
    out += s
  }
  if (out.trim()) return out.trim()
  return clean.slice(0, max - 1).replace(/\s\S*$/, '') + '…'
}

/** FAQPage для ШІ-пошуку і Google: питання й відповіді, які вже видно на сторінці. */
export const faqJsonLd = (faq?: { question?: string | null; answer?: string | null }[] | null) => {
  const items = (faq ?? []).filter((f) => f.question && f.answer)
  if (!items.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  }
}

export const RETURN_POLICY = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'UA',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 14,
  returnMethod: 'https://schema.org/ReturnByMail',
}

export const shippingDetails = (handlingMaxDays: number) => ({
  '@type': 'OfferShippingDetails',
  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'UA' },
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: handlingMaxDays, unitCode: 'DAY' },
    transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
  },
})

const uah = (n: number) => n.toLocaleString('uk-UA').replace(/ | /g, ' ')
const AVAIL: Record<string, string> = { in_stock: 'є на складі, відправка сьогодні', on_order: 'під замовлення', out_of_stock: 'немає в наявності' }

/** Title товару для пошуку, до 65 символів без назви магазину: назва + «ціна, купити», «ціна» або лише назва. Задовга назва скорочується по комі. */
export const productTitle = (title: string) => {
  if (title.length <= 40) return `${title}: ціна, купити в Україні`
  let t = title
  // ріжемо лише по «, » (кома з пробілом), не по десятковій комі в «2,5»
  while (t.length > 59 && t.includes(', ')) t = t.slice(0, t.lastIndexOf(', '))
  return t.length <= 59 ? `${t}, ціна` : t
}

/** Description товару до 160 символів: ціна і наявність спершу (це шукають), далі суть з короткої відповіді. Назва вже є в title, тут не повторюється. */
export const productDescription = (o: { title: string; price?: number | null; availability?: string | null; shortAnswer?: string | null }) => {
  const head = [o.price ? `Ціна ${uah(o.price)} грн без ПДВ` : null, o.availability ? AVAIL[o.availability] : null].filter(Boolean).join(', ')
  const lead = head ? `${head}.` : `${o.title}.`
  const rest = (o.shortAnswer ?? '').replace(/\s+/g, ' ').trim()
  const max = 160
  let body = ''
  for (const s of splitSentences(rest)) {
    if ((lead + ' ' + body + s).trim().length > max) break
    body += s
  }
  // Перше речення задовге: беремо його початок до межі слова.
  if (!body && rest) body = rest.slice(0, max - lead.length - 2).replace(/[\s,;:—–-]+\S*$/, '') + '…'
  return `${lead} ${body.trim()}`.replace(/\s+/g, ' ').trim()
}

/** Title і description категорії з цифрами: кількість моделей, ціни від–до, бренди. */
export const categoryTitle = (title: string) => `${title}: ціни, купити в Україні`
export const categoryDescription = (o: { title: string; count: number; inStock: number; min?: number; max?: number; brands: string[] }) => {
  const parts = [`${o.title} у Signalab: ${o.count} ${o.count === 1 ? 'модель' : o.count < 5 ? 'моделі' : 'моделей'}`]
  if (o.min && o.max) parts.push(o.min === o.max ? `ціна ${uah(o.min)} грн` : `від ${uah(o.min)} до ${uah(o.max)} грн`)
  if (o.inStock) parts.push(`${o.inStock} на складі`)
  const max = 160
  let out = `${parts.join(', ')}.`
  const brands = o.brands.slice()
  while (brands.length && `${out} ${brands.join(', ')}.`.length > max - 30) brands.pop()
  if (brands.length) out += ` ${brands.join(', ')}.`
  for (const extra of [' Підбір інженером, рахунок для ТОВ і ФОП.', ' Рахунок для ТОВ і ФОП.']) {
    if ((out + extra).length <= max) return out + extra
  }
  return out
}
