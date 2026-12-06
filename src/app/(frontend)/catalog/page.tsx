import Link from 'next/link'
import type { Metadata } from 'next'
import type { Category } from '@/payload-types'
import { getPayloadClient } from '@/lib/payload'
import { Breadcrumbs } from '@/components/Breadcrumbs'

export const revalidate = 600
export const metadata: Metadata = {
  title: 'Каталог вимірювальних приладів',
  description: 'ВЧ-вимірювання, оптика, електрика: усі категорії магазину.',
  alternates: { canonical: '/catalog' },
}

const groups = [
  { id: 'rf', title: 'ВЧ-вимірювання і радіо' },
  { id: 'fiber', title: 'Оптика' },
  { id: 'electrical', title: 'Електрика' },
  { id: 'other', title: 'Інше' },
]

export default async function CatalogPage() {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'categories', sort: 'sortOrder', limit: 500, depth: 0 })
  const top = res.docs.filter((c) => !c.parent) as Category[]
  const childrenOf = (id: number) => res.docs.filter((c) => c.parent === id)
  return (
    <div className="wrap">
      <Breadcrumbs items={[{ name: 'Каталог' }]} />
      <h1 style={{ fontSize: 40, marginBottom: 24 }}>Каталог</h1>
      {groups.map((g) => {
        const cats = top.filter((c) => (c.vertical ?? 'other') === g.id)
        if (!cats.length) return null
        return (
          <section key={g.id} id={g.id} style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: 26, marginBottom: 16 }}>{g.title}</h2>
            <div className="grid">
              {cats.map((c) => (
                <div key={c.id} className="card tile">
                  <Link href={`/c/${c.slug}`}><b>{c.title}</b></Link>
                  {childrenOf(c.id).map((s) => <Link key={s.id} href={`/c/${s.slug}`} style={{ fontSize: 14, color: 'var(--ink-2)' }}>{s.title}</Link>)}
                </div>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
