import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

/** Картинка для соцмереж і прев'ю в ШІ-відповідях: 1200 × 630, стиль «Даташит». Поки немає фото, це головна візуальна картка сторінки. */
export const OG_SIZE = { width: 1200, height: 630 }

// Кожен шрифт має латиницю і кирилицю окремими файлами: явний порядок сімейств, щоб жирний кириличний текст не падав у звичайний.
const SANS = 'PlexL, PlexC'
const BOLD = 'PlexBL, PlexBC'
const MONO = 'MonoL, MonoC'
const font = (f: string) => readFile(join(process.cwd(), 'assets/fonts', f))

export async function ogImage(o: { kicker: string; title: string; price?: string; status?: string; inStock?: boolean; specs?: { label: string; value: string }[]; footer?: string }) {
  const [icon, l4, c4, l6, c6, ml, mc] = await Promise.all([
    readFile(join(process.cwd(), 'assets/brand/icon.svg')),
    font('ibm-plex-sans-latin-400-normal.woff'), font('ibm-plex-sans-cyrillic-400-normal.woff'),
    font('ibm-plex-sans-latin-600-normal.woff'), font('ibm-plex-sans-cyrillic-600-normal.woff'),
    font('ibm-plex-mono-latin-500-normal.woff'), font('ibm-plex-mono-cyrillic-500-normal.woff'),
  ])
  const teal = '#1d3fe0' // кобальт бренду Signalab
  const ink = '#0b1233'
  const muted = '#5b6470'
  const titleSize = o.title.length > 70 ? 46 : o.title.length > 48 ? 54 : 62
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#ffffff', fontFamily: SANS, color: ink, borderTop: `14px solid ${teal}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '40px 64px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- next/og малює лише звичайний img */}
            <img src={`data:image/svg+xml;base64,${icon.toString('base64')}`} width={48} height={48} alt="" />
            <div style={{ fontSize: 32, fontFamily: BOLD, fontWeight: 600 }}>signalab</div>
          </div>
          <div style={{ fontSize: 24, color: muted }}>{o.kicker}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, padding: '36px 64px 0' }}>
          <div style={{ fontSize: titleSize, fontFamily: BOLD, fontWeight: 600, lineHeight: 1.12, letterSpacing: -1 }}>{o.title}</div>
          {o.price ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginTop: 30 }}>
              <div style={{ fontFamily: MONO, fontSize: 52, fontWeight: 500 }}>{o.price}</div>
              {o.status ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 26, color: o.inStock ? '#15803d' : '#b45309' }}>
                  <div style={{ width: 14, height: 14, borderRadius: 7, background: o.inStock ? '#16a34a' : '#d97706' }} />
                  {o.status}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
        {o.specs?.length ? (
          <div style={{ display: 'flex', margin: '0 64px', borderTop: `2px solid ${ink}` }}>
            {o.specs.slice(0, 3).map((s, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '16px 20px 18px 0', borderRight: i < Math.min(o.specs!.length, 3) - 1 ? '1px solid #d6dbe0' : 'none', marginLeft: i ? 20 : 0 }}>
                <div style={{ fontSize: 20, color: muted }}>{s.label}</div>
                <div style={{ fontFamily: MONO, fontSize: 26, marginTop: 6 }}>{s.value.length > 34 ? `${s.value.slice(0, 33)}…` : s.value}</div>
              </div>
            ))}
          </div>
        ) : null}
        <div style={{ display: 'flex', padding: '18px 64px 30px', fontSize: 21, color: muted, background: '#f4f6f7', marginTop: o.specs?.length ? 0 : 'auto' }}>
          {o.footer ?? 'Ціни без ПДВ. Відправка Новою Поштою. Рахунок для ТОВ і ФОП. Гарантія 12 місяців.'}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'PlexL', data: l4, weight: 400, style: 'normal' }, { name: 'PlexC', data: c4, weight: 400, style: 'normal' },
        { name: 'PlexBL', data: l6, weight: 600, style: 'normal' }, { name: 'PlexBC', data: c6, weight: 600, style: 'normal' },
        { name: 'MonoL', data: ml, weight: 500, style: 'normal' }, { name: 'MonoC', data: mc, weight: 500, style: 'normal' },
      ],
    },
  )
}
