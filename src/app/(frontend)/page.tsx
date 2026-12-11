import Link from 'next/link'
import type { Category, Product } from '@/payload-types'
import { getPayloadClient } from '@/lib/payload'
import { getCatalog, modelsWord, VERTICALS } from '@/lib/catalog'

/** «розділ», «розділи», «розділів» за числом. */
const sectionsWord = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? 'розділ' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'розділи' : 'розділів')
import { availabilityLabel, formatPrice } from '@/lib/format'
import { firstImage, mediaUrl } from '@/lib/media'
import { ProductCard, specValue } from '@/components/ProductCard'
import { ProductVisual } from '@/components/ProductVisual'
import { HeroCarousel } from '@/components/HeroCarousel'
import { AddToCartButton } from '@/components/AddToCart'

export const revalidate = 300
export const metadata = { alternates: { canonical: '/' } }

const tasks = [
  { href: '/c/vymiriuvachi-potuzhnosti-vch', k: 'dBm / W', title: 'Виміряти потужність передавача', hint: 'Відеолінки, керування, підсилювачі після ремонту' },
  { href: '/c/vektorni-analizatory-vna', k: 'S11 / КСХ', title: 'Налаштувати антену або фідер', hint: 'КСХ, імпеданс, втрати в кабелі і фільтрі' },
  { href: '/c/reflektometry-otdr', k: 'OTDR / нм', title: 'Знайти обрив в оптиці', hint: 'Відстань до події, загасання, зварки' },
  { href: '/c/analizatory-spektru', k: 'МГц / dBm', title: 'Знайти заваду в ефірі', hint: 'Зайняті канали, гармоніки, джерело сигналу' },
  { href: '/c/teplovizory', k: '°C / щит', title: 'Знайти перегрів у щиті', hint: 'Контакти, автомати, кабелі під навантаженням' },
  { href: '/c/mehaommetry-i-testery-izoliatsii', k: 'МОм / кВ', title: 'Перевірити ізоляцію кабелю', hint: 'Приймання лінії, двигуни, проводка після ремонту' },
  { href: '/c/strumovymiriuvalni-klishchi', k: 'A / DC', title: 'Виміряти струм без розриву', hint: 'Сонячні станції, акумулятори, двигуни' },
  { href: '/c/ostsylohrafy', k: 'МГц / В', title: 'Подивитися форму сигналу', hint: 'Пульсації, ШІМ, датчики, ремонт електроніки' },
]

const steps = [
  { k: '01', title: 'Кошик і коротка форма', text: 'Без реєстрації. Ім’я, телефон, місто і відділення. Для організацій ще ЄДРПОУ.' },
  { k: '02', title: 'Рахунок PDF одразу', text: 'Рахунок на оплату приходить на email за хвилину, його можна відразу передати в бухгалтерію.' },
  { k: '03', title: 'Підтвердження', text: 'Менеджер перевіряє наявність, термін і, якщо треба, сумісність з вашим обладнанням.' },
  { k: '04', title: 'Відправка Новою Поштою', text: 'Товари зі складу відправляємо в день замовлення до 16:00. Оплата при отриманні або на рахунок.' },
]

/** «Вимірювач потужності ВЧ ALT RF Power Meter V7» → тип і модель окремо, щоб модель була крупно. */
const splitTitle = (title: string) => {
  const m = title.match(/^(.*?[а-яіїєґ’'.)])\s+([A-Z0-9].*)$/iu)
  return m ? { kind: m[1], model: m[2] } : { kind: '', model: title }
}

const catOf = (p: Product) => (typeof p.category === 'object' ? (p.category as Category) : null)

/** Ключові характеристики з підписами з категорії: «Діапазон · 1 МГц–8 ГГц». */
const labelledSpecs = (p: Product, n: number) => {
  const defs = catOf(p)?.specFields ?? []
  return (p.specs ?? [])
    .map((s) => {
      const d = defs.find((f) => f.key === s.key)
      return d ? { key: s.key, label: d.label, value: specValue({ valueText: s.valueText, unit: d.unit }) } : null
    })
    .filter((x): x is { key: string; label: string; value: string } => !!x && !!x.value)
    .slice(0, n)
}

function Pic({ p, tone, label, fit, crop }: { p: Product; tone?: 'light' | 'dark'; label?: string; fit?: 'meet' | 'slice'; crop?: boolean }) {
  const src = mediaUrl(firstImage(p.images), 'card')
  return src ? <img src={src} alt="" /> : <ProductVisual title={p.title} tone={tone} label={label} fit={fit} crop={crop} />
}

export default async function HomePage() {
  const payload = await getPayloadClient()
  const [cat, featured, fresh, guides] = await Promise.all([
    getCatalog(),
    payload.find({ collection: 'products', where: { featured: { equals: true }, _status: { equals: 'published' } }, sort: 'createdAt', limit: 12, depth: 1 }),
    payload.find({ collection: 'products', where: { _status: { equals: 'published' }, 'source.availability': { equals: 'in_stock' } }, sort: '-updatedAt', limit: 8, depth: 1 }),
    payload.find({ collection: 'articles', where: { _status: { equals: 'published' } }, sort: '-reviewedAt', limit: 3, depth: 1 }),
  ])
  const cats = cat.top.filter((c) => c.count > 0)
  const kinds: Record<string, string> = { guide: 'Гайд', comparison: 'Порівняння', howto: 'Інструкція', review: 'Огляд' }

  const inStock = (p: Product) => p.source?.availability === 'in_stock'
  const hero = featured.docs.find((p) => inStock(p) && catOf(p)?.vertical === 'rf') ?? featured.docs[0]
  // Промо праворуч: лише товар у наявності, бажано з оптики.
  const promo = featured.docs.find((p) => p !== hero && inStock(p) && catOf(p)?.vertical === 'fiber') ?? featured.docs.find((p) => p !== hero && inStock(p))
  // Банери каруселі: перший — головний ВЧ-товар, далі товари з інших категорій у наявності.
  // Спершу по одному товару з кожного напряму (ВЧ, електрика, лабораторія), потім решта.
  const pool = [hero, ...featured.docs.filter((p) => p !== hero && p !== promo && inStock(p))]
    .filter((p, n, a): p is Product => !!p && a.findIndex((x) => catOf(x)?.id === catOf(p)?.id) === n)
  const seenV = new Set<string>()
  const firstOfV = pool.filter((p) => { const v = catOf(p)?.vertical ?? 'other'; return seenV.has(v) ? false : (seenV.add(v), true) })
  const slides = [...firstOfV, ...pool.filter((p) => !firstOfV.includes(p))].slice(0, 4)
  const shown = new Set([...slides.map((p) => p.id), promo?.id])
  const popular = [...featured.docs, ...fresh.docs].filter((p) => !shown.has(p.id) && (shown.add(p.id), true)).slice(0, 4)
  const promoT = promo && splitTitle(promo.title)

  return (
    <>
      <section className="wrap home-top">
        <div className="home-intro">
          <h1>Вимірювальні прилади для ВЧ, оптики та електрики</h1>
          <p>
            <b>{cat.inStock} {modelsWord(cat.inStock)}</b> на складі в Україні. Відправка в день замовлення, рахунок для ТОВ і ФОП за хвилину.
          </p>
        </div>

        <div className="hero-grid">
          {slides.length > 0 && (
            <HeroCarousel count={slides.length} label="Популярні прилади">
              {slides.map((p, n) => {
                const t = splitTitle(p.title)
                return (
                  <article className="banner" key={p.id} aria-roledescription="банер" aria-label={`${n + 1} з ${slides.length}`}>
                    <div className="banner-copy">
                      <span className="banner-tag">{n === 0 ? 'Найчастіше купують для FPV і зв’язку' : catOf(p)?.title}</span>
                      {t.kind && <span className="banner-kind">{t.kind}</span>}
                      {n === 0 ? <h2><Link href={`/p/${p.slug}`}>{t.model}</Link></h2> : <p className="h2"><Link href={`/p/${p.slug}`}>{t.model}</Link></p>}
                      <dl className="banner-specs">
                        {labelledSpecs(p, 2).map((s) => (
                          <div key={s.key}><dt>{s.label}</dt><dd>{s.value}</dd></div>
                        ))}
                      </dl>
                      <div className="banner-buy">
                        <span className="price">{formatPrice(p.source?.price)}</span>
                        <span className={`status status-${p.source?.availability ?? 'out_of_stock'}`}>
                          {inStock(p) ? 'Є на складі, відправимо сьогодні до 16:00' : availabilityLabel(p.source?.availability, p.leadTimeDays)}
                        </span>
                      </div>
                      <div className="banner-actions">
                        <AddToCartButton id={p.id} className="btn btn-signal" disabled={!p.source?.price} />
                        <Link href={`/p/${p.slug}`} className="btn btn-line">Усі характеристики</Link>
                      </div>
                    </div>
                    <Link href={`/p/${p.slug}`} className="banner-visual" tabIndex={-1} aria-hidden="true">
                      <Pic p={p} tone="dark" label="+17.4" crop />
                    </Link>
                  </article>
                )
              })}
            </HeroCarousel>
          )}

          <div className="promo-stack">
            {promo && promoT && (
              <Link href={`/p/${promo.slug}`} className="promo">
                <span className="promo-copy">
                  <span className="eyebrow">{catOf(promo)?.vertical === 'fiber' ? 'Для ВОЛЗ і провайдерів' : 'Також купують'}</span>
                  <b>{promoT.kind ? `${promoT.kind} ${promoT.model}` : promoT.model}</b>
                  <span className="price">{formatPrice(promo.source?.price)}</span>
                  <span className={`status status-${promo.source?.availability ?? 'out_of_stock'}`}>{availabilityLabel(promo.source?.availability, promo.leadTimeDays)}</span>
                </span>
                <span className="promo-pic"><Pic p={promo} fit="slice" /></span>
              </Link>
            )}
            <Link href="/#dlia-kompanii" className="promo promo-invoice">
              <span className="promo-copy">
                <span className="eyebrow">Для ТОВ і ФОП</span>
                <b>Рахунок для ТОВ і ФОП за хвилину</b>
                <span className="promo-text">Вкажіть ЄДРПОУ в заявці, PDF прийде на email.</span>
                <span className="promo-go">Як це працює</span>
              </span>
              <span className="promo-pic" aria-hidden="true">
                <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" style={{ width: '100%', height: '100%' }}>
                  <rect width="200" height="200" style={{ fill: 'var(--bg)' }} />
                  <ellipse cx="104" cy="182" rx="62" ry="7" fill="#000" opacity=".1" />
                  <g transform="rotate(-6 100 100)">
                    <rect x="52" y="30" width="104" height="140" rx="6" fill="#fff" stroke="#deded8" />
                    <rect x="64" y="44" width="34" height="16" rx="3" fill="#0f1113" />
                    <text x="81" y="56" textAnchor="middle" fontSize="10" fill="var(--pv-sig, #c8f031)" style={{ fontFamily: 'var(--mono)' }}>PDF</text>
                    {[72, 84, 96].map((y) => <rect key={y} x="64" y={y} width={y === 96 ? 50 : 80} height="5" rx="2" fill="#e4e4de" />)}
                    <path d="M64 114H144M64 130H144" stroke="#deded8" />
                    <text x="64" y="125" fontSize="9" fill="#5b6066" style={{ fontFamily: 'var(--mono)' }}>Без ПДВ</text>
                    <rect x="98" y="138" width="46" height="18" rx="3" style={{ fill: 'var(--signal)' }} />
                    <text x="121" y="151" textAnchor="middle" fontSize="10" style={{ fill: 'var(--on-signal)', fontFamily: 'var(--mono)' }}>5 350 ₴</text>
                  </g>
                </svg>
              </span>
            </Link>
          </div>
        </div>

        <nav className="cat-groups" aria-label="Категорії">
          {VERTICALS.map((v) => {
            const list = cats.filter((c) => (c.vertical ?? 'other') === v.id)
            if (!list.length) return null
            return (
              <div key={v.id} className="cat-group">
                <Link href={`/catalog#${v.id}`} className="cat-group-h">{v.title}<span>{list.reduce((n, c) => n + c.count, 0)}</span></Link>
                <ul>
                  {list.map((c) => (
                    <li key={c.id}>
                      <Link href={`/c/${c.slug}`}>
                        <span className="pic"><ProductVisual title={c.title} fit="slice" crop /></span>
                        <b>{c.title}</b>
                        <span className="n">{c.count}</span>
                      </Link>
                    </li>
                  ))}
                  {list.length > 6 && <li className="cat-more"><Link href={`/catalog#${v.id}`}>Усі {list.length} {sectionsWord(list.length)} →</Link></li>}
                </ul>
              </div>
            )
          })}
        </nav>
      </section>

      <section className="trust" aria-label="Умови">
        <div className="wrap">
          <div><b>Склад в Україні</b><span>Показуємо реальну наявність і термін</span></div>
          <div><b>Рахунок для ТОВ і ФОП</b><span>PDF одразу після заявки, оплата на IBAN</span></div>
          <div><b>Гарантія 12 місяців</b><span>Повернення 14 днів, сервіс в Україні</span></div>
          <div><b>Підбір інженером</b><span>Перевіримо сумісність до відправки</span></div>
        </div>
      </section>

      {popular.length > 0 && (
        <section className="wrap section section-tight">
          <div className="section-head">
            <div><span className="eyebrow">Часто купують</span><h2>Популярні моделі</h2></div>
            <Link href="/catalog" className="link">Весь каталог</Link>
          </div>
          <div className="pgrid">
            {popular.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <section className="wrap section section-tight" id="zadacha">
        <div className="section-head">
          <div><span className="eyebrow">Підбір за задачею</span><h2>Що потрібно зробити?</h2></div>
          <Link href="/guides" className="link">Гайди з вибору</Link>
        </div>
        <div className="tasks">
          {tasks.map((t) => (
            <Link key={t.title} href={t.href} className="task">
              <span className="k">{t.k}</span>
              <b>{t.title}</b>
              <span>{t.hint}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="panel" id="dlia-kompanii">
        <div className="wrap section">
          <div className="section-head">
            <div><span className="eyebrow eyebrow-signal">Як замовити</span><h2>Без реєстрації і передоплати</h2></div>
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
            <div><span className="eyebrow">Гайди від інженера</span><h2>Розберіться до покупки</h2></div>
            <Link href="/guides" className="link">Усі гайди</Link>
          </div>
          <div className="guide-grid">
            {guides.docs.map((g) => (
              <Link key={g.id} href={`/guides/${g.slug}`} className="guide-card">
                <span className="eyebrow">{kinds[g.kind ?? 'guide']}{g.readingMinutes ? `, ${g.readingMinutes} хв` : ''}</span>
                <b>{g.title}</b>
                <p>{g.shortAnswer.length > 150 ? `${g.shortAnswer.slice(0, 150).replace(/\s+\S*$/, '')}…` : g.shortAnswer}</p>
                {typeof g.author === 'object' && g.author && <span className="by">{g.author.name}{g.author.jobTitle ? `, ${g.author.jobTitle.charAt(0).toLowerCase() + g.author.jobTitle.slice(1)}` : ''}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
