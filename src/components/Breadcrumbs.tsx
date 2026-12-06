import Link from 'next/link'
import { JsonLd } from './JsonLd'
import { SITE_URL } from '@/lib/payload'

export type Crumb = { name: string; href?: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ name: 'Головна', href: '/' }, ...items]
  return (
    <>
      <nav aria-label="Навігація" className="crumbs">
        {all.map((c, i) => (
          <span key={i} style={{ display: 'contents' }}>
            {i > 0 && <span aria-hidden="true">/</span>}
            {c.href && i < all.length - 1 ? <Link href={c.href}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
          </span>
        ))}
      </nav>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: all.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: c.name,
            ...(c.href ? { item: `${SITE_URL}${c.href}` } : {}),
          })),
        }}
      />
    </>
  )
}
