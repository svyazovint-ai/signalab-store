import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/Breadcrumbs'

export const metadata: Metadata = {
  title: 'Доставка і оплата',
  description: 'Відправка Новою Поштою в день замовлення до 16:00. Оплата при отриманні або безготівковий рахунок.',
  alternates: { canonical: '/dostavka-i-oplata' },
}

export default function DeliveryPage() {
  return (
    <>
      <section className="page-top">
        <div className="wrap page-head">
          <Breadcrumbs items={[{ name: 'Доставка і оплата' }]} />
          <h1>Доставка і оплата</h1>
          <p className="lead">Онлайн-оплати картою на сайті немає. Спершу ми підтверджуємо наявність і термін, потім ви платите так, як зручно.</p>
        </div>
      </section>
      <div className="wrap section section-tight prose-page">
        <h2 className="block-h">Доставка</h2>
        <div className="terms">
          <div><b>Нова Пошта</b><span>Відділення, поштомат або курʼєр по всій Україні. Вартість за тарифами перевізника.</span></div>
          <div><b>Відправка в день замовлення</b><span>Для товарів зі складу, якщо заявку підтверджено до 16:00 у робочий день.</span></div>
          <div><b>Під замовлення</b><span>Термін вказаний на картці товару. Точну дату підтверджує менеджер до оплати.</span></div>
        </div>
        <h2 className="block-h">Оплата</h2>
        <div className="terms">
          <div><b>Післяплата</b><span>Оплата у відділенні Нової Пошти після огляду. Комісія за грошовий переказ за тарифами НП.</span></div>
          <div><b>Рахунок для ТОВ і ФОП</b><span>Безготівково, ціни без ПДВ. Рахунок у PDF приходить на email одразу після заявки.</span></div>
          <div><b>Оплата на IBAN</b><span>Для фізичних осіб, за тим самим рахунком. Відправляємо після надходження оплати.</span></div>
        </div>
        <h2 className="block-h">Документи для бухгалтерії</h2>
        <ul className="uses">
          <li>Рахунок на оплату (без ПДВ)</li>
          <li>Видаткова накладна</li>
          <li>Гарантійний талон, якщо його надає виробник</li>
        </ul>
        <p><Link href="/harantiia" className="link">Гарантія і повернення</Link> · <Link href="/kontakty" className="link">Контакти і реквізити</Link></p>
      </div>
    </>
  )
}
