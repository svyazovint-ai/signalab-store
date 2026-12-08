/** Опис для meta description і сніпетів: цілі речення до ~155 символів, без обрізання посеред слова. */
export const metaDescription = (text?: string | null, max = 155): string | undefined => {
  if (!text) return undefined
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const sentences = clean.match(/[^.!?]+[.!?]+(\s|$)/g) ?? []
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
