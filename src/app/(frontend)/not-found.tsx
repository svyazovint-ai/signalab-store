import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="wrap section" style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
      <h1 style={{ fontSize: 36 }}>Сторінку не знайдено</h1>
      <p className="lead">Можливо, товар перейменували або його більше немає. Спробуйте пошук або каталог.</p>
      <Link href="/catalog" className="btn btn-dark">Перейти в каталог</Link>
    </div>
  )
}
