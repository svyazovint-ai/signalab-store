import Link from 'next/link'
import { LogoMark } from './Logo'
import { getSettings } from '@/lib/payload'

export async function Header() {
  const s = await getSettings()
  return (
    <>
      <div className="topbar">
        <div className="wrap">
          <div>
            <span>Склад в Україні</span>
            <span>Відправка Новою Поштою щодня</span>
            <span>Рахунок з ПДВ для організацій</span>
          </div>
          <div>
            {s.workHours && <span>{s.workHours}</span>}
            {s.phone && (
              <span>
                <a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`}>{s.phone}</a>
              </span>
            )}
          </div>
        </div>
      </div>
      <header className="header">
        <div className="wrap">
          <Link href="/" className="logo">
            <LogoMark />
            {s.siteName || 'Signalab'}
          </Link>
          <form className="search" role="search" action="/search">
            <label htmlFor="q" className="sr-only">Пошук</label>
            <input id="q" name="q" type="search" placeholder="Пошук: модель, артикул або задача" />
            <button type="submit">Знайти</button>
          </form>
          <nav className="nav" aria-label="Головне меню">
            <Link href="/catalog">Каталог</Link>
            <Link href="/#pidbir">Підбір приладу</Link>
            <Link href="/guides">Гайди</Link>
            <Link href="/cart">Кошик</Link>
          </nav>
        </div>
      </header>
    </>
  )
}
