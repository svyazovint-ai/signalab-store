import Link from 'next/link'
import { getPayloadClient } from '@/lib/payload'
import { ProductCard } from '@/components/ProductCard'

export const revalidate = 300

const tasks = [
  { href: '/catalog#rf', title: 'Потужність ВЧ-сигналу', hint: 'передавачі, відеолінки, підсилювачі', code: 'dBm / W' },
  { href: '/catalog#rf', title: 'КСХ і параметри антени', hint: 'налаштування антен, фідерів, фільтрів', code: 'S11 / S21' },
  { href: '/catalog#fiber', title: 'Оптичну лінію', hint: 'пошук обриву, загасання, зварки', code: 'OTDR' },
  { href: '/catalog#rf', title: 'Підсилити або відфільтрувати сигнал', hint: 'підсилювачі, фільтри, антени', code: 'dB' },
  { href: '/catalog#electrical', title: 'Електричні параметри', hint: 'напруга, струм, опір ізоляції', code: 'V / A / Ω' },
]

const steps = [
  { n: '01', title: 'Кошик і заявка', text: 'Оберіть товари і заповніть коротку форму: фізособа або організація з ЄДРПОУ.' },
  { n: '02', title: 'Рахунок PDF', text: 'Одразу отримаєте на email рахунок або комерційну пропозицію.' },
  { n: '03', title: 'Підтвердження', text: 'Менеджер перевіряє наявність і термін, звʼязується з вами.' },
  { n: '04', title: 'Нова Пошта', text: 'Відправляємо в день підтвердження для товарів зі складу.' },
]

const verticalTag: Record<string, string> = { rf: 'ВЧ', fiber: 'Оптика', electrical: 'Електрика', other: 'Інше' }

export default async function HomePage() {
  const payload = await getPayloadClient()
  const [cats, featured, guides] = await Promise.all([
    payload.find({ collection: 'categories', where: { parent: { exists: false } }, sort: 'sortOrder', limit: 8, depth: 0 }),
    payload.find({ collection: 'products', where: { featured: { equals: true }, _status: { equals: 'published' } }, limit: 4, depth: 1 }),
    payload.find({ collection: 'articles', where: { _status: { equals: 'published' } }, sort: '-reviewedAt', limit: 3, depth: 1 }),
  ])

  return (
    <>
      <section className="wrap" style={{ paddingBlock: '56px 48px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))', gap: 40, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <span className="mono" style={{ fontSize: 13, color: 'var(--accent-ink)', letterSpacing: '0.04em' }}>ВЧ · ОПТИКА · ЕЛЕКТРИКА</span>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 48px)', lineHeight: 1.08 }}>Вимірювальні прилади з поясненням, що саме вам підійде</h1>
          <p style={{ fontSize: 18, lineHeight: 1.55, color: 'var(--ink-2)', maxWidth: 560 }}>
            Вимірювачі потужності ВЧ, векторні аналізатори, рефлектометри OTDR, підсилювачі й антени. Допоможемо обрати модель під задачу,
            виставимо рахунок з ПДВ і відправимо Новою Поштою.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <a href="#pidbir" className="btn btn-accent">Підібрати прилад</a>
            <Link href="/catalog" className="btn btn-line">Перейти в каталог</Link>
          </div>
        </div>
        <div id="pidbir" className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: 22 }}>Що потрібно виміряти?</h2>
          {tasks.map((t) => (
            <Link key={t.title} href={t.href} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, minHeight: 64, padding: '12px 16px', borderRadius: 10 }}>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <b>{t.title}</b>
                <span style={{ fontSize: 14, color: 'var(--muted)' }}>{t.hint}</span>
              </span>
              <span className="mono" style={{ fontSize: 13, color: 'var(--muted)' }}>{t.code}</span>
            </Link>
          ))}
        </div>
      </section>

      {cats.docs.length > 0 && (
        <section className="wrap" style={{ paddingBottom: 56 }}>
          <div className="section-head"><h2>Каталог</h2><Link href="/catalog" className="link-accent">Усі категорії</Link></div>
          <div className="grid">
            {cats.docs.map((c) => (
              <Link key={c.id} href={`/c/${c.slug}`} className="card tile">
                <span className="tag">{verticalTag[c.vertical ?? 'other']}</span>
                <b>{c.title}</b>
                {c.intro && <span>{c.intro.split('. ')[0]}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {featured.docs.length > 0 && (
        <section className="band section">
          <div className="wrap">
            <div className="section-head"><h2>Часто купують</h2><Link href="/catalog" className="link-accent">Дивитися всі</Link></div>
            <div className="grid" style={{ gap: 20 }}>
              {featured.docs.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {guides.docs.length > 0 && (
        <section className="wrap section">
          <div className="section-head"><h2>Гайди від інженера</h2><Link href="/guides" className="link-accent">Усі гайди</Link></div>
          <div className="grid" style={{ ['--min' as string]: '340px', gap: 20 }}>
            {guides.docs.map((g) => (
              <Link key={g.id} href={`/guides/${g.slug}`} className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <b style={{ fontSize: 20, lineHeight: 1.3 }}>{g.title}</b>
                <span style={{ fontSize: 15, color: 'var(--ink-2)' }}>{g.shortAnswer.slice(0, 160)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="dark">
        <div className="wrap section" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <h2 style={{ fontSize: 30 }}>Як замовити</h2>
          <ol className="grid" style={{ ['--min' as string]: '250px', gap: 20, listStyle: 'none', padding: 0, margin: 0 }}>
            {steps.map((s) => (
              <li key={s.n} style={{ borderTop: '2px solid #ff6a2b', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span className="mono" style={{ fontSize: 13, color: '#ff8a55' }}>{s.n}</span>
                <b style={{ fontSize: 18, color: '#fff' }}>{s.title}</b>
                <span style={{ fontSize: 15, color: '#c3ccd3' }}>{s.text}</span>
              </li>
            ))}
          </ol>
          <p style={{ fontSize: 15, color: '#c3ccd3' }}>Оплата: накладений платіж або безготівковий рахунок. Онлайн-оплати на сайті немає: спершу ми підтверджуємо наявність і термін.</p>
        </div>
      </section>
    </>
  )
}
