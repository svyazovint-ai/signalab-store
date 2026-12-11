import type { MetadataRoute } from 'next'
import { getPayloadClient, SITE_URL } from '@/lib/payload'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadClient()
  const pub = { _status: { equals: 'published' } } as const
  const [products, cats, articles] = await Promise.all([
    payload.find({ collection: 'products', where: pub, limit: 5000, depth: 0, select: { slug: true, updatedAt: true } }),
    payload.find({ collection: 'categories', limit: 500, depth: 0, select: { slug: true, updatedAt: true } }),
    payload.find({ collection: 'articles', where: pub, limit: 2000, depth: 0, select: { slug: true, updatedAt: true } }),
  ])
  const u = (path: string, lastModified?: string | null, priority = 0.5): MetadataRoute.Sitemap[number] => ({ url: `${SITE_URL}${path}`, lastModified: lastModified ? new Date(lastModified) : undefined, priority })
  return [
    u('/', null, 1),
    u('/catalog', null, 0.8),
    u('/guides', null, 0.6),
    ...['/dostavka-i-oplata', '/harantiia', '/kontakty'].map((p) => u(p, null, 0.3)),
    ...cats.docs.map((c) => u(`/c/${c.slug}`, c.updatedAt, 0.8)),
    ...products.docs.map((p) => u(`/p/${p.slug}`, p.updatedAt, 0.9)),
    ...articles.docs.map((a) => u(`/guides/${a.slug}`, a.updatedAt, 0.7)),
  ]
}
