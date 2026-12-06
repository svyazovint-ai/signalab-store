import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Заявку прийнято', robots: { index: false, follow: false } }

export default async function DonePage({ searchParams }: { searchParams: Promise<{ n?: string; inv?: string }> }) {
  const { n, inv } = await searchParams
  const number = n && /^SL-\d+$/.test(n) ? n : null
  const invoice = inv && inv.includes('/invoice/') ? new URL(inv, 'http://x').pathname + new URL(inv, 'http://x').search : null
  return (
    <div className="wrap section" style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start', maxWidth: 720 }}>
      <h1 style={{ fontSize: 36 }}>Дякуємо, заявку прийнято{number ? `: ${number}` : ''}</h1>
      <p className="lead">Менеджер перевірить наявність і звʼяжеться з вами найближчим часом у робочий час. Копію заявки ми надіслали на email, якщо ви його вказали.</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {invoice && <a href={invoice} className="btn btn-accent" target="_blank" rel="noopener">Завантажити рахунок PDF</a>}
        <Link href="/catalog" className="btn btn-line">Повернутися до каталогу</Link>
      </div>
    </div>
  )
}
