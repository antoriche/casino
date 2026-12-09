import {
  REELS,
  ROWS,
  SYMBOLS,
  PAYTABLE,
  JACKPOT_PAYTABLE,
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

export interface WayWin {
  symbol: SymbolId
  count: number
  ways: number
  win: number
  positions: CellPosition[]
}

export interface SpinResult {
  grid: Grid
  wayWins: WayWin[]
  jackpotCount: number
  jackpotWin: number
  jackpotPositions: CellPosition[]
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

const REGULAR_SYMBOLS = ['koi', 'foodog', 'coin', 'lantern', 'fan', 'drum'] as const

type ReelCounts = Record<SymbolId, number>

function countReel(column: SymbolId[]): ReelCounts {
  const counts = {
    wild: 0,
    jackpot: 0,
    koi: 0,
    foodog: 0,
    coin: 0,
    lantern: 0,
    fan: 0,
    drum: 0
  }
  for (const s of column) counts[s]++
  return counts
}

function wildPureColumn(counts: ReelCounts): boolean {
  if (counts.wild === 0 || counts.jackpot > 0) return false
  return REGULAR_SYMBOLS.every((s) => counts[s] === 0)
}

export function evaluateGrid(
  grid: Grid,
  coin: number,
  multiplier = 1
): Omit<SpinResult, 'grid'> {
  const counts = grid.map(countReel)
  const wayWins: WayWin[] = []

  const collectPositions = (reelCount: number, symbol: SymbolId, withNeededWilds: boolean) => {
    const positions: CellPosition[] = []
    for (let reel = 0; reel < reelCount; reel++) {
      for (let row = 0; row < grid[reel].length; row++) {
        const s = grid[reel][row]
        const neededWild = withNeededWilds && s === 'wild' && counts[reel][symbol] === 0
        if (s === symbol || neededWild) {
          positions.push({ reel, row })
        }
      }
    }
    return positions
  }

  let wildStreak = 0
  while (wildStreak < REELS && wildPureColumn(counts[wildStreak])) wildStreak++
  if (wildStreak >= 3) {
    let ways = 1
    for (let reel = 0; reel < wildStreak; reel++) ways *= counts[reel].wild
    const pay = PAYTABLE.wild[wildStreak as 3 | 4 | 5]
    if (pay) {
      wayWins.push({
        symbol: 'wild',
        count: wildStreak,
        ways,
        win: pay * ways * coin * multiplier,
        positions: collectPositions(wildStreak, 'wild', false)
      })
    }
  }

  for (const symbolId of REGULAR_SYMBOLS) {
    let streak = 0
    while (streak < REELS && counts[streak][symbolId] + counts[streak].wild > 0) streak++
    if (streak < 3) continue

    let appearances = 0
    let totalWays = 1
    let pureWildWays = 1
    for (let reel = 0; reel < streak; reel++) {
      appearances += counts[reel][symbolId]
      totalWays *= counts[reel][symbolId] + counts[reel].wild
      pureWildWays *= counts[reel].wild
    }
    const ways = totalWays - pureWildWays
    if (appearances === 0 || ways <= 0) continue

    const pay = PAYTABLE[symbolId][streak as 3 | 4 | 5]
    if (!pay) continue
    wayWins.push({
      symbol: symbolId,
      count: streak,
      ways,
      win: pay * ways * coin * multiplier,
      positions: collectPositions(streak, symbolId, true)
    })
  }

  const jackpotPositions: CellPosition[] = []
  for (let reel = 0; reel < REELS; reel++) {
    for (let row = 0; row < ROWS; row++) {
      if (grid[reel][row] === 'jackpot') jackpotPositions.push({ reel, row })
    }
  }
  const jackpotCount = jackpotPositions.length
  const jackpotWin = (JACKPOT_PAYTABLE[jackpotCount as 3 | 4 | 5] || 0) * coin * multiplier

  const totalWin = wayWins.reduce((sum, w) => sum + w.win, 0) + jackpotWin

  return { wayWins, jackpotCount, jackpotWin, jackpotPositions, totalWin }
}

export function playSpin(rng: Rng, coin: number, multiplier = 1): SpinResult {
  const grid = spinGrid(rng)
  return { grid, ...evaluateGrid(grid, coin, multiplier) }
}

export function withMultiplier(result: Omit<SpinResult, 'grid'>, multiplier: number) {
  if (multiplier === 1) return result
  return {
    ...result,
    wayWins: result.wayWins.map((w) => ({ ...w, win: w.win * multiplier })),
    jackpotWin: result.jackpotWin * multiplier,
    totalWin: result.totalWin * multiplier
  }
}

export function drawMultiplier(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1))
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
