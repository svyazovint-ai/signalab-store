import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Article, Author, Product } from '@/payload-types'
import { getPayloadClient, SITE_URL } from '@/lib/payload'
import { formatPrice, availabilityLabel } from '@/lib/format'
import { mediaUrl } from '@/lib/media'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'

type Params = Promise<{ slug: string }>
export const revalidate = 600

const dateFmt = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })

const getArticle = async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'articles', where: { slug: { equals: slug }, _status: { equals: 'published' } }, limit: 1, depth: 2 })
  return res.docs[0] as Article | undefined
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const a = await getArticle((await params).slug)
  if (!a) return {}
  return {
    title: a.meta?.title || a.title,
    description: a.meta?.description || a.shortAnswer,
    alternates: { canonical: `/guides/${a.slug}` },
    openGraph: { type: 'article', modifiedTime: a.reviewedAt },
  }
}

export default async function GuidePage({ params }: { params: Params }) {
  const a = await getArticle((await params).slug)
  if (!a) notFound()
  const author = typeof a.author === 'object' ? (a.author as Author) : null
  const recommended = (a.recommended ?? []).filter((x): x is Product => typeof x === 'object' && x._status === 'published')
  const cols = a.comparison?.columns ?? []
  const rows = a.comparison?.rows ?? []

  return (
    <div className="wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'flex-start' }}>
      <article style={{ flex: '999 1 600px', minWidth: 0, maxWidth: 780, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <Breadcrumbs items={[{ name: 'Гайди', href: '/guides' }, { name: a.title }]} />
        <h1 style={{ fontSize: 'clamp(30px, 4vw, 42px)', lineHeight: 1.12 }}>{a.title}</h1>
        {author && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingBottom: 20, borderBottom: '1px solid var(--line)' }}>
            {author.photo && typeof author.photo === 'object' && (
              <img src={mediaUrl(author.photo, 'thumb') ?? ''} alt="" width={48} height={48} style={{ borderRadius: 24, objectFit: 'cover' }} />
            )}
            <div style={{ display: 'flex', flexDirection: 'column', fontSize: 14, color: 'var(--ink-2)' }}>
              <span><b style={{ color: 'var(--ink)' }}>{author.name}</b>{author.jobTitle ? `, ${author.jobTitle}` : ''}</span>
              <span>Перевірено <time dateTime={a.reviewedAt}>{dateFmt.format(new Date(a.reviewedAt))}</time>{a.readingMinutes ? ` · ${a.readingMinutes} хв читання` : ''}</span>
            </div>
          </div>
        )}
        <div className="card answer">
          <span className="label">КОРОТКА ВІДПОВІДЬ</span>
          <p style={{ fontSize: 17, lineHeight: 1.6 }}>{a.shortAnswer}</p>
        </div>
        {a.body && <div className="prose"><RichText data={a.body} /></div>}
        {cols.length > 0 && rows.length > 0 && (
          <section>
            {a.comparison?.caption && <h2 style={{ fontSize: 26, marginBottom: 14 }}>{a.comparison.caption}</h2>}
            <div className="table-box card">
              <table className="table">
                <thead><tr>{cols.map((c) => <th key={c.id}>{c.label}</th>)}</tr></thead>
                <tbody>{rows.map((r) => <tr key={r.id}>{(r.cells ?? []).map((c, i) => <td key={c.id ?? i}>{c.value}</td>)}</tr>)}</tbody>
              </table>
            </div>
          </section>
        )}
        {recommended.length > 0 && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ fontSize: 26 }}>Що ми рекомендуємо</h2>
            {recommended.map((p) => (
              <Link key={p.id} href={`/p/${p.slug}`} className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', padding: 18 }}>
                <span style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <b style={{ fontSize: 18 }}>{p.title}</b>
                  {p.shortAnswer && <span style={{ fontSize: 15, color: 'var(--ink-2)' }}>{p.shortAnswer}</span>}
                  <span className={`status status-${p.source?.availability ?? 'out_of_stock'}`}>{availabilityLabel(p.source?.availability, p.leadTimeDays)}</span>
                </span>
                <span className="price">{formatPrice(p.source?.price)}</span>
              </Link>
            ))}
          </section>
        )}
        {(a.faq?.length ?? 0) > 0 && (
          <section className="faq">
            <h2 style={{ fontSize: 26, marginBottom: 12 }}>Часті питання</h2>
            {a.faq!.map((q) => <details key={q.id} className="card"><summary>{q.question}</summary><p>{q.answer}</p></details>)}
          </section>
        )}
      </article>
      <aside style={{ flex: '1 1 280px', maxWidth: 340, paddingTop: 72 }}>
        <div className="dark" style={{ borderRadius: 14, padding: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <b style={{ fontSize: 18, color: '#fff' }}>Не знайшли відповідь?</b>
          <span style={{ fontSize: 15, color: '#c3ccd3' }}>Опишіть задачу, і інженер підбере прилад.</span>
          <Link href="/kontakty" className="btn" style={{ background: '#fff', color: 'var(--ink)' }}>Запитати інженера</Link>
        </div>
      </aside>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: a.title,
          description: a.shortAnswer,
          dateModified: a.reviewedAt,
          datePublished: a.createdAt,
          mainEntityOfPage: `${SITE_URL}/guides/${a.slug}`,
          inLanguage: 'uk',
          ...(author ? { author: { '@type': 'Person', name: author.name, jobTitle: author.jobTitle, url: `${SITE_URL}/experts/${author.slug}`, sameAs: (author.sameAs ?? []).map((s) => s.url) } } : {}),
        }}
      />
    </div>
  )
}
