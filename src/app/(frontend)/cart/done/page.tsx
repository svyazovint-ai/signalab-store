import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Заявку прийнято', robots: { index: false, follow: false } }

export default async function DonePage({ searchParams }: { searchParams: Promise<{ n?: string; inv?: string }> }) {
  const { n, inv } = await searchParams
  const number = n && /^SL-\d+$/.test(n) ? n : null
  const invoice = inv && inv.includes('/invoice/') ? new URL(inv, 'http://x').pathname + new URL(inv, 'http://x').search : null
  return (
    <div className="wrap section done">
      <span className="eyebrow">ЗАЯВКУ ПРИЙНЯТО</span>
      <h1>Дякуємо{number ? <>, ваша заявка <span className="mono">{number}</span></> : ''}</h1>
      <ol className="done-steps">
        <li className="ok"><b>Заявка отримана</b><span>Копія прийде на email, якщо ви його вказали</span></li>
        <li className={invoice ? 'ok' : ''}><b>Рахунок PDF</b><span>{invoice ? 'Готовий, можна завантажити зараз' : 'Для післяплати рахунок не потрібен'}</span></li>
        <li><b>Підтвердження</b><span>Менеджер перевірить наявність і подзвонить у робочий час</span></li>
        <li><b>Відправка Новою Поштою</b><span>Номер ТТН надішлемо після відправки</span></li>
      </ol>
      <div className="actions">
        {invoice && <a href={invoice} className="btn btn-signal" target="_blank" rel="noopener">Завантажити рахунок PDF</a>}
        <Link href="/catalog" className="btn btn-line">Повернутися до каталогу</Link>
      </div>
    </div>
  )
}
