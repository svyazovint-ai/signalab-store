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
import { faqJsonLd, metaDescription } from '@/lib/seo'
import { ProductVisual } from '@/components/ProductVisual'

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
    description: a.meta?.description || metaDescription(a.shortAnswer),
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
    <div className="wrap guide-layout">
      <article className="guide-main">
        <Breadcrumbs items={[{ name: 'Гайди', href: '/guides' }, { name: a.title }]} />
        <h1 className="guide-title">{a.title}</h1>
        {author && (
          <div className="author">
            {author.photo && typeof author.photo === 'object'
              ? <img src={mediaUrl(author.photo, 'thumb') ?? ''} alt="" width={44} height={44} className="avatar" />
              : <span className="avatar" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 13h3l2-7 3 12 3-9 2 4h5" /></svg></span>}
            <span>
              <b>{author.name}</b>{author.jobTitle ? `, ${author.jobTitle.charAt(0).toLowerCase() + author.jobTitle.slice(1)}` : ''}<br />
              Перевірено <time dateTime={a.reviewedAt}>{dateFmt.format(new Date(a.reviewedAt))}</time>{a.readingMinutes ? ` · ${a.readingMinutes} хв читання` : ''}
            </span>
          </div>
        )}
        <div className="answer">
          <span className="k">КОРОТКА ВІДПОВІДЬ</span>
          <p>{a.shortAnswer}</p>
        </div>
        {a.body && <div className="prose"><RichText data={a.body} /></div>}
        {cols.length > 0 && rows.length > 0 && (
          <section>
            {a.comparison?.caption && <h2 className="block-h">{a.comparison.caption}</h2>}
            <div className="table-box" tabIndex={0} role="region" aria-label="Таблиця порівняння">
              <table className="table">
                <thead><tr>{cols.map((c) => <th key={c.id}>{c.label}</th>)}</tr></thead>
                <tbody>{rows.map((r) => <tr key={r.id}>{(r.cells ?? []).map((c, i) => <td key={c.id ?? i}>{c.value}</td>)}</tr>)}</tbody>
              </table>
            </div>
          </section>
        )}
        {recommended.length > 0 && (
          <section>
            <h2 className="block-h">Що ми рекомендуємо</h2>
            <div className="rec-list">
              {recommended.map((p) => (
                <Link key={p.id} href={`/p/${p.slug}`} className="rec">
                  <span className="t"><ProductVisual title={p.title} /></span>
                  <span className="rec-body">
                    <b>{p.title}</b>
                    {p.shortAnswer && <span className="muted">{p.shortAnswer}</span>}
                    <span className={`status status-${p.source?.availability ?? 'out_of_stock'}`}>{availabilityLabel(p.source?.availability, p.leadTimeDays)}</span>
                  </span>
                  <span className="price">{formatPrice(p.source?.price)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
        {(a.faq?.length ?? 0) > 0 && (
          <section className="faq">
            <h2 className="block-h">Часті питання</h2>
            {a.faq!.map((q) => <details key={q.id}><summary>{q.question}</summary><p>{q.answer}</p></details>)}
          </section>
        )}
      </article>
      <aside className="guide-side">
        <div className="ask-panel panel sticky-side">
          <span className="eyebrow eyebrow-signal">ПІДБІР</span>
          <b>Не знайшли відповідь?</b>
          <p>Опишіть задачу, і інженер підбере прилад та аксесуари до нього.</p>
          <a href="/kontakty#inzhener" className="btn btn-signal">Запитати інженера</a>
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
          publisher: { '@type': 'Organization', name: 'Signalab', url: SITE_URL },
          ...(author ? { author: { '@type': 'Person', name: author.name, jobTitle: author.jobTitle, ...((author.sameAs ?? []).length ? { sameAs: (author.sameAs ?? []).map((s) => s.url) } : {}) } } : {}),
        }}
      />
      {faqJsonLd(a.faq) && <JsonLd data={faqJsonLd(a.faq)!} />}
    </div>
  )
}
