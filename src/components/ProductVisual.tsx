/**
 * Схематичне зображення приладу, поки немає власного фото.
 * Єдиний «студійний» стиль для всього каталогу: світлий фон з мʼякою тінню,
 * графітовий корпус з градієнтом, лаймовий показ на екрані. tone="dark" для темних банерів.
 */
type Kind = 'meter' | 'vna' | 'otdr' | 'amp' | 'antenna' | 'filter' | 'atten' | 'cable' | 'vfl' | 'multimeter'

export const visualKind = (title: string): Kind => {
  const t = title.toLowerCase()
  if (t.includes('otdr') || t.includes('рефлектометр')) return 'otdr'
  if (t.includes('vna') || t.includes('аналізатор')) return 'vna'
  if (t.includes('підсилюв')) return 'amp'
  if (t.includes('антен')) return 'antenna'
  if (t.includes('фільтр')) return 'filter'
  if (t.includes('атенюатор')) return 'atten'
  if (t.includes('кабель')) return 'cable'
  if (t.includes('vfl') || t.includes('локатор') || t.includes('оптичн')) return 'vfl'
  if (t.includes('мультиметр') || t.includes('кліщі') || t.includes('ізоляц')) return 'multimeter'
  return 'meter'
}


const SCREEN = '#0a0b0c'
const SIG = 'var(--pv-sig, #c6ff00)'
const mono = { fontFamily: 'var(--mono), ui-monospace, monospace' }

const Sma = ({ x, y, r = 0, m }: { x: number; y: number; r?: number; m: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-9} y={-18} width={18} height={18} rx={2} fill={m} />
    <rect x={-6} y={-28} width={12} height={12} fill="#8f9499" />
    <circle cx={0} cy={-30} r={2.4} fill={SCREEN} />
  </g>
)

type Fills = { BODY: string; EDGE: string; METAL: string }

/** Підписи на «екранах» беремо з назви товару, щоб малюнок не суперечив характеристикам. */
const screenText = (title: string) => {
  const t = title.replace(/,/g, '.')
  const ghz = t.match(/(\d+(?:\.\d+)?)\s*ГГц/)?.[1]
  const w = t.match(/(\d+(?:\.\d+)?)\s*Вт/)?.[1]
  const db = t.match(/(\d+)\s*dB/)?.[1]
  return {
    vna: /спектр/i.test(title) ? `SPAN 0.1–${ghz ?? '6'} GHz` : 'S11  5.80 GHz',
    amp: ghz ? `${ghz}G${w ? `  ${w}W` : ''}` : 'RF AMP',
    ampSub: /5[.,]8/.test(t) ? 'IN 3..20 dBm  OUT 36 dBm' : 'IN 3..20 dBm',
    atten: db ? `${db} dB` : 'ATT',
  }
}

function Drawing({ kind, label, c, title }: { kind: Kind; label?: string; c: Fills; title: string }) {
  const { BODY, EDGE, METAL } = c
  const st = screenText(title)
  switch (kind) {
    case 'vna':
      return (
        <g>
          <rect x={90} y={70} width={220} height={150} rx={14} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <rect x={106} y={86} width={150} height={104} rx={4} fill={SCREEN} />
          <path d="M112 120 C130 120 140 176 160 176 S190 104 210 120 S240 140 250 132" fill="none" stroke={SIG} strokeWidth={2.2} />
          <path d="M112 150 H250" stroke="#2a2e33" strokeDasharray="3 4" />
          <text x={112} y={102} fill={SIG} fontSize={10} style={mono}>{st.vna}</text>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={268} y={92 + i * 22} width={30} height={14} rx={3} fill="#2a2e33" />)}
          <Sma m={METAL} x={140} y={70} />
          <Sma m={METAL} x={260} y={70} />
          <text x={128} y={208} fill="#7d8389" fontSize={10} style={mono}>PORT 1</text>
          <text x={226} y={208} fill="#7d8389" fontSize={10} style={mono}>PORT 2</text>
        </g>
      )
    case 'otdr':
      return (
        <g>
          <rect x={120} y={40} width={160} height={220} rx={18} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <rect x={134} y={58} width={132} height={96} rx={4} fill={SCREEN} />
          <path d="M140 76 L160 84 L162 70 L164 88 L200 104 L203 96 L206 110 L240 124 L242 118 L244 140 L260 142" fill="none" stroke={SIG} strokeWidth={2} />
          <text x={140} y={150} fill="#7d8389" fontSize={9} style={mono}>1550 nm · 12.4 km</text>
          <circle cx={200} cy={196} r={26} fill="#24282c" stroke={EDGE} />
          <circle cx={200} cy={196} r={9} fill={SIG} />
          {[0, 1, 2].map((i) => <rect key={i} x={140 + i * 44} y={232} width={32} height={12} rx={3} fill="#2a2e33" />)}
          <rect x={186} y={26} width={28} height={16} rx={3} fill={METAL} />
        </g>
      )
    case 'amp':
      return (
        <g>
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={110 + i * 21} y={70} width={10} height={40} fill="#2c3035" />)}
          <rect x={96} y={104} width={208} height={100} rx={8} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <text x={116} y={146} fill={SIG} fontSize={16} style={mono}>{st.amp}</text>
          <text x={116} y={172} fill="#7d8389" fontSize={10} style={mono}>{st.ampSub}</text>
          <Sma m={METAL} x={96} y={156} r={-90} />
          <Sma m={METAL} x={304} y={156} r={90} />
          <rect x={186} y={204} width={28} height={12} fill="#c03a2b" />
        </g>
      )
    case 'antenna':
      return (
        <g>
          <rect x={150} y={30} width={100} height={210} rx={4} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <path d="M200 236 V150 C200 110 168 70 156 34 M200 150 C200 110 232 70 244 34" fill="none" stroke={SIG} strokeWidth={3} />
          <path d="M184 236 V160 M216 236 V160" stroke="#2c3035" strokeWidth={6} />
          <Sma m={METAL} x={200} y={268} r={180} />
        </g>
      )
    case 'filter':
      return (
        <g>
          <rect x={120} y={120} width={160} height={60} rx={8} fill={BODY} stroke={EDGE} strokeWidth={2} />
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={146 + i * 27} cy={150} r={7} fill="#2c3035" stroke={EDGE} />)}
          <text x={150} y={110} fill="#5b6066" fontSize={12} style={mono}>BPF 5.7–5.9 GHz</text>
          <Sma m={METAL} x={120} y={150} r={-90} />
          <Sma m={METAL} x={280} y={150} r={90} />
        </g>
      )
    case 'atten':
      return (
        <g>
          <rect x={130} y={118} width={140} height={64} rx={10} fill={BODY} stroke={EDGE} strokeWidth={2} />
          {Array.from({ length: 7 }, (_, i) => <rect key={i} x={142 + i * 17} y={110} width={8} height={80} rx={2} fill="#2c3035" />)}
          <rect x={92} y={134} width={40} height={32} rx={4} fill={METAL} />
          <rect x={268} y={134} width={40} height={32} rx={4} fill={METAL} />
          <rect x={170} y={140} width={60} height={20} rx={3} fill={SIG} />
          <text x={200} y={155} fill="#0f1113" fontSize={12} textAnchor="middle" style={mono}>{st.atten}</text>
        </g>
      )
    case 'cable':
      return (
        <g>
          <path d="M120 190 C120 90 280 90 280 190" fill="none" stroke="#1a1d20" strokeWidth={10} strokeLinecap="round" />
          <path d="M120 190 C120 90 280 90 280 190" fill="none" stroke={SIG} strokeWidth={2} strokeDasharray="2 10" />
          <Sma m={METAL} x={120} y={194} r={180} />
          <Sma m={METAL} x={280} y={194} r={180} />
        </g>
      )
    case 'vfl':
      return (
        <g transform="rotate(-24 200 150)">
          <rect x={70} y={128} width={230} height={44} rx={20} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <rect x={298} y={136} width={30} height={28} rx={4} fill={METAL} />
          <path d="M328 150 H372" stroke="#e03a2f" strokeWidth={3} />
          <rect x={120} y={140} width={28} height={20} rx={4} fill={SIG} />
          <text x={180} y={155} fill="#7d8389" fontSize={10} style={mono}>VFL 30mW</text>
        </g>
      )
    case 'multimeter':
      return (
        <g>
          <rect x={130} y={30} width={140} height={240} rx={18} fill="#2b2f33" stroke={EDGE} strokeWidth={2} />
          <rect x={146} y={48} width={108} height={52} rx={4} fill={SCREEN} />
          <text x={244} y={84} fill={SIG} fontSize={22} textAnchor="end" style={mono}>230.4</text>
          <circle cx={200} cy={160} r={38} fill={BODY} stroke={EDGE} />
          <rect x={196} y={124} width={8} height={30} rx={3} fill={SIG} />
          {[0, 1, 2].map((i) => <circle key={i} cx={160 + i * 40} cy={240} r={9} fill={SCREEN} stroke={EDGE} />)}
        </g>
      )
    default:
      return (
        <g>
          <rect x={110} y={70} width={180} height={160} rx={16} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <rect x={126} y={88} width={148} height={70} rx={4} fill={SCREEN} />
          <text x={264} y={132} fill={SIG} fontSize={26} textAnchor="end" style={mono}>{label || '+17.4'}</text>
          <text x={136} y={150} fill="#7d8389" fontSize={10} style={mono}>dBm · 5.800 GHz</text>
          {[0, 1, 2].map((i) => <rect key={i} x={130 + i * 50} y={180} width={38} height={18} rx={4} fill="#2a2e33" />)}
          <rect x={186} y={214} width={28} height={8} rx={2} fill="#2a2e33" />
          <Sma m={METAL} x={200} y={70} />
        </g>
      )
  }
}

export function ProductVisual({ title, className, label, tone = 'light', kind, fit = 'meet', crop = false, decorative = true }: { title: string; className?: string; label?: string; tone?: 'light' | 'dark'; kind?: Kind; fit?: 'meet' | 'slice'; crop?: boolean; decorative?: boolean }) {
  const k = kind ?? visualKind(title)
  const id = `pv-${k}-${tone}`
  const c: Fills = { BODY: `url(#${id}-b)`, EDGE: `url(#${id}-e)`, METAL: `url(#${id}-m)` }
  const dark = tone === 'dark'
  return (
    <svg viewBox={crop ? '60 14 280 276' : '0 0 400 300'} preserveAspectRatio={`xMidYMid ${fit}`} className={className} {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `Ілюстрація: ${title}` })} style={{ width: '100%', height: '100%', overflow: 'visible' }}>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="42%" r="70%">
          <stop offset="0" stopColor={dark ? '#23282d' : '#ffffff'} />
          <stop offset="1" stopColor={dark ? '#0e1012' : '#e9e9e4'} />
        </radialGradient>
        <linearGradient id={`${id}-b`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#353a40" />
          <stop offset=".18" stopColor="#22262a" />
          <stop offset="1" stopColor="#121416" />
        </linearGradient>
        <linearGradient id={`${id}-e`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5d646b" />
          <stop offset="1" stopColor="#1b1e21" />
        </linearGradient>
        <linearGradient id={`${id}-m`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#8d9298" />
          <stop offset=".45" stopColor="#e4e6e8" />
          <stop offset="1" stopColor="#9ba0a5" />
        </linearGradient>
        <filter id={`${id}-sh`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <rect x={-200} y={-150} width={800} height={600} fill={`url(#${id}-bg)`} />
      <ellipse cx={200} cy={272} rx={130} ry={12} fill="#000" opacity={dark ? 0.55 : 0.18} filter={`url(#${id}-sh)`} />
      <Drawing kind={k} label={label} c={c} title={title} />
    </svg>
  )
}

export type { Kind as VisualKind }
