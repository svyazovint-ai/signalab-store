export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="6" style={{ fill: 'var(--signal)' }} />
      <path d="M4 18h5l3-9 4 15 4-12 2 6h6" fill="none" style={{ stroke: 'var(--on-signal)' }} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
