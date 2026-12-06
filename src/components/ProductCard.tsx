import Link from 'next/link'
import type { Product } from '@/payload-types'
import { availabilityLabel, formatPrice } from '@/lib/format'
import { firstImage, mediaUrl } from '@/lib/media'

export function ProductCard({ product, cardSpecKeys = [] }: { product: Product; cardSpecKeys?: string[] }) {
  const img = firstImage(product.images)
  const src = mediaUrl(img, 'card')
  const specs = (product.specs ?? []).filter((s) => cardSpecKeys.includes(s.key)).slice(0, 3)
  const a = product.source?.availability
  return (
    <article className="card pcard">
      <Link href={`/p/${product.slug}`} className="ph" tabIndex={-1} aria-hidden="true">
        {src ? <img src={src} alt="" loading="lazy" /> : 'Фото готується'}
      </Link>
      <div className="body">
        <span className={`status status-${a ?? 'out_of_stock'}`}>{availabilityLabel(a, product.leadTimeDays)}</span>
        <h3 style={{ fontSize: 16, letterSpacing: 0 }}>
          <Link href={`/p/${product.slug}`} className="name">{product.title}</Link>
        </h3>
        {specs.length > 0 && (
          <dl className="specs" style={{ margin: 0 }}>
            {specs.map((s) => (
              <div key={s.key} style={{ display: 'contents' }}>
                <dt>{s.label}</dt>
                <dd>{s.valueText}{s.unit && !String(s.valueText ?? '').includes(s.unit) ? ` ${s.unit}` : ''}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="foot">
          <span className="price">{formatPrice(product.source?.price)}</span>
          <Link href={`/p/${product.slug}`} className="btn btn-dark" style={{ minHeight: 40, padding: '0 14px', fontSize: 14 }}>
            Детальніше
          </Link>
        </div>
      </div>
    </article>
  )
}
