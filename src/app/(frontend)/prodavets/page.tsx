import type { Metadata } from 'next'
import { getSettings } from '@/lib/payload'
import { Breadcrumbs } from '@/components/Breadcrumbs'

export const revalidate = 600

/**
 * Дані продавця за ст. 7 Закону «Про електронну комерцію».
 * Це єдине публічне місце з ПІБ ФОП і РНОКПП (крім PDF-рахунку): не в шапці, не у футері, не в schema.org.
 * Сторінка доступна з футера, але не індексується, щоб реквізити не ставали частиною образу бренду в пошуку.
 */
export const metadata: Metadata = {
  title: 'Продавець і реквізити',
  description: 'Інформація про продавця інтернет-магазину відповідно до Закону України «Про електронну комерцію».',
  alternates: { canonical: '/prodavets' },
  robots: { index: false, follow: true },
}

export default async function SellerPage() {
  const s = await getSettings()
  const l = s.legal ?? {}
  return (
    <>
      <section className="page-top">
        <div className="wrap page-head">
          <Breadcrumbs items={[{ name: 'Продавець і реквізити' }]} />
          <h1>Продавець і реквізити</h1>
          <p className="lead">Інформація про продавця відповідно до статті 7 Закону України «Про електронну комерцію».</p>
        </div>
      </section>
      <div className="wrap section section-tight" data-nosnippet>
        <section className="form-card">
          <dl className="info-list">
            <dt>Продавець</dt><dd>{l.name || 'Уточнюється'}</dd>
            {l.code && <><dt>РНОКПП / ЄДРПОУ</dt><dd className="mono">{l.code}</dd></>}
            {l.registrationPlace && <><dt>Місце реєстрації</dt><dd>{l.registrationPlace}</dd></>}
            {s.email && <><dt>Email</dt><dd><a className="link" href={`mailto:${s.email}`}>{s.email}</a></dd></>}
            <dt>Інтернет-магазин</dt><dd>{s.siteName || 'Signalab'}</dd>
            <dt>ПДВ</dt><dd>{l.vatPayer ? 'Платник ПДВ, ціни вказані з ПДВ' : 'Не є платником ПДВ, ціни вказані без ПДВ'}</dd>
            <dt>Доставка</dt><dd>Вартість доставки — за тарифами Нової Пошти, вказується під час оформлення.</dd>
          </dl>
        </section>
      </div>
    </>
  )
}
