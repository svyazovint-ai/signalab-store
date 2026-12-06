import Link from 'next/link'
import { getPayloadClient, getSettings } from '@/lib/payload'

export async function Footer() {
  const s = await getSettings()
  const payload = await getPayloadClient()
  const cats = await payload.find({ collection: 'categories', where: { parent: { exists: false } }, limit: 6, depth: 0, sort: 'sortOrder' })
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="col">
          <b style={{ fontSize: 18 }}>{s.siteName || 'Signalab'}</b>
          <span>{s.tagline || 'Вимірювальні прилади для ВЧ, оптики та електрики. Україна.'}</span>
        </div>
        <div className="col">
          <b>Каталог</b>
          {cats.docs.map((c) => (
            <Link key={c.id} href={`/c/${c.slug}`}>{c.title}</Link>
          ))}
        </div>
        <div className="col">
          <b>Покупцям</b>
          <Link href="/dostavka-i-oplata">Доставка і оплата</Link>
          <Link href="/harantiia">Гарантія і повернення</Link>
          <Link href="/guides">Гайди</Link>
        </div>
        <div className="col">
          <b>Контакти</b>
          {s.phone && <span>{s.phone}</span>}
          {s.email && <span>{s.email}</span>}
          {s.address && <span>{s.address}</span>}
        </div>
      </div>
    </footer>
  )
}
