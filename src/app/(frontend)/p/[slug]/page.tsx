import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Author, Brand, Category, Media, Product } from '@/payload-types'
import { getPayloadClient, SITE_URL } from '@/lib/payload'
import { availabilityLabel, formatPrice, schemaAvailability } from '@/lib/format'
import { mediaUrl } from '@/lib/media'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { AddToCart } from '@/components/AddToCart'

const specValue = (s: { valueText?: string | null; unit?: string | null }) =>
  s.unit && s.valueText && !s.valueText.includes(s.unit) ? `${s.valueText} ${s.unit}` : s.valueText ?? ''

type Params = Promise<{ slug: string }>
export const revalidate = 300

const getProduct = async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'products', where: { slug: { equals: slug }, _status: { equals: 'published' } }, limit: 1, depth: 2 })
  return res.docs[0] as Product | undefined
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await getProduct((await params).slug)
  if (!p) return {}
  const img = (p.images ?? []).find((m) => typeof m === 'object') as Media | undefined
  return {
    title: p.meta?.title || p.title,
    description: p.meta?.description || p.shortAnswer || undefined,
    alternates: { canonical: `/p/${p.slug}` },
    openGraph: { type: 'website', images: img?.url ? [img.url] : undefined },
  }
}

export default async function ProductPage({ params }: { params: Params }) {
  const p = await getProduct((await params).slug)
  if (!p) notFound()
  const cat = typeof p.category === 'object' ? (p.category as Category) : null
  const brand = typeof p.brand === 'object' ? (p.brand as Brand) : null
  const images = (p.images ?? []).filter((m): m is Media => typeof m === 'object')
  const keySpecs = (p.specs ?? []).slice(0, 3)
  const accessories = (p.accessories ?? []).filter((x): x is Product => typeof x === 'object' && x._status === 'published')
  const guides = (p.guides ?? []).filter((x) => typeof x === 'object')
  const expert = typeof p.expertNote?.author === 'object' ? (p.expertNote.author as Author) : null
  const a = p.source?.availability

  return (
    <div className="wrap">
      <Breadcrumbs items={cat ? [{ name: cat.title, href: `/c/${cat.slug}` }, { name: p.title }] : [{ name: p.title }]} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 480px), 1fr))', gap: 40, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="card" style={{ aspectRatio: '4 / 3', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {images[0] ? <img src={mediaUrl(images[0], 'large') ?? ''} alt={images[0].alt} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <span style={{ color: '#7a8790' }}>Фото готується</span>}
          </div>
          {images.length > 1 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 10 }}>
              {images.slice(1, 6).map((m) => (
                <img key={m.id} src={mediaUrl(m, 'thumb') ?? ''} alt={m.alt} className="card" style={{ aspectRatio: '1', objectFit: 'contain', padding: 4 }} loading="lazy" />
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="mono" style={{ fontSize: 13, color: 'var(--muted)' }}>
              {p.source?.sku ? `Артикул ${p.source.sku}` : null}{brand ? ` · ${brand.name}` : null}
            </span>
            <h1 style={{ fontSize: 'clamp(26px, 3vw, 34px)' }}>{p.title}</h1>
          </div>
          {p.shortAnswer && (
            <p className="card" style={{ padding: '14px 16px', fontSize: 16, lineHeight: 1.6, color: 'var(--ink-2)' }}>
              <b style={{ color: 'var(--ink)' }}>Коротко: </b>{p.shortAnswer}
            </p>
          )}
          {keySpecs.length > 0 && (
            <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, margin: 0 }}>
              {keySpecs.map((s) => (
                <div key={s.id} className="card" style={{ padding: '12px 14px' }}>
                  <dt style={{ fontSize: 13, color: 'var(--muted)' }}>{s.label}</dt>
                  <dd className="mono" style={{ margin: 0, fontWeight: 500 }}>{specValue(s)}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span className="price" style={{ fontSize: 34 }}>{formatPrice(p.source?.price)}</span>
              <span className={`status status-${a ?? 'out_of_stock'}`} style={{ fontSize: 14 }}>
                {a === 'in_stock' ? 'Є на складі, відправимо сьогодні' : availabilityLabel(a, p.leadTimeDays)}
              </span>
            </div>
            <AddToCart id={p.id} disabled={a === 'out_of_stock'} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px 20px', fontSize: 14, color: 'var(--ink-2)', paddingTop: 14, borderTop: '1px solid var(--soft)' }}>
              <span><b style={{ color: 'var(--ink)' }}>Доставка:</b> Нова Пошта</span>
              <span><b style={{ color: 'var(--ink)' }}>Оплата:</b> накладений платіж або рахунок</span>
              <span><b style={{ color: 'var(--ink)' }}>Для організацій:</b> рахунок з ПДВ</span>
              {p.warrantyMonths ? <span><b style={{ color: 'var(--ink)' }}>Гарантія:</b> {p.warrantyMonths} міс.</span> : null}
            </div>
          </div>
          {expert && p.expertNote?.text && (
            <aside className="card" style={{ padding: '14px 16px', fontSize: 15 }}>
              <b>Порада експерта, {expert.name}:</b> {p.expertNote.text}
            </aside>
          )}
        </div>
      </div>

      <div className="layout-side" style={{ marginTop: 40, gap: 32 }}>
        <div className="main" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {(p.useCases?.length ?? 0) > 0 && (
            <section>
              <h2 style={{ fontSize: 24, marginBottom: 12 }}>Для яких задач</h2>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 16, lineHeight: 1.7, color: 'var(--ink-2)' }}>
                {p.useCases!.map((u) => <li key={u.id}>{u.text}</li>)}
              </ul>
            </section>
          )}
          {p.description && (
            <section className="prose"><h2>Опис</h2><RichText data={p.description} /></section>
          )}
          {(p.specs?.length ?? 0) > 0 && (
            <section>
              <h2 style={{ fontSize: 24, marginBottom: 12 }}>Характеристики</h2>
              <table className="table card" style={{ minWidth: 0 }}>
                <tbody>
                  {p.specs!.map((s) => (
                    <tr key={s.id}><th scope="row" style={{ fontWeight: 400, width: '50%' }}>{s.label || s.key}</th><td className="mono">{specValue(s)}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {p.kit && (
            <section><h2 style={{ fontSize: 24, marginBottom: 12 }}>Комплектація</h2><p style={{ whiteSpace: 'pre-line', color: 'var(--ink-2)' }}>{p.kit}</p></section>
          )}
          {(p.documents?.length ?? 0) > 0 && (
            <section>
              <h2 style={{ fontSize: 24, marginBottom: 12 }}>Документи</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {p.documents!.map((d) => (
                  <a key={d.id} href={mediaUrl(d.file) ?? '#'} className="btn card" style={{ fontWeight: 500, fontSize: 14 }}>{d.title}</a>
                ))}
              </div>
            </section>
          )}
          {(p.faq?.length ?? 0) > 0 && (
            <section className="faq">
              <h2 style={{ fontSize: 24, marginBottom: 12 }}>Питання</h2>
              {p.faq!.map((q) => <details key={q.id} className="card"><summary>{q.question}</summary><p>{q.answer}</p></details>)}
            </section>
          )}
        </div>
        {(accessories.length > 0 || guides.length > 0) && (
          <aside style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {accessories.length > 0 && <b style={{ fontSize: 17 }}>Знадобиться разом</b>}
            {accessories.map((x) => (
              <Link key={x.id} href={`/p/${x.slug}`} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 12, fontSize: 14 }}>
                <b>{x.title}</b><span>{formatPrice(x.source?.price)}</span>
              </Link>
            ))}
            {guides.map((g) => typeof g === 'object' && (
              <Link key={g.id} href={`/guides/${g.slug}`} className="dark" style={{ borderRadius: 12, padding: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="mono" style={{ fontSize: 12, color: '#ff8a55' }}>ГАЙД</span>
                <b style={{ color: '#fff' }}>{g.title}</b>
              </Link>
            ))}
          </aside>
        )}
      </div>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.title,
          url: `${SITE_URL}/p/${p.slug}`,
          ...(p.source?.sku ? { sku: p.source.sku } : {}),
          ...(p.shortAnswer ? { description: p.shortAnswer } : {}),
          ...(brand ? { brand: { '@type': 'Brand', name: brand.name } } : {}),
          ...(images.length ? { image: images.map((m) => `${SITE_URL}${m.url}`) } : {}),
          ...(cat ? { category: cat.title } : {}),
          additionalProperty: (p.specs ?? []).map((s) => ({ '@type': 'PropertyValue', name: s.label || s.key, value: specValue(s) })),
          ...(typeof p.source?.price === 'number'
            ? {
                offers: {
                  '@type': 'Offer',
                  price: p.source.price,
                  priceCurrency: 'UAH',
                  availability: schemaAvailability(a),
                  url: `${SITE_URL}/p/${p.slug}`,
                  itemCondition: 'https://schema.org/NewCondition',
                },
              }
            : {}),
        }}
      />
    </div>
  )
}
