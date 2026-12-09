import { LINES } from '../game/config'

const COLORS = [
  '#f6c945', '#ff7a45', '#8fd694', '#b08cd9', '#5ec8d8',
  '#e2574c', '#f092b5', '#9ad17b', '#ffd54a', '#7ea6ff',
  '#ff9d5c', '#66d9c2', '#d98cd9', '#c9b458', '#ff6b9d'
]

interface PaylineOverlayProps {
  lines: number[]
  emphasized?: boolean
}

export function PaylineOverlay({ lines, emphasized }: PaylineOverlayProps) {
  if (lines.length === 0) return null
  return (
    <svg
      className={`payline-overlay ${emphasized ? 'payline-emphasized' : ''}`}
      viewBox="0 0 100 60"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {lines.map((lineIndex) => {
        const line = LINES[lineIndex]
        const points = line
          .map((row, reel) => `${((reel + 0.5) / 5) * 100},${((row + 0.5) / 3) * 60}`)
          .join(' ')
        const color = COLORS[lineIndex % COLORS.length]
        return (
          <g key={lineIndex}>
            <polyline
              points={points}
              fill="none"
              stroke={color}
              strokeWidth={emphasized ? 2.4 : 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={emphasized ? 1 : 0.55}
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={1.2}
              y={((line[0] + 0.5) / 3) * 60 + 1.4}
              fontSize={3.4}
              fill={color}
              fontWeight="bold"
            >
              {lineIndex + 1}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
