import Link from 'next/link'
import type { Product } from '@/payload-types'
import { availabilityLabel, formatPrice } from '@/lib/format'
import { firstImage, mediaUrl } from '@/lib/media'
import { ProductVisual } from './ProductVisual'
import { AddToCartButton } from './AddToCart'

/** Число й коротка одиниця не розриваються переносом рядка: «5 В», «120 Вт». */
const keepUnit = (v: string) => v.replace(/(\d) (?=[^\s\d]{1,4}(?=[\s,;.)]|$))/g, '$1\u00a0')
export const specValue = (s: { valueText?: string | null; unit?: string | null }) =>
  keepUnit(s.unit && s.valueText && !s.valueText.includes(s.unit) ? `${s.valueText} ${s.unit}` : s.valueText ?? '')

export function ProductCard({ product, cardSpecKeys }: { product: Product; cardSpecKeys?: string[] }) {
  const src = mediaUrl(firstImage(product.images), 'card')
  const specs = (product.specs ?? []).filter((s) => !cardSpecKeys || cardSpecKeys.includes(s.key)).slice(0, 3)
  const a = product.source?.availability ?? 'out_of_stock'
  return (
    <article className="pcard">
      <Link href={`/p/${product.slug}`} className="ph" tabIndex={-1} aria-hidden="true">
        {src ? <img src={src} alt="" loading="lazy" /> : <ProductVisual title={product.title} />}
      </Link>
      <div className="body">
        <span className={`status status-${a}`}>{availabilityLabel(a, product.leadTimeDays)}</span>
        <h3 className="name"><Link href={`/p/${product.slug}`}>{product.title}</Link></h3>
        {specs.length > 0 && <div className="chips">{specs.map((s) => <span key={s.key} className="chip">{specValue(s)}</span>)}</div>}
        <div className="foot">
          <span className="price">{formatPrice(product.source?.price)}</span>
          <AddToCartButton id={product.id} disabled={a === 'out_of_stock' || !product.source?.price} label="У кошик" />
        </div>
      </div>
    </article>
  )
}
