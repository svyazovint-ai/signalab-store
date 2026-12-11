import type { Category, Product } from '@/payload-types'
import { getPayloadClient } from '@/lib/payload'
import { availabilityLabel, formatPrice } from '@/lib/format'
import { ogImage, OG_SIZE } from '@/lib/ogImage'

export const runtime = 'nodejs'
export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Картка товару Signalab: назва, ціна, наявність і ключові характеристики'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayloadClient()
  const p = (await payload.find({ collection: 'products', where: { slug: { equals: slug } }, limit: 1, depth: 1 })).docs[0] as Product | undefined
  if (!p) return ogImage({ kicker: 'Каталог', title: 'Signalab: вимірювальні прилади' })
  const cat = typeof p.category === 'object' ? (p.category as Category | null) : null
  const defs = (cat?.specFields ?? []).filter((d) => d.showInCard || d.showInCompare)
  const specs = defs
    .map((d) => {
      const s = (p.specs ?? []).find((x) => x.key === d.key)
      return s?.valueText ? { label: d.label ?? d.key, value: d.unit && !s.valueText.includes(d.unit) ? `${s.valueText} ${d.unit}` : s.valueText } : null
    })
    .filter((x): x is { label: string; value: string } => !!x)
  return ogImage({
    kicker: cat?.title ?? 'Каталог',
    title: p.title,
    price: p.source?.price ? formatPrice(p.source.price).replace('₴', 'грн') : undefined,
    status: availabilityLabel(p.source?.availability, p.leadTimeDays),
    inStock: p.source?.availability === 'in_stock',
    specs,
  })
}
