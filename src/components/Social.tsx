import type { SiteSetting } from '@/payload-types'

// Соцмережі Signalab. Поки акаунтів немає, показуємо неактивні заглушки «скоро»;
// щойно в адмінці (Налаштування сайту) з'явиться посилання, іконка стає звичайним посиланням.
const NETS = [
  { key: 'facebook', label: 'Facebook', d: 'M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z' },
  { key: 'instagram', label: 'Instagram', d: 'M12 4.2c2.5 0 2.8 0 3.8.1 2.6.1 3.8 1.3 3.9 3.9.1 1 .1 1.3.1 3.8s0 2.8-.1 3.8c-.1 2.6-1.3 3.8-3.9 3.9-1 .1-1.3.1-3.8.1s-2.8 0-3.8-.1c-2.6-.1-3.8-1.3-3.9-3.9-.1-1-.1-1.3-.1-3.8s0-2.8.1-3.8c.1-2.6 1.3-3.8 3.9-3.9 1-.1 1.3-.1 3.8-.1zm0 3.8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 6.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2zm4.2-7.7a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8z' },
  { key: 'youtube', label: 'YouTube Shorts', d: 'M21 8.2c-.2-.9-.9-1.6-1.8-1.8C17.6 6 12 6 12 6s-5.6 0-7.2.4c-.9.2-1.6.9-1.8 1.8C2.6 9.8 2.6 12 2.6 12s0 2.2.4 3.8c.2.9.9 1.6 1.8 1.8 1.6.4 7.2.4 7.2.4s5.6 0 7.2-.4c.9-.2 1.6-.9 1.8-1.8.4-1.6.4-3.8.4-3.8s0-2.2-.4-3.8zM10.2 14.6V9.4l4.6 2.6z' },
] as const

export function Social({ s }: { s: Partial<Pick<SiteSetting, 'facebook' | 'instagram' | 'youtube'>> }) {
  return (
    <div className="social">
      <span className="social-h">Ми в соцмережах</span>
      <ul>
        {NETS.map((n) => {
          const url = s[n.key]
          const icon = <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d={n.d} fill="currentColor" /></svg>
          return (
            <li key={n.key}>
              {url ? (
                <a href={url} rel="me noopener" target="_blank" aria-label={n.label}>{icon}</a>
              ) : (
                <span className="soon" title={`${n.label}: скоро`}>{icon}<span className="sr-only">{n.label}: скоро</span></span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
