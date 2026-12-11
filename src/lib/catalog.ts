import { cache } from 'react'
import type { Category } from '@/payload-types'
import { getPayloadClient } from './payload'

export const VERTICALS = [
  { id: 'rf', title: 'ВЧ і радіо', short: 'ВЧ' },
  { id: 'fiber', title: 'Оптичні мережі', short: 'Оптика' },
  { id: 'electrical', title: 'Електрика', short: 'Електрика' },
  { id: 'other', title: 'Лабораторія і електроніка', short: 'Лабораторія' },
] as const

export type CatNode = Category & { count: number; inStock: number }

/** Усі категорії з кількістю опублікованих товарів (разом з підкатегоріями). Один запит на рендер. */
export const getCatalog = cache(async () => {
  const payload = await getPayloadClient()
  const [cats, prods] = await Promise.all([
    payload.find({ collection: 'categories', sort: 'sortOrder', limit: 500, depth: 0 }),
    payload.find({
      collection: 'products',
      where: { _status: { equals: 'published' } },
      limit: 5000,
      depth: 0,
      select: { category: true, source: { availability: true } },
    }),
  ])
  const own = new Map<number, { count: number; inStock: number }>()
  for (const p of prods.docs) {
    const id = typeof p.category === 'object' ? p.category?.id : p.category
    if (!id) continue
    const c = own.get(id) ?? { count: 0, inStock: 0 }
    c.count++
    if (p.source?.availability === 'in_stock') c.inStock++
    own.set(id, c)
  }
  const nodes: CatNode[] = cats.docs.map((c) => {
    const ids = [c.id, ...cats.docs.filter((x) => x.parent === c.id).map((x) => x.id)]
    const sum = ids.reduce((s, id) => ({ count: s.count + (own.get(id)?.count ?? 0), inStock: s.inStock + (own.get(id)?.inStock ?? 0) }), { count: 0, inStock: 0 })
    return { ...c, ...sum }
  })
  const top = nodes.filter((c) => !c.parent)
  const total = prods.docs.length
  const inStock = prods.docs.filter((p) => p.source?.availability === 'in_stock').length
  return { all: nodes, top, total, inStock }
})

export const modelsWord = (n: number) => {
  const m10 = n % 10, m100 = n % 100
  if (m10 === 1 && m100 !== 11) return 'модель'
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'моделі'
  return 'моделей'
}
