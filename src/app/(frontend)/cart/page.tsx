import type { Metadata } from 'next'
import { CartForm } from '@/components/CartForm'

export const metadata: Metadata = { title: 'Кошик і заявка', robots: { index: false, follow: false } }

export default function CartPage() {
  return (
    <div className="wrap" style={{ paddingBlock: 32, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <h1 style={{ fontSize: 36 }}>Оформлення заявки</h1>
      <CartForm />
    </div>
  )
}
