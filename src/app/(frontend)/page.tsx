import Link from 'next/link'
import type { Category, Product } from '@/payload-types'
import { getPayloadClient } from '@/lib/payload'
import { getCatalog, modelsWord } from '@/lib/catalog'
import { availabilityLabel, formatPrice } from '@/lib/format'
import { firstImage, mediaUrl } from '@/lib/media'
import { ProductCard, specValue } from '@/components/ProductCard'
import { ProductVisual } from '@/components/ProductVisual'
import { AddToCartButton } from '@/components/AddToCart'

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

/** «Вимірювач потужності ВЧ ALT RF Power Meter V7» → тип і модель окремо, щоб модель була крупно. */
const splitTitle = (title: string) => {
  const m = title.match(/^(.*?[а-яіїєґʼ'.)])\s+([A-Z0-9].*)$/iu)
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
  const [cat, featured, guides] = await Promise.all([
    getCatalog(),
    payload.find({ collection: 'products', where: { featured: { equals: true }, _status: { equals: 'published' } }, sort: 'createdAt', limit: 8, depth: 1 }),
    payload.find({ collection: 'articles', where: { _status: { equals: 'published' } }, sort: '-reviewedAt', limit: 3, depth: 1 }),
  ])
  const cats = cat.top.filter((c) => c.count > 0)
  const kinds: Record<string, string> = { guide: 'Гайд', comparison: 'Порівняння', howto: 'Інструкція', review: 'Огляд' }

  const inStock = (p: Product) => p.source?.availability === 'in_stock'
  const hero = featured.docs.find((p) => inStock(p) && catOf(p)?.vertical === 'rf') ?? featured.docs[0]
  const promo = featured.docs.find((p) => p !== hero && catOf(p)?.vertical === 'fiber') ?? featured.docs.find((p) => p !== hero)
  const rest = featured.docs.filter((p) => p !== hero && p !== promo)
  const heroT = hero && splitTitle(hero.title)
  const promoT = promo && splitTitle(promo.title)

  return (
    <>
      <section className="wrap home-top">
        <div className="home-intro">
          <h1>Вимірювальні прилади для ВЧ, оптики та електрики</h1>
          <p>
            <b>{cat.inStock} {modelsWord(cat.inStock)}</b> на складі в Україні · відправка в день замовлення · рахунок з ПДВ за хвилину
          </p>
        </div>

        <div className="hero-grid">
          {hero && heroT && (
            <article className="banner">
              <div className="banner-copy">
                <span className="banner-tag">Найчастіше купують для FPV і звʼязку</span>
                {heroT.kind && <span className="banner-kind">{heroT.kind}</span>}
                <h2><Link href={`/p/${hero.slug}`}>{heroT.model}</Link></h2>
                <dl className="banner-specs">
                  {labelledSpecs(hero, 4).map((s) => (
                    <div key={s.key}><dt>{s.label}</dt><dd>{s.value}</dd></div>
                  ))}
                </dl>
                <div className="banner-buy">
                  <span className="price">{formatPrice(hero.source?.price)}<small>з ПДВ</small></span>
                  <span className={`status status-${hero.source?.availability ?? 'out_of_stock'}`}>
                    {inStock(hero) ? 'Є на складі · відправимо сьогодні до 16:00' : availabilityLabel(hero.source?.availability, hero.leadTimeDays)}
                  </span>
                </div>
                <div className="banner-actions">
                  <AddToCartButton id={hero.id} className="btn btn-signal" disabled={!hero.source?.price} />
                  <Link href={`/p/${hero.slug}`} className="btn btn-line">Детальніше</Link>
                </div>
              </div>
              <Link href={`/p/${hero.slug}`} className="banner-visual" tabIndex={-1} aria-hidden="true">
                <Pic p={hero} tone="dark" label="+17.4" crop />
              </Link>
            </article>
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
            <Link href="/#dlia-kompanii" className="promo promo-signal">
              <span className="promo-copy">
                <span className="eyebrow">Для ТОВ і ФОП</span>
                <b>Рахунок з ПДВ за хвилину</b>
                <span>Додайте товари в кошик і вкажіть ЄДРПОУ. PDF прийде на email, оплата на рахунок.</span>
                <span className="promo-go">Як це працює →</span>
              </span>
            </Link>
          </div>
        </div>

        <nav className="cat-row" aria-label="Категорії">
          {cats.map((c) => (
            <Link key={c.id} href={`/c/${c.slug}`} className="cat-pic">
              <span className="pic"><ProductVisual title={c.title} fit="slice" /></span>
              <b>{c.title}</b>
              <span className="n">{c.count} {modelsWord(c.count)}</span>
            </Link>
          ))}
          <Link href="/catalog" className="cat-pic cat-all">
            <span className="pic" aria-hidden="true">→</span>
            <b>Весь каталог</b>
            <span className="n">{cat.total} {modelsWord(cat.total)}</span>
          </Link>
        </nav>
      </section>

      <section className="trust" aria-label="Умови">
        <div className="wrap">
          <div><b>Склад в Україні</b><span>Показуємо реальну наявність і термін</span></div>
          <div><b>Рахунок з ПДВ</b><span>PDF одразу після заявки, для ТОВ і ФОП</span></div>
          <div><b>Гарантія 12 місяців</b><span>Повернення 14 днів, сервіс в Україні</span></div>
          <div><b>Підбір інженером</b><span>Перевіримо сумісність до відправки</span></div>
        </div>
      </section>

      {rest.length > 0 && (
        <section className="wrap section section-tight">
          <div className="section-head">
            <div><span className="eyebrow">ЧАСТО КУПУЮТЬ</span><h2>Популярні моделі</h2></div>
            <Link href="/catalog" className="link">Весь каталог</Link>
          </div>
          <div className="pgrid">
            {[...rest, ...featured.docs.filter((p) => !rest.includes(p))].slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <section className="wrap section section-tight" id="zadacha">
        <div className="section-head">
          <div><span className="eyebrow">ПІДБІР ЗА ЗАДАЧЕЮ</span><h2>Що потрібно зробити?</h2></div>
          <Link href="/guides" className="link">Гайди з вибору</Link>
        </div>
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
      </section>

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
                {typeof g.author === 'object' && g.author && <span className="by">{g.author.name}{g.author.jobTitle ? `, ${g.author.jobTitle.charAt(0).toLowerCase() + g.author.jobTitle.slice(1)}` : ''}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
