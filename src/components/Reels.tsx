import { useEffect, useRef, useState } from 'react'
import {
  ANTICIPATION_MS,
  REEL_STAGGER_MS,
  REEL_STOP_MS,
  SYMBOLS,
  type SymbolId
} from '../game/config'
import type { Grid } from '../game/engine'
import { sfx } from '../sound'

const REEL_COUNT = 5
const LAND_RESET_MS = 300
const STRIP_GROUPS = 4

interface ReelsProps {
  grid: Grid
  spinId: number
  highlight: Set<string>
  freeSpins: boolean
  anticipation: boolean
  overlay?: React.ReactNode
}

function randomColumn(): SymbolId[] {
  const ids = Object.keys(SYMBOLS) as SymbolId[]
  return [0, 1, 2].map(() => ids[Math.floor(Math.random() * ids.length)])
}

interface TileProps {
  symbolId: SymbolId
  reel: number
  row: number
  highlight: Set<string>
  decorative?: boolean
}

function Tile({ symbolId, reel, row, highlight, decorative }: TileProps) {
  const info = SYMBOLS[symbolId]
  const isWin = !decorative && highlight.has(`${reel}-${row}`)
  return (
    <div
      className={`tile ${isWin ? 'tile-win' : ''}`}
      style={{ '--tile-color': info.color } as React.CSSProperties}
    >
      <span className="tile-glyph" aria-hidden={decorative || undefined}>
        {info.glyph}
      </span>
      {!decorative && <span className="visually-hidden">{info.name}</span>}
    </div>
  )
}

export function Reels({ grid, spinId, highlight, freeSpins, anticipation, overlay }: ReelsProps) {
  const [cols, setCols] = useState<SymbolId[][]>(() => grid.map((c) => [...c]))
  const [rollStrips, setRollStrips] = useState<SymbolId[][]>(() =>
    Array.from({ length: REEL_COUNT }, randomColumn)
  )
  const [colSpinning, setColSpinning] = useState<boolean[]>(() => Array(REEL_COUNT).fill(false))
  const [justStopped, setJustStopped] = useState<number>(-1)
  const timers = useRef<number[]>([])
  const gridRef = useRef(grid)
  gridRef.current = grid

  useEffect(() => {
    if (spinId === 0) return
    const pending = timers.current
    pending.forEach((t) => {
      window.clearTimeout(t)
      window.clearInterval(t)
    })
    timers.current = []

    setJustStopped(-1)
    setColSpinning(Array(REEL_COUNT).fill(true))
    setRollStrips(Array.from({ length: REEL_COUNT }, randomColumn))

    const finalGrid = gridRef.current
    for (let reel = 0; reel < REEL_COUNT; reel++) {
      const extra = anticipation && reel === REEL_COUNT - 1 ? ANTICIPATION_MS : 0
      const stopAt = REEL_STOP_MS + reel * REEL_STAGGER_MS + extra
      timers.current.push(
        window.setTimeout(() => {
          setCols((prev) => {
            const next = prev.map((c) => [...c])
            next[reel] = finalGrid[reel]
            return next
          })
          setColSpinning((prev) => {
            const next = [...prev]
            next[reel] = false
            return next
          })
          setJustStopped(reel)
          sfx.reelStop()
          timers.current.push(
            window.setTimeout(() => setJustStopped(-1), LAND_RESET_MS)
          )
        }, stopAt)
      )
    }

    return () => {
      timers.current.forEach((t) => {
        window.clearTimeout(t)
        window.clearInterval(t)
      })
      timers.current = []
    }
  }, [spinId, anticipation])

  return (
    <div className={`reels ${freeSpins ? 'reels-free' : ''}`} role="grid" aria-label="Slot reels">
      {overlay}
      {cols.map((column, reel) => (
        <div
          key={reel}
          className={`reel ${colSpinning[reel] ? 'reel-spinning' : ''} ${
            justStopped === reel && !colSpinning[reel] ? 'reel-landed' : ''
          }`}
        >
          {colSpinning[reel] ? (
            <div className="reel-window">
              <div
                className="reel-strip"
                style={{ animationDuration: `${0.38 + reel * 0.05}s` } as React.CSSProperties}
              >
                {Array.from({ length: STRIP_GROUPS }, (_, group) => (
                  <div key={group} className="reel-group" aria-hidden="true">
                    {rollStrips[reel].map((symbolId, row) => (
                      <Tile key={row} symbolId={symbolId} reel={reel} row={row} highlight={new Set()} decorative />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            column.map((symbolId, row) => (
              <Tile key={row} symbolId={symbolId} reel={reel} row={row} highlight={highlight} />
            ))
          )}
        </div>
      ))}
    </div>
  )
}
