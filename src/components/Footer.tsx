import Link from 'next/link'
import { getSettings } from '@/lib/payload'
import { getCatalog } from '@/lib/catalog'
import { LogoMark } from './Logo'

export async function Footer() {
  const [s, cat] = await Promise.all([getSettings(), getCatalog()])
  const tel = s.phone?.replace(/[^+\d]/g, '')
  return (
    <footer className="site-footer">
      <div className="wrap grid">
        <div className="f-about">
          <Link href="/" className="logo"><LogoMark size={26} />{s.siteName || 'Signalab'}</Link>
          <p>{s.tagline || 'Вимірювальні прилади для ВЧ, оптичних мереж та електрики. Підбір під задачу, рахунок з ПДВ, відправка Новою Поштою.'}</p>
          {s.phone && <a href={`tel:${tel}`} className="f-phone">{s.phone}</a>}
          {s.workHours && <span>{s.workHours}</span>}
        </div>
        <div>
          <h3>Каталог</h3>
          <ul>{cat.top.slice(0, 7).map((c) => <li key={c.id}><Link href={`/c/${c.slug}`}>{c.title}</Link></li>)}</ul>
        </div>
        <div>
          <h3>Покупцям</h3>
          <ul>
            <li><Link href="/dostavka-i-oplata">Доставка і оплата</Link></li>
            <li><Link href="/harantiia">Гарантія і повернення</Link></li>
            <li><Link href="/#dlia-kompanii">Для компаній і ФОП</Link></li>
            <li><Link href="/guides">Гайди з вибору</Link></li>
          </ul>
        </div>
        <div>
          <h3>Звʼязок</h3>
          <ul>
            {s.email && <li><a href={`mailto:${s.email}`}>{s.email}</a></li>}
            <li><a href="#">Viber</a></li>
            <li><a href="#">Telegram</a></li>
            {s.address && <li>{s.address}</li>}
          </ul>
        </div>
      </div>
      <div className="wrap legal">
        <span>© {new Date().getFullYear()} {s.siteName || 'Signalab'}. Ціни з ПДВ.</span>
        <span>Оплата: післяплата Новою Поштою або рахунок (IBAN)</span>
      </div>
    </footer>
  )
}
