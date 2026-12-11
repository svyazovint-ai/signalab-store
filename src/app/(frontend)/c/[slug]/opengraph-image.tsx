import type { Category } from '@/payload-types'
import { getPayloadClient } from '@/lib/payload'
import { ogImage, OG_SIZE } from '@/lib/ogImage'

export const runtime = 'nodejs'
export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Розділ каталогу Signalab: кількість моделей і ціни'

const uah = (n: number) => n.toLocaleString('uk-UA').replace(/\s/g, ' ')

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayloadClient()
  const cat = (await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0] as Category | undefined
  if (!cat) return ogImage({ kicker: 'Каталог', title: 'Signalab: вимірювальні прилади' })
  const prods = await payload.find({ collection: 'products', where: { category: { equals: cat.id }, _status: { equals: 'published' } }, limit: 200, depth: 0 })
  const prices = prods.docs.map((x) => x.source?.price).filter((n): n is number => typeof n === 'number' && n > 0)
  const inStock = prods.docs.filter((x) => x.source?.availability === 'in_stock').length
  const n = prods.totalDocs
  return ogImage({
    kicker: 'Розділ каталогу',
    title: cat.title,
    price: prices.length ? (Math.min(...prices) === Math.max(...prices) ? `${uah(prices[0])} грн` : `від ${uah(Math.min(...prices))} грн`) : undefined,
    status: inStock ? `${inStock} на складі` : undefined,
    inStock: inStock > 0,
    specs: [{ label: 'Моделей', value: String(n) }, { label: 'Підбір', value: 'інженер відповість' }, { label: 'Оплата', value: 'після огляду' }],
  })
}
