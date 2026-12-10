import Link from 'next/link'
import { productDescription, productTitle } from '@/lib/seo'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Author, Brand, Category, Media, Product } from '@/payload-types'
import { getPayloadClient, SITE_URL } from '@/lib/payload'
import { availabilityLabel, formatPrice, schemaAvailability } from '@/lib/format'
import { mediaUrl, mediaSrcSet } from '@/lib/media'
import { faqJsonLd, metaDescription, RETURN_POLICY, shippingDetails } from '@/lib/seo'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { AddToCart, AddToCartButton } from '@/components/AddToCart'
import { QuickOrder } from '@/components/QuickOrder'
import { ProductVisual } from '@/components/ProductVisual'
import { MobileBuyToggle } from '@/components/MobileBuyToggle'
import { specValue } from '@/components/ProductCard'

type Params = Promise<{ slug: string }>
export const revalidate = 300
/** Демо-заглушки (фото-слоти, документи) лише для прототипу дизайну. */
const DEMO = process.env.SIGNALAB_DEMO === '1'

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
    title: { absolute: p.meta?.title || productTitle(p.title) },
    description: p.meta?.description || productDescription({ title: p.title, price: p.source?.price, availability: p.source?.availability, shortAnswer: p.shortAnswer }),
    alternates: { canonical: `/p/${p.slug}` },
    openGraph: { type: 'website', locale: 'uk_UA', ...(img ? { images: [mediaUrl(img, 'large') ?? img.url ?? ''] } : {}) },
    other: { ...(p.source?.price ? { 'product:price:amount': String(p.source.price), 'product:price:currency': 'UAH' } : {}) },
  }
}

const SideItem = ({ p, note, buy }: { p: Product; note?: string; buy?: boolean }) => (
  <div className={`side-item${buy ? ' with-buy' : ''}`}>
    <span className="t">{mediaUrl((p.images ?? [])[0], 'thumb') ? <img src={mediaUrl((p.images ?? [])[0], 'thumb')!} alt="" /> : <ProductVisual title={p.title} />}</span>
    <span>
      <Link href={`/p/${p.slug}`} className="side-link"><b>{p.title}</b></Link>
      <span className="side-meta">
        <span className="price">{formatPrice(p.source?.price)}</span>
        <span className={`status status-${p.source?.availability ?? 'out_of_stock'}`}>{availabilityLabel(p.source?.availability, p.leadTimeDays)}</span>
      </span>
      {note && <span className="muted side-note">{note}</span>}
    </span>
    {buy && <AddToCartButton id={p.id} disabled={p.source?.availability === 'out_of_stock' || !p.source?.price} className="btn btn-line btn-sm" label="+ У кошик" />}
  </div>
)

export default async function ProductPage({ params }: { params: Params }) {
  const p = await getProduct((await params).slug)
  if (!p) notFound()
  const payload = await getPayloadClient()
  const cat = typeof p.category === 'object' ? (p.category as Category) : null
  const brand = typeof p.brand === 'object' ? (p.brand as Brand) : null
  const images = (p.images ?? []).filter((m): m is Media => typeof m === 'object')
  const specs = p.specs ?? []
  const keyDefs = (cat?.specFields ?? []).filter((d) => d.showInCard).map((d) => d.key)
  const known = specs.filter((s) => !/^не вказано/i.test(s.valueText ?? ''))
  const keySpecs = [...known.filter((s) => keyDefs.includes(s.key)), ...known.filter((s) => !keyDefs.includes(s.key))].slice(0, 3)
  const accessories = (p.accessories ?? []).filter((x): x is Product => typeof x === 'object' && x._status === 'published')
  let alternatives = (p.related ?? []).filter((x): x is Product => typeof x === 'object' && x._status === 'published')
  if (!alternatives.length && cat) {
    const accIds = accessories.map((x) => x.id)
    const res = await payload.find({ collection: 'products', where: { category: { equals: cat.id }, _status: { equals: 'published' }, id: { not_in: [p.id, ...accIds] } }, limit: 3, depth: 1 })
    alternatives = res.docs as Product[]
  }
  const guides = (p.guides ?? []).filter((x) => typeof x === 'object')
  const expert = typeof p.expertNote?.author === 'object' ? (p.expertNote.author as Author) : null
  const a = p.source?.availability ?? 'out_of_stock'
  const price = formatPrice(p.source?.price)

  const tabs = [
    (p.useCases?.length || p.description) && ['ohliad', 'Огляд'],
    specs.length && ['kharakterystyky', 'Характеристики'],
    p.kit && ['komplektatsiia', 'Комплектація'],
    (p.documents?.length || DEMO) && ['dokumenty', 'Документи'],
    ['dostavka', 'Доставка і оплата'],
    p.faq?.length && ['pytannia', 'Питання'],
  ].filter(Boolean) as [string, string][]

  return (
    <>
      <div className="wrap">
        <Breadcrumbs items={[{ name: 'Каталог', href: '/catalog' }, ...(cat ? [{ name: cat.title, href: `/c/${cat.slug}` }] : []), { name: p.title }]} />

        <div className="product-top">
          <div className="gallery">
            {images.length > 1 && images.slice(0, 6).map((m, i) => (
              <input key={`r${m.id}`} type="radio" name="pgal" id={`pg${i}`} className={`g-radio g-r${i}`} defaultChecked={i === 0} aria-label={`Фото ${i + 1} з ${Math.min(images.length, 6)}`} />
            ))}
            <div className="main">
              {images.length === 0 && <ProductVisual title={p.title} decorative={false} />}
              {images.slice(0, 6).map((m, i) => (
                <img key={m.id} className={`g-img g-i${i}`} src={mediaUrl(m, 'large') ?? ''} srcSet={mediaSrcSet(m)} sizes="(max-width: 900px) 100vw, 560px" width={m.width ?? undefined} height={m.height ?? undefined} alt={m.alt || (i === 0 ? p.title : `${p.title}, фото ${i + 1}`)} fetchPriority={i === 0 ? 'high' : undefined} loading={i === 0 ? undefined : 'lazy'} />
              ))}
              {images.length > 1 && <span className="g-nav" aria-hidden="true">
                {images.slice(0, 6).map((m, i) => {
                  const n = Math.min(images.length, 6)
                  return <span key={`n${m.id}`} className={`g-pair g-p${i}`}><label htmlFor={`pg${(i + n - 1) % n}`} className="g-prev">‹</label><label htmlFor={`pg${(i + 1) % n}`} className="g-next">›</label></span>
                })}
              </span>}
            </div>
            {images.length > 1 && <div className="thumbs">
              {images.slice(0, 6).map((m, i) => (
                <label key={m.id} htmlFor={`pg${i}`} className={`g-th g-t${i}`}><img src={mediaUrl(m, 'thumb') ?? ''} alt="" width={160} height={160} loading="lazy" /></label>
              ))}
            </div>}
          </div>

          <div className="p-info">
            <div className="p-meta">
              {brand && <span>{brand.name}</span>}
              {p.source?.sku && <span className="mono">Арт. {p.source.sku}</span>}
              {p.reviewedAt && <span>Перевірено інженером <time dateTime={p.reviewedAt}>{new Date(p.reviewedAt).toLocaleDateString('uk-UA')}</time></span>}
            </div>
            <h1 className="p-title">{p.title}</h1>
            {p.shortAnswer && <p className="summary">{p.shortAnswer}</p>}
            {keySpecs.length > 0 && (
              <div className="keyspecs">
                {keySpecs.map((s) => <div key={s.id}><small>{s.label || s.key}</small><b>{specValue(s)}</b></div>)}
              </div>
            )}

            <div className="buybox" id="kupyty">
              <div className="row">
                <span className="price">{price}<small>без ПДВ, рахунок для ТОВ і ФОП</small></span>
                <span className={`status status-${a}`}>{availabilityLabel(a, p.leadTimeDays)}</span>
              </div>
              {a === 'in_stock' ? (
                <p className="ship-note"><b>Відправимо сьогодні</b>, якщо замовите до 16:00. Доставка Новою Поштою 1–2 дні.</p>
              ) : a === 'on_order' ? (
                <p className="ship-note wait"><b>Під замовлення{p.leadTimeDays ? ` за ${p.leadTimeDays} днів` : ''}.</b> Точний термін підтвердить менеджер до оплати.</p>
              ) : (
                <p className="ship-note wait">Зараз немає. <a href="/kontakty#inzhener" className="link">Напишіть нам</a>, і ми повідомимо про надходження або запропонуємо аналог.</p>
              )}
              <AddToCart id={p.id} disabled={a === 'out_of_stock'} />
              {a !== 'out_of_stock' && <QuickOrder id={p.id} title={p.title} />}
              <dl className="facts">
                <dt>Доставка</dt><dd>Нова Пошта, відділення або поштомат, за тарифами перевізника</dd>
                <dt>Оплата</dt><dd>Після огляду у відділенні Нової Пошти або на рахунок. Без передоплати.</dd>
                <dt>Гарантія</dt><dd>{p.warrantyMonths ? `${p.warrantyMonths} місяців` : 'від виробника'}, повернення 14 днів</dd>
              </dl>
            </div>

            <div className="ask">
              <span className="avatar" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 13h3l2-7 3 12 3-9 2 4h5" /></svg></span>
              <span>
                {expert && p.expertNote?.text ? (
                  <><b>Порада інженера:</b> {p.expertNote.text}</>
                ) : (
                  <><b>Сумніваєтесь, чи підійде?</b> Інженер перевірить сумісність з вашим обладнанням.</>
                )}
                <br /><a href="/kontakty#inzhener" className="link">Запитати у Viber або Telegram</a>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs-bar">
        <nav className="wrap tabs" aria-label="Розділи сторінки">
          {tabs.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>
      </div>

      <div className="wrap p-body">
        <div>
          {(p.useCases?.length || p.description) && (
            <section id="ohliad">
              <h2>Для яких задач</h2>
              {(p.useCases?.length ?? 0) > 0 && <ul className="uses">{p.useCases!.map((u) => <li key={u.id}>{u.text}</li>)}</ul>}
              {p.description && <div className="prose"><RichText data={p.description} /></div>}
            </section>
          )}
          {specs.length > 0 && (
            <section id="kharakterystyky">
              <h2>Характеристики</h2>
              <table className="spec">
                <tbody>{specs.map((s) => <tr key={s.id}><th scope="row">{s.label || s.key}</th><td>{specValue(s)}</td></tr>)}</tbody>
              </table>
              <p className="muted spec-note">Характеристики за даними виробника. Знайшли неточність? Напишіть нам, виправимо.</p>
            </section>
          )}
          {p.kit && (
            <section id="komplektatsiia">
              <h2>Комплектація</h2>
              <ul className="uses">{p.kit.split(/[;\n]/.test(p.kit) ? /[;\n]/ : /,/).map((x) => x.trim().replace(/\.$/, '')).filter(Boolean).map((x) => <li key={x}>{x[0].toUpperCase() + x.slice(1)}</li>)}</ul>
            </section>
          )}
          {(p.documents?.length || DEMO) && <section id="dokumenty">
            <h2>Документи</h2>
            <div className="docs">
              {(p.documents?.length ?? 0) > 0
                ? p.documents!.map((d) => <a key={d.id} href={mediaUrl(d.file) ?? '#'} className="doc"><span className="ext">PDF</span>{d.title}</a>)
                : (
                  <>
                    <span className="doc"><span className="ext">PDF</span>Інструкція українською</span>
                    <span className="doc"><span className="ext">PDF</span>Даташит виробника</span>
                    <a href="/cart" className="doc"><span className="ext">PDF</span>Комерційна пропозиція на цей товар</a>
                  </>
                )}
            </div>
          </section>}
          <section id="dostavka">
            <h2>Доставка, оплата, гарантія</h2>
            <div className="terms">
              <div><b>Нова Пошта</b><span>Відправка в день замовлення до 16:00 для товарів зі складу. Доставка 1–2 дні.</span></div>
              <div><b>Післяплата або рахунок</b><span>Оплата при отриманні або безготівково. Рахунок на оплату приходить на email одразу.</span></div>
              <div><b>Гарантія і повернення</b><span>{p.warrantyMonths ?? 12} міс. гарантії. Повернення протягом 14 днів, якщо прилад не підійшов.</span></div>
            </div>
          </section>
          {(p.faq?.length ?? 0) > 0 && (
            <section id="pytannia" className="faq">
              <h2>Питання</h2>
              {p.faq!.map((q) => <details key={q.id}><summary>{q.question}</summary><p>{q.answer}</p></details>)}
            </section>
          )}
        </div>

        <aside className="p-side">
          {accessories.length > 0 && (
            <section>
              <h2 className="side-h">Сумісні аксесуари</h2>
              <div className="side-list">{accessories.map((x) => <SideItem key={x.id} p={x} buy />)}</div>
            </section>
          )}
          {alternatives.length > 0 && (
            <section>
              <h2 className="side-h">Альтернативи</h2>
              <div className="side-list">{alternatives.map((x) => <SideItem key={x.id} p={x} />)}</div>
            </section>
          )}
          {guides.map((g) => typeof g === 'object' && (
            <Link key={g.id} href={`/guides/${g.slug}`} className="answer guide-link">
              <span className="k">Гайд</span>
              <b>{g.title}</b>
            </Link>
          ))}
        </aside>
      </div>

      <MobileBuyToggle />
      <div className="mobile-buy">
        <span className="price">{price}</span>
        <AddToCartButton id={p.id} disabled={a === 'out_of_stock'} className="btn btn-signal" />
      </div>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.title,
          url: `${SITE_URL}/p/${p.slug}`,
          ...(p.source?.sku ? { sku: p.source.sku } : p.source?.promId ? { sku: `AT-${p.source.promId}` } : {}),
          ...(p.shortAnswer ? { description: p.shortAnswer } : {}),
          ...(brand ? { brand: { '@type': 'Brand', name: brand.name } } : {}),
          ...(images.length ? { image: images.map((m) => new URL(mediaUrl(m, 'large') ?? m.url ?? '', SITE_URL).href) } : {}),
          ...(p.source?.promId ? { productID: String(p.source.promId) } : {}),
          ...(p.reviewedAt ? { dateModified: p.reviewedAt } : {}),
          inLanguage: 'uk',
          ...(cat ? { category: cat.title } : {}),
          additionalProperty: specs.map((s) => ({ '@type': 'PropertyValue', name: s.label || s.key, value: specValue(s) })),
          ...(typeof p.source?.price === 'number'
            ? {
                offers: {
                  '@type': 'Offer',
                  price: p.source.price,
                  priceCurrency: 'UAH',
                  availability: schemaAvailability(a),
                  url: `${SITE_URL}/p/${p.slug}`,
                  itemCondition: 'https://schema.org/NewCondition',
                  seller: { '@type': 'Organization', name: 'Signalab', url: SITE_URL },
                  hasMerchantReturnPolicy: RETURN_POLICY,
                  ...(a !== 'out_of_stock' ? { shippingDetails: shippingDetails(a === 'in_stock' ? 1 : (p.leadTimeDays ?? 14)) } : {}),
                },
              }
            : {}),
        }}
      />
      {faqJsonLd(p.faq) && <JsonLd data={faqJsonLd(p.faq)!} />}
    </>
  )
}
