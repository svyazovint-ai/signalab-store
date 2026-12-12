import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { Category, Product } from '@/payload-types'
import { getPayloadClient, SITE_URL } from '@/lib/payload'
import { availabilityLabel, formatPrice } from '@/lib/format'
import { firstImage, mediaUrl } from '@/lib/media'
import { getCatalog, modelsWord } from '@/lib/catalog'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { ProductCard, specValue } from '@/components/ProductCard'
import { ProductVisual } from '@/components/ProductVisual'
import { AddToCartButton } from '@/components/AddToCart'
import { AutoSubmitForm } from '@/components/AutoSubmitForm'
import { JsonLd } from '@/components/JsonLd'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { categoryDescription, categoryTitle, faqJsonLd } from '@/lib/seo'

type Params = Promise<{ slug: string }>
type Search = Promise<Record<string, string | string[] | undefined>>

const PER_PAGE = 24
const ASK_HINT: Record<string, string> = {
  rf: 'Напишіть, що і на якій частоті міряєте, яка потужність і роз’єм.',
  fiber: 'Напишіть, яка у вас лінія: довжина, FTTx чи магістраль, тип конекторів.',
  electrical: 'Напишіть, що перевіряєте: щит, кабель, двигун чи сонячну станцію, і яка напруга.',
  other: 'Напишіть, що ремонтуєте або тестуєте і які сигнали чи напруги потрібні.',
}
const availabilityRank: Record<string, number> = { in_stock: 0, on_order: 1, out_of_stock: 2 }

const getCategory = async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1, depth: 1 })
  return res.docs[0] as Category | undefined
}

const asArray = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v])

const firstSentence = (t: string) => { const m = t.match(/^.*?[.!?](?=\s|$)/); return m ? m[0] : t }

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: Search }): Promise<Metadata> {
  const { slug } = await params
  const sp = await searchParams
  const cat = await getCategory(slug)
  if (!cat) return {}
  // Сторінки пагінації індексуються з власним canonical; фільтри, сортування і вигляд ні.
  const filtered = Object.keys(sp).some((k) => k.startsWith('f_') || ['stock', 'sort', 'view'].includes(k))
  const pageNo = Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1
  const payload = await getPayloadClient()
  const prods = await payload.find({ collection: 'products', where: { category: { equals: cat.id }, _status: { equals: 'published' } }, limit: 200, depth: 1 })
  const prices = prods.docs.map((x) => x.source?.price).filter((n): n is number => typeof n === 'number' && n > 0)
  const brands = [...new Set(prods.docs.map((x) => (typeof x.brand === 'object' && x.brand ? x.brand.name : null)).filter((b): b is string => !!b))]
  return {
    title: ((t) => (t.length + 11 <= 65 ? t : { absolute: t }))(cat.meta?.title || categoryTitle(cat.title)),
    description: cat.meta?.description || categoryDescription({ title: cat.title, count: prods.totalDocs, inStock: prods.docs.filter((x) => x.source?.availability === 'in_stock').length, min: prices.length ? Math.min(...prices) : undefined, max: prices.length ? Math.max(...prices) : undefined, brands }),
    alternates: { canonical: pageNo > 1 && !filtered ? `/c/${cat.slug}?page=${pageNo}` : `/c/${cat.slug}` },
    // Комбінації фільтрів не індексуємо: тільки сама категорія і обрані сторінки фільтрів.
    robots: filtered ? { index: false, follow: true } : undefined,
  }
}

/** Скільки суміжних розділів показати на десктопі до кнопки «Ще N розділів». */
const SUBCATS_LIMIT = 9
const sections = (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'розділ' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'розділи' : 'розділів'}`

export default async function CategoryPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { slug } = await params
  const sp = await searchParams
  const cat = await getCategory(slug)
  if (!cat) notFound()
  const payload = await getPayloadClient()
  const catalog = await getCatalog()

  const children = catalog.all.filter((c) => c.parent === cat.id)
  const parent = cat.parent && typeof cat.parent === 'object' ? cat.parent : null
  const nav = children.length
    ? children
    : catalog.all.filter((c) => (c.count > 0 || c.id === cat.id) && (parent ? c.parent === parent.id : !c.parent && (c.vertical ?? 'other') === (cat.vertical ?? 'other')))
  const ids = [cat.id, ...children.map((c) => c.id)]
  const all = (
    await payload.find({ collection: 'products', where: { category: { in: ids }, _status: { equals: 'published' } }, limit: 1000, depth: 1 })
  ).docs as Product[]

  const specDefs = cat.specFields ?? []
  const defs = specDefs.filter((d) => d.filterable)
  const colDefs = (specDefs.some((d) => d.showInCompare) ? specDefs.filter((d) => d.showInCompare) : specDefs.filter((d) => d.showInCard)).slice(0, 4)
  const cardKeys = specDefs.filter((d) => d.showInCard).map((d) => d.key)

  // Фасети: значення кожної характеристики-фільтра з кількістю товарів.
  const facets = defs
    .map((d) => {
      const counts = new Map<string, number>()
      for (const p of all) {
        const v = p.specs?.find((s) => s.key === d.key)?.valueText
        if (v) counts.set(v, (counts.get(v) ?? 0) + 1)
      }
      const values = [...counts.entries()].sort((a, b) => {
        const na = parseFloat(a[0]), nb = parseFloat(b[0])
        return d.type === 'number' && !isNaN(na) && !isNaN(nb) ? na - nb : a[0].localeCompare(b[0], 'uk')
      })
      return { def: d, values, selected: asArray(sp[`f_${d.key}`]) }
    })
    .filter((f) => f.values.length > 1 || f.selected.length)

  const onlyStock = sp.stock === '1'
  const view = sp.view === 'cards' ? 'cards' : 'table'
  let list = all.filter((p) => {
    if (onlyStock && p.source?.availability !== 'in_stock') return false
    return facets.every((f) => !f.selected.length || f.selected.includes(p.specs?.find((s) => s.key === f.def.key)?.valueText ?? ''))
  })
  const sort = typeof sp.sort === 'string' ? sp.sort : 'stock'
  list = list.sort((a, b) => {
    if (sort === 'price_asc') return (a.source?.price ?? Infinity) - (b.source?.price ?? Infinity)
    if (sort === 'price_desc') return (b.source?.price ?? 0) - (a.source?.price ?? 0)
    return (availabilityRank[a.source?.availability ?? 'out_of_stock'] ?? 3) - (availabilityRank[b.source?.availability ?? 'out_of_stock'] ?? 3)
  })
  const page = Math.max(1, Number(sp.page) || 1)
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const href = (change: (q: URLSearchParams) => void) => {
    const q = new URLSearchParams()
    for (const [k, v] of Object.entries(sp)) if (k !== 'page') asArray(v).forEach((x) => q.append(k, x))
    change(q)
    const s = q.toString()
    return `/c/${cat.slug}${s ? `?${s}` : ''}`
  }
  const without = (key: string, value: string) =>
    href((q) => {
      const rest = q.getAll(key).filter((x) => x !== value)
      q.delete(key)
      rest.forEach((x) => q.append(key, x))
    })
  const applied = [
    ...(onlyStock ? [{ label: 'Лише на складі', href: without('stock', '1') }] : []),
    ...facets.flatMap((f) => f.selected.map((v) => ({ label: `${f.def.label}: ${specValue({ valueText: v, unit: f.def.unit })}`, href: without(`f_${f.def.key}`, v) }))),
  ]
  const inStockCount = all.filter((p) => p.source?.availability === 'in_stock').length

  return (
    <>
      <section className="page-top">
        <div className="wrap page-head">
          <Breadcrumbs items={[{ name: 'Каталог', href: '/catalog' }, ...(parent ? [{ name: parent.title, href: `/c/${parent.slug}` }] : []), { name: cat.title }]} />
          <h1>{cat.title}</h1>
          {cat.intro && <p className="lead">{firstSentence(cat.intro)}</p>}
          {nav.length > 1 && (
            <nav className="subcats" aria-label="Суміжні категорії">
              {nav.length > SUBCATS_LIMIT + 1 && <input type="checkbox" id="subcats-more" className="sr-only" aria-label="Показати всі суміжні розділи" />}
              {nav.map((c, i) => (
                <Link key={c.id} href={`/c/${c.slug}`} aria-current={c.id === cat.id ? 'page' : undefined} className={nav.length > SUBCATS_LIMIT + 1 && i >= SUBCATS_LIMIT && c.id !== cat.id ? 'extra' : undefined}>
                  {c.title} <span>{c.count}</span>
                </Link>
              ))}
              {nav.length > SUBCATS_LIMIT + 1 && (
                <label htmlFor="subcats-more" className="more" aria-hidden="true">
                  Ще {sections(nav.filter((c, i) => i >= SUBCATS_LIMIT && c.id !== cat.id).length)}
                </label>
              )}
            </nav>
          )}
        </div>
      </section>

      <div className="filterbar">
        <div className="wrap">
          <AutoSubmitForm method="get" action={`/c/${cat.slug}`}>
            {view === 'cards' && <input type="hidden" name="view" value="cards" />}
            <label className={`toggle${onlyStock ? ' on' : ''}`}>
              <input type="checkbox" name="stock" value="1" defaultChecked={onlyStock} data-auto />
              На складі <span className="n">{inStockCount}</span>
            </label>
            {facets.map((f) => (
              <details key={f.def.key} className={`fdrop${f.selected.length ? ' active' : ''}`}>
                <summary>
                  {f.def.label}
                  {f.selected.length > 0 && <span className="cnt">{f.selected.length}</span>}
                </summary>
                <div className="pop">
                  {f.values.map(([v, n]) => (
                    <label key={v} className="opt">
                      <input type="checkbox" name={`f_${f.def.key}`} value={v} defaultChecked={f.selected.includes(v)} />
                      {specValue({ valueText: v, unit: f.def.unit })}
                      <span className="n">{n}</span>
                    </label>
                  ))}
                  <button type="submit" className="btn btn-ink btn-sm">Показати</button>
                </div>
              </details>
            ))}
            <div className="fbar-right">
              <label className="sr-only" htmlFor="sort">Сортування</label>
              <select id="sort" name="sort" defaultValue={sort} className="select" data-auto>
                <option value="stock">Спершу в наявності</option>
                <option value="price_asc">Ціна: від дешевих</option>
                <option value="price_desc">Ціна: від дорогих</option>
              </select>
              <noscript><button type="submit" className="btn btn-ink btn-sm">Показати</button></noscript>
            </div>
          </AutoSubmitForm>
        </div>
      </div>

      <div className="wrap">
        {applied.length > 0 && (
          <div className="applied">
            {applied.map((t) => <Link key={t.href + t.label} href={t.href} className="tag" aria-label={`Прибрати фільтр ${t.label}`}>{t.label}</Link>)}
            <Link href={`/c/${cat.slug}`} className="link">Скинути все</Link>
          </div>
        )}
        <div className="results-meta">
          <span>Знайдено <b className="num">{list.length}</b> {modelsWord(list.length)}</span>
          <nav className="view-toggle" aria-label="Вигляд списку">
            <Link href={href((q) => q.delete('view'))} aria-current={view === 'table' ? 'true' : undefined}>Таблиця</Link>
            <Link href={href((q) => q.set('view', 'cards'))} aria-current={view === 'cards' ? 'true' : undefined}>Картки</Link>
          </nav>
        </div>

        {shown.length === 0 ? (
          <div className="empty">За цими фільтрами нічого немає. <Link href={`/c/${cat.slug}`} className="link">Скинути фільтри</Link> або запитайте інженера: підберемо аналог.</div>
        ) : view === 'cards' ? (
          <div className="pgrid">{shown.map((p) => <ProductCard key={p.id} product={p} cardSpecKeys={cardKeys} />)}</div>
        ) : (
          <div className="ptable-box" tabIndex={0} role="region" aria-label="Список товарів">
            <table className="ptable">
              <thead>
                <tr>
                  <th><span className="sr-only">Фото</span></th>
                  <th>Модель</th>
                  {colDefs.map((d) => <th key={d.key}>{d.label}{d.unit ? `, ${d.unit}` : ''}</th>)}
                  <th>Наявність</th>
                  <th className="r">Ціна</th>
                  <th><span className="sr-only">Дія</span></th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => {
                  const src = mediaUrl(firstImage(p.images), 'thumb')
                  const a = p.source?.availability ?? 'out_of_stock'
                  return (
                    <tr key={p.id}>
                      <td className="thumbc"><Link href={`/p/${p.slug}`} className="thumb" tabIndex={-1} aria-hidden="true">{src ? <img src={src} alt="" /> : <ProductVisual title={p.title} />}</Link></td>
                      <td className="model"><Link href={`/p/${p.slug}`}>{p.title}</Link>{p.source?.sku && <small>{p.source.sku}</small>}</td>
                      {(() => {
                        const vals = colDefs.map((d) => p.specs?.find((s) => s.key === d.key)?.valueText)
                        const keep = vals.findIndex(Boolean) // на телефоні показуємо першу заповнену характеристику, не прочерк
                        return colDefs.map((d, i) => (
                          <td key={d.key} data-label={d.label} className={`v${i === keep ? ' keep' : ''}${vals[i] ? '' : ' na'}`}>{vals[i] ?? <span title="Виробник не вказує">—</span>}</td>
                        ))
                      })()}
                      <td className="stock"><span className={`status status-${a}`}>{availabilityLabel(a, p.leadTimeDays)}</span></td>
                      <td className="r"><span className="price">{formatPrice(p.source?.price)}</span></td>
                      <td className="act"><AddToCartButton id={p.id} disabled={a === 'out_of_stock'} label="У кошик" /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Сторінки" className="pager">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={href((q) => n > 1 && q.set('page', String(n)))} aria-current={n === page ? 'page' : undefined}>{n}</Link>
            ))}
          </nav>
        )}

        <div className="cat-bottom">
          <div className="cat-text">
          {cat.intro && cat.intro !== firstSentence(cat.intro) && (
            <section className="cat-about">
              <h2>Коротко про розділ</h2>
              <p>{cat.intro}</p>
            </section>
          )}
          {cat.body && (
            <section className="cat-guide prose">
              <RichText data={cat.body} />
            </section>
          )}
          {(cat.faq?.length ?? 0) > 0 && (
            <section className="faq">
              <h2>Часті питання</h2>
              {cat.faq!.map((q) => <details key={q.id}><summary>{q.question}</summary><p>{q.answer}</p></details>)}
            </section>
          )}
          </div>
          <aside className="ask-panel panel">
            <span className="eyebrow eyebrow-signal">Підбір</span>
            <b>Не впевнені, яка модель потрібна?</b>
            <p>{ASK_HINT[cat.vertical ?? 'other'] ?? ASK_HINT.other} Інженер відповість у робочий час і порадить модель.</p>
            <a href="/kontakty#inzhener" className="btn btn-signal">Запитати інженера</a>
          </aside>
        </div>
      </div>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: cat.title,
          url: `${SITE_URL}/c/${cat.slug}`,
          numberOfItems: list.length,
          itemListElement: shown.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/p/${p.slug}`, name: p.title })),
        }}
      />
      {faqJsonLd(cat.faq) && <JsonLd data={faqJsonLd(cat.faq)!} />}
    </>
  )
}
