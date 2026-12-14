import { SYMBOLS, type SymbolId } from '../game/config'

interface SymbolIconProps {
  id: SymbolId
  className?: string
}

function CoinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ddx-coin-face" cx="42%" cy="34%" r="78%">
          <stop offset="0%" stopColor="#fff3c4" />
          <stop offset="52%" stopColor="#f0c34e" />
          <stop offset="84%" stopColor="#c08a1e" />
          <stop offset="100%" stopColor="#8a5f16" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill="url(#ddx-coin-face)" stroke="#6b450a" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(107, 69, 10, 0.5)" strokeWidth="1.5" />
      <g fill="#7a5410" fontSize="9.5" fontWeight="700" textAnchor="middle">
        <text x="32" y="14.5">乾</text>
        <text x="52" y="35.5">隆</text>
        <text x="32" y="56">通</text>
        <text x="12" y="35.5">寶</text>
      </g>
      <rect x="24.5" y="24.5" width="15" height="15" fill="#2a0802" stroke="#6b450a" strokeWidth="2" />
      <path d="M14 20 A22 22 0 0 1 30 9" fill="none" stroke="rgba(255, 255, 255, 0.55)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function SymbolIcon({ id, className = '' }: SymbolIconProps) {
  if (id === 'jackpot') return <CoinIcon className={className} />
  const wildClass = id === 'wild' ? ' glyph-wild' : ''
  return (
    <span className={`${className}${wildClass}`}>{SYMBOLS[id].glyph}</span>
  )
}
