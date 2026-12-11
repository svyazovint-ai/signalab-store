import Link from 'next/link'
import { Logo } from './Logo'
import { CartCount } from './CartCount'
import { getSettings } from '@/lib/payload'
import { getCatalog, VERTICALS } from '@/lib/catalog'

export const TASKS = [
  { href: '/c/vymiriuvachi-potuzhnosti-vch', label: 'Для FPV і дронів' },
  { href: '/c/vektorni-analizatory-vna', label: 'Налаштування антен' },
  { href: '/c/reflektometry-otdr', label: 'Для ВОЛЗ і провайдерів' },
  { href: '/c/multymetry', label: 'Для електриків' },
  { href: '/guides', label: 'Гайди з вибору' },
  { href: '/#dlia-kompanii', label: 'Для ТОВ і ФОП' },
]

export async function Header() {
  const [s, cat] = await Promise.all([getSettings(), getCatalog()])
  const tel = s.phone?.replace(/[^+\d]/g, '')
  return (
    <>
      <header className="site-header">
        <div className="wrap">
          <Link href="/" className="logo" aria-label={`${s.siteName || 'Signalab'}, на головну`}><Logo height={30} name={s.siteName || 'Signalab'} /></Link>
          <details className="catalog-menu">
            <summary className="btn btn-sm catalog-btn">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.8" /></svg>
              Каталог
            </summary>
            <div className="mega">
              {VERTICALS.map((v) => {
                const list = cat.top.filter((c) => c.count > 0 && (c.vertical ?? 'other') === v.id)
                if (!list.length) return null
                return (
                  <div key={v.id}>
                    <h3>{v.title}</h3>
                    <ul>
                      {list.map((c) => (
                        <li key={c.id}><a href={`/c/${c.slug}`}>{c.title}<span>{c.count}</span></a></li>
                      ))}
                    </ul>
                  </div>
                )
              })}
              <div className="mega-foot">
                <span>{cat.inStock} з {cat.total} моделей на складі зараз</span>
                <a href="/catalog" className="link">Весь каталог</a>
              </div>
            </div>
          </details>
          <form className="search" role="search" action="/search">
            <label htmlFor="q" className="sr-only">Пошук</label>
            <input id="q" name="q" type="search" placeholder="Модель, артикул або задача" />
            <button type="submit" aria-label="Знайти">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="7.5" cy="7.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 12l4.5 4.5" stroke="currentColor" strokeWidth="1.8" /></svg>
            </button>
          </form>
          <nav className="head-links" aria-label="Сервіс">
            {s.phone && (
              <a href={`tel:${tel}`} className="head-contact hide-sm">
                <b>{s.phone}</b>
                <span>{s.workHours || 'Інженер на зв’язку'}</span>
              </a>
            )}
            {s.phone && <a href={`tel:${tel}`} className="head-phone" aria-label={`Подзвонити ${s.phone}`}><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4.5 1.8 7 4.6 5.6 6.7a10 10 0 0 0 5.7 5.7l2.1-1.4 2.8 2.5-1.5 2.6C9 16.3 1.7 9 1.9 3.3z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg></a>}
            <Link href="/cart" className="cart-link" aria-label="Кошик">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M1.5 2h2.2l2 9.5h8.6l1.7-6.8H5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><circle cx="7" cy="15" r="1.3" fill="currentColor" /><circle cx="13.5" cy="15" r="1.3" fill="currentColor" /></svg>
              <span className="hide-sm">Кошик</span><CartCount />
            </Link>
          </nav>
        </div>
      </header>
      <nav className="tasks-nav panel" aria-label="Підбір за задачею">
        <div className="wrap">
          <div className="tasks-links">{TASKS.map((t) => <Link key={t.href} href={t.href}>{t.label}</Link>)}</div>
          <div className="svc-links">
            <span className="ship-dot">Відправка сьогодні до 16:00</span>
            <Link href="/dostavka-i-oplata">Доставка і оплата</Link>
          </div>
        </div>
      </nav>
    </>
  )
}
