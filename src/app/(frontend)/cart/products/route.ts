import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

/** Актуальні назви, ціни й наявність для товарів у кошику (кошик зберігається в браузері). */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get('ids') ?? '')
    .split(',')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 50)
  if (!ids.length) return NextResponse.json({ products: [] })
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { id: { in: ids }, _status: { equals: 'published' } },
    limit: 50,
    depth: 0,
    overrideAccess: false,
  })
  return NextResponse.json({
    products: res.docs.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      price: p.source?.price ?? null,
      availability: p.source?.availability ?? 'out_of_stock',
    })),
  })
}
