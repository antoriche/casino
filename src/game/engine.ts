import {
  REELS,
  ROWS,
  SYMBOLS,
  PAYTABLE,
  SCATTER_PAYTABLE,
  FREE_SPINS_AWARD,
  FREE_SPIN_MULTIPLIER,
  LINES,
  REEL_STRIPS,
  GAMBLE_SUITS,
  type SymbolId,
  type GambleSuit
} from './config'

export type Rng = () => number

export function makeRng(random: () => number = Math.random): Rng {
  return random
}

export interface CellPosition {
  reel: number
  row: number
}

export type Grid = SymbolId[][]

export interface LineWin {
  line: number
  symbol: SymbolId
  count: number
  win: number
  positions: CellPosition[]
}

export interface SpinResult {
  grid: Grid
  lineWins: LineWin[]
  scatterCount: number
  scatterWin: number
  scatterPositions: CellPosition[]
  freeSpinsAwarded: number
  totalWin: number
}

function spinReel(strip: SymbolId[], rng: Rng): SymbolId[] {
  const stop = Math.floor(rng() * strip.length)
  const column: SymbolId[] = []
  for (let row = 0; row < ROWS; row++) {
    column.push(strip[(stop + row) % strip.length])
  }
  return column
}

export function spinGrid(rng: Rng): Grid {
  const grid: Grid = []
  for (let reel = 0; reel < REELS; reel++) {
    grid.push(spinReel(REEL_STRIPS[reel], rng))
  }
  return grid
}

interface BestLinePay {
  symbol: SymbolId
  count: number
  pay: number
}

function bestLinePay(symbolId: Exclude<SymbolId, 'scatter'>, window: SymbolId[]): BestLinePay | null {
  let count = 0
  for (const cell of window) {
    if (cell === symbolId || (cell === 'wild' && symbolId !== 'wild')) {
      count++
    } else {
      break
    }
  }
  if (count < 3) return null
  const pay = PAYTABLE[symbolId]?.[count as 3 | 4 | 5]
  if (!pay) return null
  return { symbol: symbolId, count, pay }
}

export function evaluateGrid(grid: Grid, lineBet: number, multiplier = 1): Omit<SpinResult, 'grid'> {
  const lineWins: LineWin[] = []

  LINES.forEach((line, lineIndex) => {
    const window = line.map((row, reel) => grid[reel][row])
    const candidates = new Set(
      window.filter((s): s is Exclude<SymbolId, 'scatter'> => s !== 'scatter')
    )
    let best: BestLinePay | null = null
    for (const symbolId of candidates) {
      const result = bestLinePay(symbolId, window)
      if (result && (!best || result.pay > best.pay)) {
        best = result
      }
    }
    if (best) {
      const positions: CellPosition[] = line
        .slice(0, best.count)
        .map((row, reel) => ({ reel, row }))
      lineWins.push({
        line: lineIndex,
        symbol: best.symbol,
        count: best.count,
        win: best.pay * lineBet * multiplier,
        positions
      })
    }
  })

  const scatterPositions: CellPosition[] = []
  for (let reel = 0; reel < REELS; reel++) {
    for (let row = 0; row < ROWS; row++) {
      if (grid[reel][row] === 'scatter') scatterPositions.push({ reel, row })
    }
  }
  const scatterCount = scatterPositions.length
  const scatterWin = (SCATTER_PAYTABLE[scatterCount as 3 | 4 | 5] || 0) * lineBet * multiplier
  const freeSpinsAwarded = FREE_SPINS_AWARD[scatterCount as 3 | 4 | 5] || 0

  const totalWin = lineWins.reduce((sum, w) => sum + w.win, 0) + scatterWin

  return { lineWins, scatterCount, scatterWin, scatterPositions, freeSpinsAwarded, totalWin }
}

export function playSpin(rng: Rng, lineBet: number, multiplier = 1): SpinResult {
  const grid = spinGrid(rng)
  return { grid, ...evaluateGrid(grid, lineBet, multiplier) }
}

export interface GambleCard {
  suit: GambleSuit
  color: 'red' | 'black'
}

export function drawGambleCard(rng: Rng): GambleCard {
  const suit = GAMBLE_SUITS[Math.floor(rng() * GAMBLE_SUITS.length)]
  const color = suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black'
  return { suit, color }
}

export function symbolInfo(id: SymbolId) {
  return SYMBOLS[id]
}

export { FREE_SPIN_MULTIPLIER }
