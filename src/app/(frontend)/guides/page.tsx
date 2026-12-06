import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient } from '@/lib/payload'
import { Breadcrumbs } from '@/components/Breadcrumbs'

export const revalidate = 600
export const metadata: Metadata = {
  title: 'Гайди з вибору вимірювальних приладів',
  description: 'Як обрати вимірювач потужності ВЧ, VNA, рефлектометр OTDR та інші прилади. Короткі відповіді від інженера.',
  alternates: { canonical: '/guides' },
}

const kinds: Record<string, string> = { guide: 'Гайд', comparison: 'Порівняння', howto: 'Інструкція', review: 'Огляд' }

export default async function GuidesPage() {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'articles', where: { _status: { equals: 'published' } }, sort: '-reviewedAt', limit: 100, depth: 1 })
  return (
    <>
      <section className="page-top">
        <div className="wrap page-head">
          <Breadcrumbs items={[{ name: 'Гайди' }]} />
          <h1>Гайди від інженера</h1>
          <p className="lead">Коротка відповідь на початку кожного гайду, далі деталі, таблиці порівняння і прилади, які ми радимо під задачу.</p>
        </div>
      </section>
      <div className="wrap section section-tight">
        <div className="guide-grid">
          {res.docs.map((g) => (
            <Link key={g.id} href={`/guides/${g.slug}`} className="guide-card">
              <span className="eyebrow">{kinds[g.kind ?? 'guide']}{g.readingMinutes ? ` · ${g.readingMinutes} хв` : ''}</span>
              <b>{g.title}</b>
              <p>{g.shortAnswer.length > 180 ? `${g.shortAnswer.slice(0, 180).replace(/\s+\S*$/, '')}…` : g.shortAnswer}</p>
              {typeof g.author === 'object' && g.author && <span className="by">{g.author.name}</span>}
            </Link>
          ))}
          {res.docs.length === 0 && <p>Перші гайди скоро зʼявляться.</p>}
        </div>
      </div>
    </>
  )
}
