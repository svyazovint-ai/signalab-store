/**
 * Схематичне зображення приладу, поки немає власного фото.
 * Єдиний «студійний» стиль для всього каталогу: світлий фон з м’якою тінню,
 * графітовий корпус з градієнтом, лаймовий показ на екрані. tone="dark" для темних банерів.
 */
type Kind = 'meter' | 'vna' | 'otdr' | 'amp' | 'antenna' | 'filter' | 'atten' | 'cable' | 'vfl' | 'multimeter' | 'scope' | 'thermal' | 'clamp' | 'cleaver' | 'psu' | 'gen' | 'tracer' | 'opm' | 'dial' | 'fume' | 'lamp'

export const visualKind = (title: string): Kind => {
  const t = title.toLowerCase()
  if (t.includes('otdr') || t.includes('рефлектометр')) return 'otdr'
  if (t.includes('осцилограф')) return 'scope'
  if (t.includes('тепловізор')) return 'thermal'
  if (t.includes('кліщі')) return 'clamp'
  if (t.includes('сколювач')) return 'cleaver'
  if (t.includes('блок живлення') || t.includes('блоки живлення') || t.includes('джерело живлення')) return 'psu'
  if (t.includes('генератор')) return 'gen'
  if (/(ампер|вольт)метр.*(лабораторн|електростатичн)/.test(t)) return 'dial'
  if (t.includes('димоуловлюв')) return 'fume'
  if (t.includes('лампа-лупа') || t.includes('лупа')) return 'lamp'
  if (t.includes('шукач') || t.includes('трасошукач')) return 'tracer'
  if (t.includes('оптичний тестер') || t.includes('оптичні тестери') || t.includes('ідентифікатор') || t.includes('вимірювач оптичної')) return 'opm'
  if (t.includes('vna') || t.includes('аналізатор') || t.includes('детектор') || t.includes('tinysa') || t.includes('hackrf')) return 'vna'
  if (t.includes('підсилюв')) return 'amp'
  if (t.includes('антен')) return 'antenna'
  if (t.includes('фільтр')) return 'filter'
  if (t.includes('атенюатор')) return 'atten'
  if (t.includes('кабель') || t.includes('щуп')) return 'cable'
  if (t.includes('vfl') || t.includes('локатор') || t.includes('оптичн')) return 'vfl'
  if (t.includes('мультиметр') || t.includes('мегаомметр') || t.includes('ізоляц')) return 'multimeter'
  return 'meter'
}


const SCREEN = '#0a0b0c'
const SIG = 'var(--pv-sig, #c8f031)'
const mono = { fontFamily: 'var(--mono), ui-monospace, monospace' }

const Sma = ({ x, y, r = 0, m }: { x: number; y: number; r?: number; m: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-9} y={-18} width={18} height={18} rx={2} fill={m} />
    <rect x={-6} y={-28} width={12} height={12} fill="#8f9499" />
    <circle cx={0} cy={-30} r={2.4} fill={SCREEN} />
  </g>
)

type Fills = { BODY: string; EDGE: string; METAL: string }

/** Показ на екрані універсального приладу: за типом приладу з назви, щоб не малювати dBm на ватметрі чи амперметрі. [великий показ, підпис, чи є ВЧ-роз’єм] */
const meterReadout = (title: string): [string, string, boolean] => {
  const t = title.toLowerCase()
  if (/вч|dbm|ггц|потужності вч/.test(t)) return ['+17.4', 'dBm · 5.800 GHz', true]
  if (/реверс|гальван/.test(t)) return ['FWD', '120 A · REV 0.01 s', false]
  if (/кіловольтметр|високої напруги|високовольт|пробійн|hvp|рд-140/.test(t)) return ['10.00', 'kV DC', false]
  if (/струму високопотенц|ітв/.test(t)) return ['1.250', 'mA', false]
  if (/ватметр|лічильник енерг|лічильники енерг|потужності.*реєстр|реєстратор потужності|аналізатор мережі/.test(t)) return ['2.346', 'kW · 230.1 V', false]
  if (/амперметр/.test(t)) return ['4.998', 'A · AC/DC', false]
  if (/вольтметр/.test(t)) return ['230.0', 'V', false]
  if (/мікроомметр|омметр|опору обмоток/.test(t)) return ['125.4', 'µΩ', false]
  if (/трансформатор/.test(t)) return ['25.03', 'K · Rdc', false]
  if (/калібратор/.test(t)) return ['12.000', 'mA · 4–20', false]
  if (/віброметр|вібр/.test(t)) return ['4.52', 'mm/s RMS', false]
  if (/профілометр|шорстк/.test(t)) return ['0.812', 'Ra µm', false]
  if (/тахометр/.test(t)) return ['1480', 'RPM', false]
  if (/заземлен/.test(t)) return ['3.82', 'Ω', false]
  if (/поля|електромагн|emf/.test(t)) return ['0.35', 'V/m', false]
  if (/акумулятор/.test(t)) return ['12.68', 'V · CCA', false]
  if (/чергування фаз/.test(t)) return ['L1→L3', 'PHASE', false]
  if (/rlc|lcr|індуктивн|ємн/.test(t)) return ['10.02', 'µF · 1 kHz', false]
  if (/висоти кабелю/.test(t)) return ['6.25', 'm', false]
  return ['8.888', '', false]
}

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
    case 'scope':
      return (
        <g>
          <rect x={92} y={56} width={216} height={190} rx={16} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <rect x={108} y={72} width={150} height={112} rx={4} fill={SCREEN} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M108 ${94 + i * 22} H258`} stroke="#1d2226" />)}
          <path d="M112 150 L130 150 L130 104 L162 104 L162 150 L194 150 L194 104 L226 104 L226 150 L254 150" fill="none" stroke={SIG} strokeWidth={2.2} />
          <path d="M112 128 C130 112 146 112 160 128 S192 144 206 128 S238 112 254 128" fill="none" stroke="#5fc8ff" strokeWidth={1.6} opacity={0.85} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={270} y={78 + i * 26} width={26} height={16} rx={3} fill="#2a2e33" />)}
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={112 + i * 30} y={200} width={22} height={14} rx={3} fill="#2a2e33" />)}
          <circle cx={282} cy={214} r={12} fill={METAL} />
        </g>
      )
    case 'thermal':
      return (
        <g>
          <defs>
            <radialGradient id="pv-heat" cx="58%" cy="44%" r="60%">
              <stop offset="0" stopColor="#fff3b0" /><stop offset=".25" stopColor="#ffb000" /><stop offset=".55" stopColor="#e0402f" /><stop offset=".8" stopColor="#5b1d8c" /><stop offset="1" stopColor="#1b1446" />
            </radialGradient>
          </defs>
          <rect x={138} y={24} width={124} height={248} rx={20} fill="#1a1d20" stroke={EDGE} strokeWidth={2} />
          <rect x={146} y={40} width={108} height={200} rx={8} fill="url(#pv-heat)" />
          <path d="M184 120 h32 M200 104 v32" stroke="#fff" strokeWidth={1.6} />
          <text x={248} y={232} fill="#fff" fontSize={14} textAnchor="end" style={mono}>67.4°C</text>
          <rect x={176} y={270} width={48} height={26} rx={6} fill={BODY} stroke={EDGE} />
          <circle cx={200} cy={283} r={7} fill={SCREEN} stroke={METAL} strokeWidth={2} />
        </g>
      )
    case 'clamp':
      return (
        <g>
          <path d="M160 132 C120 132 112 48 170 30 C230 12 270 50 262 100 L240 100 C244 66 220 46 190 52 C156 60 160 112 186 118 Z" fill="#2b2f33" stroke={EDGE} strokeWidth={2} />
          <path d="M240 100 L262 100 L258 132 L236 132 Z" fill={SIG} />
          <rect x={150} y={128} width={100} height={150} rx={16} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <rect x={162} y={142} width={76} height={40} rx={4} fill={SCREEN} />
          <text x={232} y={170} fill={SIG} fontSize={18} textAnchor="end" style={mono}>412.6A</text>
          <circle cx={200} cy={222} r={24} fill="#2b2f33" stroke={EDGE} />
          <rect x={197} y={200} width={6} height={20} rx={2} fill={SIG} />
        </g>
      )
    case 'cleaver':
      return (
        <g>
          <rect x={112} y={150} width={176} height={92} rx={12} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <path d="M118 150 L150 88 L290 88 L282 150 Z" fill="#2b2f33" stroke={EDGE} strokeWidth={2} />
          <rect x={160} y={100} width={110} height={10} rx={3} fill={METAL} />
          <circle cx={150} cy={196} r={18} fill={METAL} />
          <circle cx={150} cy={196} r={6} fill="#2a2e33" />
          <path d="M60 172 H112" stroke="#d8e0e6" strokeWidth={2} />
          <path d="M60 172 H86" stroke={SIG} strokeWidth={4} />
          <rect x={200} y={176} width={70} height={40} rx={6} fill="#2a2e33" />
        </g>
      )
    case 'psu':
      return (
        <g>
          <rect x={80} y={70} width={240} height={160} rx={12} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <rect x={96} y={86} width={130} height={80} rx={4} fill={SCREEN} />
          <text x={216} y={118} fill={SIG} fontSize={22} textAnchor="end" style={mono}>12.00V</text>
          <text x={216} y={152} fill="#5fc8ff" fontSize={22} textAnchor="end" style={mono}>1.250A</text>
          <circle cx={266} cy={110} r={20} fill="#2b2f33" stroke={EDGE} />
          <circle cx={266} cy={172} r={14} fill="#2b2f33" stroke={EDGE} />
          <circle cx={116} cy={200} r={9} fill="#e03a2f" />
          <circle cx={150} cy={200} r={9} fill="#1a1d20" stroke={EDGE} />
          <rect x={186} y={192} width={40} height={16} rx={3} fill="#2a2e33" />
        </g>
      )
    case 'gen':
      return (
        <g>
          <rect x={80} y={76} width={240} height={150} rx={12} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <rect x={96} y={92} width={124} height={72} rx={4} fill={SCREEN} />
          <path d="M102 128 C116 100 130 100 144 128 S172 156 186 128 S206 104 214 116" fill="none" stroke={SIG} strokeWidth={2.2} />
          <text x={102} y={158} fill="#7d8389" fontSize={9} style={mono}>CH1 10.000 MHz</text>
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={236 + c * 24} y={94 + r * 22} width={18} height={14} rx={3} fill="#2a2e33" />))}
          <circle cx={130} cy={196} r={11} fill={METAL} /><circle cx={174} cy={196} r={11} fill={METAL} />
          <circle cx={272} cy={196} r={16} fill="#2b2f33" stroke={EDGE} />
        </g>
      )
    case 'tracer':
      return (
        <g>
          <g transform="rotate(-18 200 150)">
            <rect x={176} y={34} width={56} height={236} rx={22} fill={BODY} stroke={EDGE} strokeWidth={2} />
            <rect x={186} y={92} width={36} height={44} rx={4} fill={SCREEN} />
            <rect x={192} y={104} width={6} height={26} fill={SIG} /><rect x={202} y={112} width={6} height={18} fill={SIG} /><rect x={212} y={120} width={6} height={10} fill={SIG} />
            <path d="M186 34 L204 8 L222 34 Z" fill={SIG} />
          </g>
          <rect x={86} y={186} width={70} height={90} rx={10} fill="#2b2f33" stroke={EDGE} strokeWidth={2} />
          <rect x={96} y={198} width={50} height={22} rx={3} fill={SCREEN} />
          <path d="M156 250 C200 250 240 290 300 280" fill="none" stroke="#e03a2f" strokeWidth={3} />
        </g>
      )
    case 'opm':
      return (
        <g>
          <rect x={136} y={40} width={128} height={230} rx={18} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <rect x={150} y={60} width={100} height={62} rx={4} fill={SCREEN} />
          <text x={242} y={96} fill={SIG} fontSize={18} textAnchor="end" style={mono}>-21.35</text>
          <text x={242} y={114} fill="#7d8389" fontSize={9} textAnchor="end" style={mono}>dBm 1490nm</text>
          {[0, 1].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={154 + c * 32} y={140 + r * 26} width={26} height={16} rx={4} fill="#2a2e33" />))}
          <rect x={180} y={22} width={40} height={22} rx={4} fill={METAL} />
          <path d="M200 22 V4" stroke="#e03a2f" strokeWidth={3} />
        </g>
      )
    case 'dial': {
      const t = title.toLowerCase()
      const unit = /мікроампер/.test(t) ? 'µA' : /міліампер/.test(t) ? 'mA' : /вольтамперметр/.test(t) ? 'V · A' : /амперметр/.test(t) ? 'A' : 'V'
      const pt = (deg: number, r: number) => [200 + r * Math.cos((deg * Math.PI) / 180), 176 + r * Math.sin((deg * Math.PI) / 180)]
      const ticks = Array.from({ length: 21 }, (_, i) => -140 + i * 5)
      const [nx, ny] = pt(-72, 84)
      return (
        <g>
          <rect x={96} y={54} width={208} height={196} rx={10} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <rect x={112} y={70} width={176} height={118} rx={4} fill="#f5f3ec" />
          <path d={`M${pt(-140, 80).join(' ')} A80 80 0 0 1 ${pt(-40, 80).join(' ')}`} fill="none" stroke="#1b1e21" strokeWidth={1.4} />
          <path d={`M${pt(-140, 70).join(' ')} A70 70 0 0 1 ${pt(-40, 70).join(' ')}`} fill="none" stroke="#b9bec4" strokeWidth={4} />
          {ticks.map((a, i) => { const [x1, y1] = pt(a, 80); const [x2, y2] = pt(a, i % 5 === 0 ? 92 : 86); return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1b1e21" strokeWidth={i % 5 === 0 ? 1.6 : 1} /> })}
          <line x1={200} y1={176} x2={nx} y2={ny} stroke="#c0392b" strokeWidth={1.8} />
          <text x={124} y={168} fill="#1b1e21" fontSize={13} style={mono}>{unit}</text>
          <rect x={112} y={176} width={176} height={12} fill="#2a2e33" />
          <circle cx={200} cy={176} r={5} fill="#1b1e21" />
          <circle cx={146} cy={220} r={11} fill={METAL} /><circle cx={146} cy={220} r={5} fill="#c0392b" />
          <circle cx={254} cy={220} r={11} fill={METAL} /><circle cx={254} cy={220} r={5} fill="#1b1e21" />
          <circle cx={200} cy={220} r={15} fill="#2a2e33" stroke={EDGE} /><line x1={200} y1={220} x2={200} y2={207} stroke={SIG} strokeWidth={2.5} />
        </g>
      )
    }
    case 'fume':
      return (
        <g>
          <path d="M204 150 C204 96 230 70 280 66" fill="none" stroke="#2c3035" strokeWidth={16} strokeLinecap="round" />
          <path d="M204 150 C204 96 230 70 280 66" fill="none" stroke="#454b51" strokeWidth={16} strokeDasharray="2 6" />
          <path d="M276 50 L316 58 L310 96 L272 80 Z" fill={METAL} />
          <rect x={140} y={140} width={128} height={110} rx={10} fill={BODY} stroke={EDGE} strokeWidth={2} />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={156} y={160 + i * 12} width={72} height={5} rx={2} fill="#2a2e33" />)}
          <circle cx={248} cy={170} r={9} fill="#2a2e33" stroke={EDGE} /><line x1={248} y1={170} x2={248} y2={163} stroke={SIG} strokeWidth={2} />
          <circle cx={158} cy={256} r={8} fill="#2a2e33" /><circle cx={250} cy={256} r={8} fill="#2a2e33" />
        </g>
      )
    case 'lamp':
      return (
        <g>
          <rect x={104} y={236} width={50} height={18} rx={3} fill={METAL} />
          <rect x={112} y={218} width={14} height={36} fill="#2a2e33" />
          <path d="M120 222 L154 132 L214 118" fill="none" stroke="#2c3035" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={154} cy={132} r={7} fill={METAL} />
          <circle cx={262} cy={128} r={52} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <circle cx={262} cy={128} r={42} fill={SIG} opacity={0.35} />
          <circle cx={262} cy={128} r={36} fill="#e3ebf6" />
          <path d="M240 108 A30 30 0 0 1 268 96" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        </g>
      )
    default: {
      const mr = meterReadout(title)
      return (
        <g>
          <rect x={110} y={70} width={180} height={160} rx={16} fill={BODY} stroke={EDGE} strokeWidth={2} />
          <rect x={126} y={88} width={148} height={70} rx={4} fill={SCREEN} />
          <text x={264} y={132} fill={SIG} fontSize={26} textAnchor="end" style={mono}>{label || mr[0]}</text>
          <text x={136} y={150} fill="#7d8389" fontSize={10} style={mono}>{mr[1]}</text>
          {[0, 1, 2].map((i) => <rect key={i} x={130 + i * 50} y={180} width={38} height={18} rx={4} fill="#2a2e33" />)}
          <rect x={186} y={214} width={28} height={8} rx={2} fill="#2a2e33" />
          {mr[2] ? <Sma m={METAL} x={200} y={70} /> : <><circle cx={142} cy={218} r={6} fill="#c0392b" /><circle cx={258} cy={218} r={6} fill="#4a4f55" /></>}
        </g>
      )
    }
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
          <stop offset="1" stopColor={dark ? '#0b1233' : '#e7eaf3'} />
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
