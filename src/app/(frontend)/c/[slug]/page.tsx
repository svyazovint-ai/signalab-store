import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { Category, Product } from '@/payload-types'
import { getPayloadClient, SITE_URL } from '@/lib/payload'
import { formatPrice } from '@/lib/format'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { ProductCard } from '@/components/ProductCard'
import { JsonLd } from '@/components/JsonLd'

type Params = Promise<{ slug: string }>
type Search = Promise<Record<string, string | string[] | undefined>>

const PER_PAGE = 24
const availabilityRank: Record<string, number> = { in_stock: 0, on_order: 1, out_of_stock: 2 }

const getCategory = async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1, depth: 1 })
  return res.docs[0] as Category | undefined
}

const asArray = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v])

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: Search }): Promise<Metadata> {
  const { slug } = await params
  const sp = await searchParams
  const cat = await getCategory(slug)
  if (!cat) return {}
  const filtered = Object.keys(sp).some((k) => k.startsWith('f_') || k === 'stock' || k === 'sort' || k === 'page')
  return {
    title: cat.meta?.title || cat.title,
    description: cat.meta?.description || cat.intro || undefined,
    alternates: { canonical: `/c/${cat.slug}` },
    // Комбінації фільтрів не індексуємо: тільки сама категорія і обрані сторінки фільтрів.
    robots: filtered ? { index: false, follow: true } : undefined,
  }
}

export default async function CategoryPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { slug } = await params
  const sp = await searchParams
  const cat = await getCategory(slug)
  if (!cat) notFound()
  const payload = await getPayloadClient()

  const children = await payload.find({ collection: 'categories', where: { parent: { equals: cat.id } }, sort: 'sortOrder', depth: 0, limit: 50 })
  const ids = [cat.id, ...children.docs.map((c) => c.id)]
  const all = (
    await payload.find({
      collection: 'products',
      where: { category: { in: ids }, _status: { equals: 'published' } },
      limit: 1000,
      depth: 1,
    })
  ).docs as Product[]

  const defs = (cat.specFields ?? []).filter((d) => d.filterable)
  const cardKeys = (cat.specFields ?? []).filter((d) => d.showInCard).map((d) => d.key)
  const compareDefs = (cat.specFields ?? []).filter((d) => d.showInCompare).slice(0, 6)

  // Фасети: значення кожної характеристики-фільтра з кількістю товарів.
  const facets = defs.map((d) => {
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

  const onlyStock = sp.stock === '1'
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

  const parent = cat.parent && typeof cat.parent === 'object' ? cat.parent : null
  const pageHref = (n: number) => {
    const q = new URLSearchParams()
    for (const [k, v] of Object.entries(sp)) if (k !== 'page') asArray(v).forEach((x) => q.append(k, x))
    if (n > 1) q.set('page', String(n))
    const s = q.toString()
    return `/c/${cat.slug}${s ? `?${s}` : ''}`
  }

  return (
    <div className="wrap">
      <Breadcrumbs items={[...(parent ? [{ name: parent.title, href: `/c/${parent.slug}` }] : []), { name: cat.title }]} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
        <h1 style={{ fontSize: 'clamp(30px, 4vw, 40px)' }}>{cat.title}</h1>
        {cat.intro && <p className="lead">{cat.intro}</p>}
      </div>

      {children.docs.length > 0 && (
        <nav aria-label="Підкатегорії" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
          {children.docs.map((c) => (
            <Link key={c.id} href={`/c/${c.slug}`} className="card" style={{ minHeight: 40, padding: '8px 16px', borderRadius: 20, fontSize: 14, fontWeight: 500 }}>{c.title}</Link>
          ))}
        </nav>
      )}

      <div className="layout-side">
        <form className="card side" method="get" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <b style={{ fontSize: 17 }}>Фільтри</b>
            <Link href={`/c/${cat.slug}`} className="link-accent" style={{ fontSize: 14 }}>Скинути</Link>
          </div>
          <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
            <legend style={{ fontWeight: 600, marginBottom: 10 }}>Наявність</legend>
            <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 32 }}>
              <input type="checkbox" name="stock" value="1" defaultChecked={onlyStock} style={{ width: 18, height: 18, accentColor: 'var(--accent)' }} />
              Є на складі
            </label>
          </fieldset>
          {facets.filter((f) => f.values.length > 1).map((f) => (
            <fieldset key={f.def.key} style={{ border: 0, margin: 0, padding: 0 }}>
              <legend style={{ fontWeight: 600, marginBottom: 10 }}>{f.def.label}{f.def.unit ? `, ${f.def.unit}` : ''}</legend>
              {f.values.map(([v, n]) => (
                <label key={v} style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 32 }}>
                  <input type="checkbox" name={`f_${f.def.key}`} value={v} defaultChecked={f.selected.includes(v)} style={{ width: 18, height: 18, accentColor: 'var(--accent)' }} />
                  <span style={{ flex: 1 }}>{v}</span>
                  <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>{n}</span>
                </label>
              ))}
            </fieldset>
          ))}
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontWeight: 600 }}>
            Сортування
            <select name="sort" defaultValue={sort} style={{ height: 44, border: '1px solid var(--line-2)', borderRadius: 8, padding: '0 10px', font: 'inherit', background: '#fff' }}>
              <option value="stock">Спершу в наявності</option>
              <option value="price_asc">Ціна: від дешевих</option>
              <option value="price_desc">Ціна: від дорогих</option>
            </select>
          </label>
          <button type="submit" className="btn btn-dark">Показати</button>
        </form>

        <div className="main" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ color: 'var(--ink-2)' }}>Знайдено товарів: {list.length}</p>
          {shown.length ? (
            <div className="grid" style={{ ['--min' as string]: '250px' }}>
              {shown.map((p) => <ProductCard key={p.id} product={p} cardSpecKeys={cardKeys} />)}
            </div>
          ) : (
            <div className="card" style={{ padding: 24 }}>За цими фільтрами нічого немає. <Link href={`/c/${cat.slug}`} className="link-accent">Скинути фільтри</Link></div>
          )}
          {pages > 1 && (
            <nav aria-label="Сторінки" style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={pageHref(n)} aria-current={n === page ? 'page' : undefined} className={n === page ? 'btn btn-dark' : 'btn card'} style={{ minWidth: 44, padding: '0 12px' }}>{n}</Link>
              ))}
            </nav>
          )}
        </div>
      </div>

      {compareDefs.length > 0 && all.length > 1 && (
        <section className="card" style={{ padding: 28, marginTop: 32 }}>
          <h2 style={{ fontSize: 26, marginBottom: 16 }}>Порівняння моделей</h2>
          <div className="table-box">
            <table className="table">
              <thead>
                <tr><th>Модель</th>{compareDefs.map((d) => <th key={d.key}>{d.label}{d.unit ? `, ${d.unit}` : ''}</th>)}<th>Ціна</th></tr>
              </thead>
              <tbody>
                {all.slice(0, 12).map((p) => (
                  <tr key={p.id}>
                    <td><Link href={`/p/${p.slug}`} style={{ fontWeight: 600 }}>{p.title}</Link></td>
                    {compareDefs.map((d) => <td key={d.key} className="mono">{p.specs?.find((s) => s.key === d.key)?.valueText ?? '—'}</td>)}
                    <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{formatPrice(p.source?.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(cat.faq?.length ?? 0) > 0 && (
        <section className="faq" style={{ marginTop: 32, maxWidth: 860 }}>
          <h2 style={{ fontSize: 26, marginBottom: 12 }}>Питання про {cat.title.toLowerCase()}</h2>
          {cat.faq!.map((q) => (
            <details key={q.id} className="card"><summary>{q.question}</summary><p>{q.answer}</p></details>
          ))}
        </section>
      )}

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
    </div>
  )
}
