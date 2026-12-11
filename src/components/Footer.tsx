import Link from 'next/link'
import { getSettings } from '@/lib/payload'
import { getCatalog, VERTICALS } from '@/lib/catalog'
import { Logo } from './Logo'
import { Social } from './Social'

export async function Footer() {
  const [s, cat] = await Promise.all([getSettings(), getCatalog()])
  const tel = s.phone?.replace(/[^+\d]/g, '')
  return (
    <footer className="site-footer">
      <div className="wrap grid">
        <div className="f-about">
          <Link href="/" className="logo" aria-label={`${s.siteName || 'Signalab'}, на головну`}><Logo height={28} name={s.siteName || 'Signalab'} /></Link>
          <p>{s.tagline || 'Вимірювальні прилади для ВЧ, оптичних мереж та електрики. Підбір під задачу, рахунок для ТОВ і ФОП, відправка Новою Поштою.'}</p>
          {s.phone && <a href={`tel:${tel}`} className="f-phone">{s.phone}</a>}
          {s.workHours && <span>{s.workHours}</span>}
          <Social s={s} />
        </div>
        <div>
          <h2 className="foot-h">Каталог</h2>
          <ul>
            {VERTICALS.filter((v) => cat.top.some((c) => c.count > 0 && (c.vertical ?? 'other') === v.id)).map((v) => <li key={v.id}><Link href={`/catalog#${v.id}`}>{v.title}</Link></li>)}
            <li><Link href="/catalog">Усі категорії</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="foot-h">Покупцям</h2>
          <ul>
            <li><Link href="/dostavka-i-oplata">Доставка і оплата</Link></li>
            <li><Link href="/harantiia">Гарантія і повернення</Link></li>
            <li><Link href="/#dlia-kompanii">Для компаній і ФОП</Link></li>
            <li><Link href="/guides">Гайди з вибору</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="foot-h">Зв’язок</h2>
          <ul>
            {s.email && <li><a href={`mailto:${s.email}`}>{s.email}</a></li>}
            {s.viber && <li><a href={s.viber}>Viber</a></li>}
            {s.telegram && <li><a href={s.telegram}>Telegram</a></li>}
            <li><Link href="/kontakty">Контакти</Link></li>
            <li><Link href="/prodavets">Продавець і реквізити</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap legal">
        <span>© {new Date().getFullYear()} {s.siteName || 'Signalab'}. Ціни без ПДВ. <Link href="/prodavets">Продавець і реквізити</Link></span>
        <span>Оплата: післяплата Новою Поштою або рахунок (IBAN)</span>
      </div>
    </footer>
  )
}
