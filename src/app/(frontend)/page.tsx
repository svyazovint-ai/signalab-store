import Link from 'next/link'
import { getPayloadClient } from '@/lib/payload'
import { getCatalog, modelsWord, VERTICALS } from '@/lib/catalog'
import { ProductCard } from '@/components/ProductCard'

export const revalidate = 300

const tasks = [
  { href: '/c/vymiriuvachi-potuzhnosti-vch', k: 'dBm · W', title: 'Виміряти потужність передавача', hint: 'Відеолінки, керування, підсилювачі після ремонту' },
  { href: '/c/vektorni-analizatory-vna', k: 'S11 · КСХ', title: 'Налаштувати антену або фідер', hint: 'КСХ, імпеданс, втрати в кабелі і фільтрі' },
  { href: '/c/reflektometry-otdr', k: 'OTDR · нм', title: 'Знайти обрив в оптиці', hint: 'Відстань до події, загасання, зварки' },
  { href: '/c/multymetry-i-klishchi', k: 'V · A · Ω', title: 'Перевірити електрику', hint: 'Напруга, струм, ізоляція, заземлення' },
]

const steps = [
  { k: '01', title: 'Кошик і коротка форма', text: 'Без реєстрації. Імʼя, телефон, місто і відділення. Для організацій ще ЄДРПОУ.' },
  { k: '02', title: 'Рахунок PDF одразу', text: 'Рахунок з ПДВ приходить на email за хвилину, його можна відразу передати в бухгалтерію.' },
  { k: '03', title: 'Підтвердження', text: 'Менеджер перевіряє наявність, термін і, якщо треба, сумісність з вашим обладнанням.' },
  { k: '04', title: 'Відправка Новою Поштою', text: 'Товари зі складу відправляємо в день замовлення до 16:00. Оплата при отриманні або на рахунок.' },
]

/** Спектр із піком на 5.8 ГГц для екрана «приладу» в першому екрані. */
const tracePath = () => {
  const pts: string[] = []
  for (let i = 0; i <= 120; i++) {
    const x = (i / 120) * 560
    const peak = 118 * Math.exp(-((i - 74) ** 2) / 14)
    const side = 26 * Math.exp(-((i - 66) ** 2) / 6) + 22 * Math.exp(-((i - 82) ** 2) / 6)
    const noise = 7 * Math.sin(i * 1.7) * Math.cos(i * 0.63) + 4 * Math.sin(i * 3.1)
    const y = 170 - peak - side - noise
    pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  return pts.join(' ')
}

const VIcon = ({ v }: { v: string }) => (
  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="#C6FF00" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {v === 'rf' && <path d="M2 13h3l2-7 3 12 3-9 2 4h5" />}
    {v === 'fiber' && <><circle cx="11" cy="11" r="7.5" /><circle cx="11" cy="11" r="2.5" /><path d="M11 3.5v3M11 15.5v3" /></>}
    {v === 'electrical' && <path d="M12.5 2 5 12.5h5.5L9 20l8-11h-5.5z" />}
    {v === 'other' && <rect x="4" y="4" width="14" height="14" rx="2" />}
  </svg>
)

export default async function HomePage() {
  const payload = await getPayloadClient()
  const [cat, featured, guides] = await Promise.all([
    getCatalog(),
    payload.find({ collection: 'products', where: { featured: { equals: true }, _status: { equals: 'published' } }, limit: 8, depth: 1 }),
    payload.find({ collection: 'articles', where: { _status: { equals: 'published' } }, sort: '-reviewedAt', limit: 3, depth: 1 }),
  ])
  const cats = cat.top.filter((c) => c.count > 0)
  const kinds: Record<string, string> = { guide: 'Гайд', comparison: 'Порівняння', howto: 'Інструкція', review: 'Огляд' }

  return (
    <>
      <section className="panel hero-block">
        <div className="wrap hero">
          <div>
            <span className="eyebrow eyebrow-signal">ВЧ · ОПТИКА · ЕЛЕКТРИКА</span>
            <h1>Вимірювальні прилади для ВЧ, оптики та електрики</h1>
            <p className="lead">
              Вимірювачі потужності, VNA, рефлектометри OTDR, підсилювачі й антени. Реальна наявність на складі, рахунок з ПДВ
              за хвилину і відправка Новою Поштою в день замовлення.
            </p>
            <div className="actions">
              <a href="#zadacha" className="btn btn-signal">Підібрати під задачу</a>
              <Link href="/catalog" className="btn btn-line">Відкрити каталог</Link>
            </div>
            <div className="readouts">
              <div><b>{cat.inStock}</b><span>{modelsWord(cat.inStock)} на складі</span></div>
              <div><b>16:00</b><span>відправка того ж дня</span></div>
              <div><b>1 хв</b><span>рахунок з ПДВ на email</span></div>
            </div>
          </div>
          <figure className="scope" aria-label="Ілюстрація: спектр сигналу на екрані приладу">
            <div className="scope-row"><span>CH1 · SPAN 200 MHz</span><span>MKR <b>5.800 GHz</b></span></div>
            <svg viewBox="0 0 560 200" aria-hidden="true">
              <defs>
                <linearGradient id="tr-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#C6FF00" stopOpacity=".22" />
                  <stop offset="1" stopColor="#C6FF00" stopOpacity="0" />
                </linearGradient>
              </defs>
              {Array.from({ length: 11 }, (_, i) => <path key={`v${i}`} d={`M${i * 56} 0V200`} stroke="#1d2125" />)}
              {Array.from({ length: 6 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * 40}H560`} stroke="#1d2125" />)}
              <path d={`${tracePath()} L560 200 L0 200 Z`} fill="url(#tr-fill)" />
              <path d={tracePath()} fill="none" stroke="#C6FF00" strokeWidth="2" strokeLinejoin="round" />
              <path d="M345 18V200" stroke="#C6FF00" strokeDasharray="3 5" strokeOpacity=".6" />
              <rect x="352" y="14" width="96" height="22" rx="3" fill="#C6FF00" />
              <text x="400" y="29" textAnchor="middle" fontSize="12" fill="#0F1113" style={{ fontFamily: 'var(--mono)' }}>+17.4 dBm</text>
            </svg>
            <div className="scope-row"><span>RBW 100 kHz</span><span>REF 20 dBm</span><span>ATT 30 dB</span></div>
          </figure>
        </div>
        <div className="wrap" id="zadacha">
          <h2 className="tasks-title">Що потрібно зробити?</h2>
          <div className="tasks">
            {tasks.map((t) => (
              <Link key={t.title} href={t.href} className="task">
                <span className="k">{t.k}</span>
                <b>{t.title}</b>
                <span>{t.hint}</span>
                <span className="go" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="trust" aria-label="Умови">
        <div className="wrap">
          <div><b>Склад в Україні</b><span>Показуємо реальну наявність і термін</span></div>
          <div><b>Рахунок з ПДВ</b><span>PDF одразу після заявки, для ТОВ і ФОП</span></div>
          <div><b>Гарантія 12 місяців</b><span>Повернення 14 днів, сервіс в Україні</span></div>
          <div><b>Підбір інженером</b><span>Перевіримо сумісність до відправки</span></div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <div><span className="eyebrow">КАТАЛОГ</span><h2>Категорії приладів</h2></div>
          <Link href="/catalog" className="link">Весь каталог · {cat.total} {modelsWord(cat.total)}</Link>
        </div>
        <div className="bento">
          {cats.map((c, i) => (
            <Link key={c.id} href={`/c/${c.slug}`} className={`cat-tile${i === 0 ? ' wide' : ''}`}>
              <span className="ico"><VIcon v={c.vertical ?? 'other'} /></span>
              <b>{c.title}</b>
              {i === 0 && c.intro && <span className="intro">{c.intro.split('. ')[0]}.</span>}
              <span className="meta">
                <span>{VERTICALS.find((v) => v.id === (c.vertical ?? 'other'))?.short}</span>
                <span>{c.count ? `${c.count} ${modelsWord(c.count)}` : 'скоро'}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {featured.docs.length > 0 && (
        <section className="wrap section section-tight">
          <div className="section-head">
            <div><span className="eyebrow">ЧАСТО КУПУЮТЬ</span><h2>Популярні моделі</h2></div>
            <Link href="/catalog" className="link">Дивитися всі</Link>
          </div>
          <div className="pgrid">
            {featured.docs.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <section className="panel" id="dlia-kompanii">
        <div className="wrap section">
          <div className="section-head">
            <div><span className="eyebrow eyebrow-signal">ЯК ЗАМОВИТИ</span><h2>Без онлайн-оплати і зайвих дзвінків</h2></div>
            <span className="muted">Для фізосіб, ФОП і ТОВ однаково просто</span>
          </div>
          <ol className="steps">
            {steps.map((s) => <li key={s.k}><span className="k">{s.k}</span><b>{s.title}</b><span>{s.text}</span></li>)}
          </ol>
        </div>
      </section>

      {guides.docs.length > 0 && (
        <section className="wrap section">
          <div className="section-head">
            <div><span className="eyebrow">ГАЙДИ ВІД ІНЖЕНЕРА</span><h2>Розберіться до покупки</h2></div>
            <Link href="/guides" className="link">Усі гайди</Link>
          </div>
          <div className="guide-grid">
            {guides.docs.map((g) => (
              <Link key={g.id} href={`/guides/${g.slug}`} className="guide-card">
                <span className="eyebrow">{kinds[g.kind ?? 'guide']}{g.readingMinutes ? ` · ${g.readingMinutes} хв` : ''}</span>
                <b>{g.title}</b>
                <p>{g.shortAnswer.length > 150 ? `${g.shortAnswer.slice(0, 150).replace(/\s+\S*$/, '')}…` : g.shortAnswer}</p>
                {typeof g.author === 'object' && g.author && <span className="by">{g.author.name}{g.author.jobTitle ? `, ${g.author.jobTitle.toLowerCase()}` : ''}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
