import type { Metadata } from 'next'
import { getSettings } from '@/lib/payload'
import { Breadcrumbs } from '@/components/Breadcrumbs'

export const revalidate = 600
export const metadata: Metadata = {
  title: 'Контакти і реквізити',
  description: 'Телефон, Viber, Telegram, email, графік роботи і реквізити магазину. Підбір приладу інженером.',
  alternates: { canonical: '/kontakty' },
}

export default async function ContactsPage() {
  const s = await getSettings()
  const tel = s.phone?.replace(/[^+\d]/g, '')
  return (
    <>
      <section className="page-top">
        <div className="wrap page-head">
          <Breadcrumbs items={[{ name: 'Контакти' }]} />
          <h1>Контакти</h1>
          <p className="lead">Відповідаємо в робочий час. Якщо не впевнені, який прилад потрібен, напишіть задачу: що міряєте, на якій частоті або яка лінія.</p>
        </div>
      </section>
      <div className="wrap section section-tight info-grid">
        <section className="form-card" id="inzhener">
          <h2>Зв’язатися</h2>
          <dl className="info-list">
            {s.phone && <><dt>Телефон</dt><dd><a className="link" href={`tel:${tel}`}>{s.phone}</a></dd></>}
            {s.viber && <><dt>Viber</dt><dd><a className="link" href={s.viber}>Написати у Viber</a></dd></>}
            {s.telegram && <><dt>Telegram</dt><dd><a className="link" href={s.telegram}>Написати в Telegram</a></dd></>}
            {s.email && <><dt>Email</dt><dd><a className="link" href={`mailto:${s.email}`}>{s.email}</a></dd></>}
            {s.workHours && <><dt>Графік</dt><dd>{s.workHours}</dd></>}
          </dl>
          <p className="muted small">Підбір приладу і перевірка сумісності безкоштовні. Напишіть модель вашого обладнання або фото роз’ємів.</p>
        </section>
        <section className="form-card">
          <h2>Реквізити</h2>
          <dl className="info-list">
            {s.legal?.name && <><dt>Продавець</dt><dd>{s.legal.name}</dd></>}
            {s.legal?.code && <><dt>ІПН / ЄДРПОУ</dt><dd className="mono">{s.legal.code}</dd></>}
            <dt>ПДВ</dt><dd>{s.legal?.vatPayer ? 'Платник ПДВ, рахунок і видаткова накладна з ПДВ' : 'Не є платником ПДВ, ціни вказані без ПДВ'}</dd>
            {s.address && <><dt>Склад</dt><dd>{s.address}</dd></>}
          </dl>
          <p className="muted small">Рахунок формується автоматично після заявки і приходить на email у PDF.</p>
        </section>
      </div>
    </>
  )
}
