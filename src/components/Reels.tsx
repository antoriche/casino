import { useEffect, useRef, useState } from 'react'
import { SYMBOLS, type SymbolId } from '../game/config'
import type { Grid } from '../game/engine'

const REEL_COUNT = 5
const REEL_STOP_MS = 300
const REEL_STAGGER_MS = 140

interface ReelsProps {
  grid: Grid
  spinId: number
  highlight: Set<string>
  freeSpins: boolean
}

function randomColumn(): SymbolId[] {
  const ids = Object.keys(SYMBOLS) as SymbolId[]
  return [0, 1, 2].map(() => ids[Math.floor(Math.random() * ids.length)])
}

export function Reels({ grid, spinId, highlight, freeSpins }: ReelsProps) {
  const [cols, setCols] = useState<SymbolId[][]>(() => grid.map((c) => [...c]))
  const [colSpinning, setColSpinning] = useState<boolean[]>(() => Array(REEL_COUNT).fill(false))
  const [justStopped, setJustStopped] = useState<number>(-1)
  const timers = useRef<number[]>([])

  useEffect(() => {
    if (spinId === 0) return
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []

    const cycles = Array.from({ length: REEL_COUNT }, (_, reel) =>
      window.setInterval(() => {
        setCols((prev) => {
          const next = prev.map((c) => [...c])
          next[reel] = randomColumn()
          return next
        })
      }, 75)
    )
    timers.current.push(...cycles)

    for (let reel = 0; reel < REEL_COUNT; reel++) {
      const stopTimer = window.setTimeout(() => {
        setCols((prev) => {
          const next = prev.map((c) => [...c])
          next[reel] = grid[reel]
          return next
        })
        setColSpinning((prev) => {
          const next = [...prev]
          next[reel] = false
          return next
        })
        setJustStopped(reel)
      }, REEL_STOP_MS + reel * REEL_STAGGER_MS)
      timers.current.push(
        window.setTimeout(() => setJustStopped(-1), REEL_STOP_MS + reel * REEL_STAGGER_MS + 250)
      )
      timers.current.push(stopTimer)
    }

    setColSpinning(Array(REEL_COUNT).fill(true))

    return () => {
      timers.current.forEach((t) => window.clearTimeout(t))
      timers.current = []
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinId])

  return (
    <div className={`reels ${freeSpins ? 'reels-free' : ''}`} role="grid" aria-label="Slot reels">
      {cols.map((column, reel) => (
        <div
          key={reel}
          className={`reel ${colSpinning[reel] ? 'reel-spinning' : ''} ${justStopped === reel && !colSpinning[reel] ? 'reel-landed' : ''}`}
        >
          {column.map((symbolId, row) => {
            const info = SYMBOLS[symbolId]
            const isWin = highlight.has(`${reel}-${row}`)
            return (
              <div
                key={row}
                className={`tile ${isWin ? 'tile-win' : ''}`}
                style={{ '--tile-color': info.color } as React.CSSProperties}
              >
                <span className="tile-glyph" aria-label={info.name}>
                  {info.glyph}
                </span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
