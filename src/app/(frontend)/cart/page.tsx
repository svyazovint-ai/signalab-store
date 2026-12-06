import type { Metadata } from 'next'
import { CartForm } from '@/components/CartForm'

export const metadata: Metadata = { title: 'Кошик і заявка', robots: { index: false, follow: false } }

export default function CartPage() {
  return (
    <div className="wrap cart-page">
      <div className="cart-head">
        <h1>Оформлення заявки</h1>
        <ol className="progress" aria-label="Кроки">
          <li aria-current="step">Заявка</li><li>Рахунок PDF</li><li>Підтвердження</li><li>Відправка</li>
        </ol>
      </div>
      <CartForm />
    </div>
  )
}
