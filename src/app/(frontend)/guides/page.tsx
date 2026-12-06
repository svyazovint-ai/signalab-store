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
  const res = await payload.find({ collection: 'articles', where: { _status: { equals: 'published' } }, sort: '-reviewedAt', limit: 100, depth: 0 })
  return (
    <div className="wrap">
      <Breadcrumbs items={[{ name: 'Гайди' }]} />
      <h1 style={{ fontSize: 40, marginBottom: 24 }}>Гайди від інженера</h1>
      <div className="grid" style={{ ['--min' as string]: '340px', gap: 20 }}>
        {res.docs.map((g) => (
          <Link key={g.id} href={`/guides/${g.slug}`} className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>{kinds[g.kind ?? 'guide']}{g.readingMinutes ? ` · ${g.readingMinutes} хв` : ''}</span>
            <b style={{ fontSize: 20, lineHeight: 1.3 }}>{g.title}</b>
            <span style={{ fontSize: 15, color: 'var(--ink-2)' }}>{g.shortAnswer.slice(0, 180)}</span>
          </Link>
        ))}
        {res.docs.length === 0 && <p>Перші гайди скоро зʼявляться.</p>}
      </div>
    </div>
  )
}
