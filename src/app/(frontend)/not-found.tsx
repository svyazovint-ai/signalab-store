import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Сторінку не знайдено', robots: { index: false } }

export default function NotFound() {
  return (
    <div className="wrap section done">
      <span className="eyebrow">ПОМИЛКА 404</span>
      <h1>Сторінку не знайдено</h1>
      <p className="lead">Можливо, товар перейменували або його більше немає. Спробуйте пошук за моделлю або каталог.</p>
      <div className="actions"><Link href="/catalog" className="btn btn-ink">Перейти в каталог</Link></div>
    </div>
  )
}
