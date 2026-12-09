import Link from 'next/link'
import type { Metadata } from 'next'
import { getCatalog, modelsWord, VERTICALS } from '@/lib/catalog'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { ProductVisual } from '@/components/ProductVisual'

export const revalidate = 600
export const metadata: Metadata = {
  title: 'Каталог вимірювальних приладів',
  description: 'ВЧ-вимірювання, оптичні мережі, електрика: усі категорії магазину з наявністю на складі.',
  alternates: { canonical: '/catalog' },
}

export default async function CatalogPage() {
  const cat = await getCatalog()
  return (
    <>
      <section className="page-top">
        <div className="wrap page-head">
          <Breadcrumbs items={[{ name: 'Каталог' }]} />
          <h1>Каталог</h1>
          <p className="lead">{cat.total} {modelsWord(cat.total)}, з них {cat.inStock} на складі в Україні. Оберіть категорію або задачу.</p>
          <nav className="subcats" aria-label="Напрями">
            {VERTICALS.filter((v) => cat.top.some((c) => (c.vertical ?? 'other') === v.id)).map((v) => <a key={v.id} href={`#${v.id}`}>{v.title}</a>)}
          </nav>
        </div>
      </section>
      <div className="wrap">
        {VERTICALS.map((v) => {
          const list = cat.top.filter((c) => c.count > 0 && (c.vertical ?? 'other') === v.id)
          if (!list.length) return null
          return (
            <section key={v.id} id={v.id} className="section section-tight">
              <div className="section-head"><h2>{v.title}</h2></div>
              <div className="bento">
                {list.map((c) => {
                  const kids = cat.all.filter((x) => x.parent === c.id)
                  return (
                    <Link key={c.id} href={`/c/${c.slug}`} className="cat-tile has-pic">
                      <span className="tile-pic"><ProductVisual title={c.title} fit="slice" /></span>
                      <b>{c.title}</b>
                      {c.intro && <span className="intro">{c.intro.split('. ')[0]}.</span>}
                      {kids.length > 0 && <span className="intro">{kids.map((k) => k.title).join(' · ')}</span>}
                      <span className="meta"><span>{c.inStock} на складі</span><span>{c.count ? `${c.count} ${modelsWord(c.count)}` : 'скоро'}</span></span>
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
