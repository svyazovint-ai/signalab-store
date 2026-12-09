import type { Metadata } from 'next'
import Link from 'next/link'
import type { Product } from '@/payload-types'
import { getPayloadClient } from '@/lib/payload'
import { getCatalog, modelsWord } from '@/lib/catalog'
import { ProductCard } from '@/components/ProductCard'

export const metadata: Metadata = { title: 'Пошук', robots: { index: false, follow: true } }

const norm = (s: string) => s.toLowerCase().replace(/[\s\-_.]/g, '')

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q: raw = '' } = await searchParams
  const q = raw.trim().slice(0, 80)
  const payload = await getPayloadClient()
  const catalog = await getCatalog()
  let found: Product[] = []
  if (q) {
    // Невеликий каталог: шукаємо в памʼяті, щоб «nanovna f v3» знаходило «NanoVNA-F V3».
    const all = (await payload.find({ collection: 'products', where: { _status: { equals: 'published' } }, limit: 5000, depth: 1 })).docs as Product[]
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    found = all.filter((p) => {
      const hay = [p.title, p.source?.sku, ...(p.specs ?? []).map((s) => s.valueText)].filter(Boolean).join(' ').toLowerCase()
      return words.every((w) => hay.includes(w) || norm(hay).includes(norm(w)))
    })
  }
  const cats = q ? catalog.top.filter((c) => c.count > 0 && c.title.toLowerCase().includes(q.toLowerCase())) : []
  return (
    <>
      <section className="page-top">
        <div className="wrap page-head">
          <h1>{q ? <>Пошук: «{q}»</> : 'Пошук'}</h1>
          <p className="lead">{q ? `Знайдено ${found.length} ${modelsWord(found.length)}` : 'Шукайте за моделлю, артикулом або параметром: «NanoVNA», «1550», «SMA».'}</p>
        </div>
      </section>
      <div className="wrap section section-tight">
        {cats.length > 0 && <nav className="applied" aria-label="Категорії">{cats.map((c) => <Link key={c.id} href={`/c/${c.slug}`} className="chip-link">{c.title} <span className="n">{c.count}</span></Link>)}</nav>}
        {found.length > 0 ? (
          <>
            <h2 className="sr-only">Результати</h2>
            <div className="pgrid">{found.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          </>
        ) : (
          q && <div className="empty">Нічого не знайшли. Спробуйте коротший запит або <Link href="/kontakty" className="link">напишіть інженеру</Link>: підберемо модель під задачу.</div>
        )}
      </div>
    </>
  )
}
