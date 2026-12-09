import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/Breadcrumbs'

export const metadata: Metadata = {
  title: 'Гарантія і повернення',
  description: 'Гарантія 12 місяців на вимірювальні прилади, якщо в товарі не вказано інше. Повернення протягом 14 днів. Як оформити гарантійний випадок і повернення.',
  alternates: { canonical: '/harantiia' },
}

export default function WarrantyPage() {
  return (
    <>
      <section className="page-top">
        <div className="wrap page-head">
          <Breadcrumbs items={[{ name: 'Гарантія і повернення' }]} />
          <h1>Гарантія і повернення</h1>
          <p className="lead">Термін гарантії вказаний на картці кожного товару. Якщо прилад не підійшов, його можна повернути.</p>
        </div>
      </section>
      <div className="wrap section section-tight prose-page">
        <div className="terms">
          <div><b>Гарантія</b><span>12 місяців, якщо на картці товару не вказано інше. Звертайтесь до нас, а не до виробника.</span></div>
          <div><b>Повернення 14 днів</b><span>Товар без слідів використання, у повній комплектації. Гроші повертаємо тим самим способом.</span></div>
          <div><b>Несправність</b><span>Напишіть, що сталося, і надішліть фото або відео. Діагностику і ремонт організуємо в Україні.</span></div>
        </div>
        <h2 className="block-h">Як повернути</h2>
        <ol className="uses">
          <li>Напишіть номер заявки (SL-…) і причину</li>
          <li>Отримайте підтвердження і реквізити для відправки</li>
          <li>Надішліть товар Новою Поштою</li>
        </ol>
        <p><Link href="/kontakty" className="link">Контакти</Link> <Link href="/dostavka-i-oplata" className="link">Доставка і оплата</Link></p>
      </div>
    </>
  )
}
