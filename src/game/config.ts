export const REELS = 5
export const ROWS = 3

export type SymbolId =
  | 'wild'
  | 'scatter'
  | 'koi'
  | 'foodog'
  | 'coin'
  | 'lantern'
  | 'fan'
  | 'drum'

export type SymbolKind = 'wild' | 'scatter' | 'high' | 'low'

export interface SymbolInfo {
  id: SymbolId
  name: string
  kind: SymbolKind
  glyph: string
  color: string
}

export const SYMBOLS: Record<SymbolId, SymbolInfo> = {
  wild: { id: 'wild', name: 'Golden Dragon', kind: 'wild', glyph: '🐉', color: '#ffd54a' },
  scatter: { id: 'scatter', name: 'Gold Ingot', kind: 'scatter', glyph: '🧧', color: '#ff7a45' },
  koi: { id: 'koi', name: 'Koi Carp', kind: 'high', glyph: '🐟', color: '#ff9d5c' },
  foodog: { id: 'foodog', name: 'Foo Dog', kind: 'high', glyph: '🦁', color: '#ffc46b' },
  coin: { id: 'coin', name: 'Lucky Coin', kind: 'high', glyph: '🪙', color: '#f6d365' },
  lantern: { id: 'lantern', name: 'Lantern', kind: 'low', glyph: '🏮', color: '#e2574c' },
  fan: { id: 'fan', name: 'Silk Fan', kind: 'low', glyph: '🎋', color: '#8fd694' },
  drum: { id: 'drum', name: 'Fortune Drum', kind: 'low', glyph: '🥁', color: '#b08cd9' }
}

export type PayRow = Record<3 | 4 | 5, number>

export const PAYTABLE: Record<Exclude<SymbolId, 'scatter'>, PayRow> = {
  wild: { 3: 70, 4: 350, 5: 1400 },
  koi: { 3: 35, 4: 145, 5: 550 },
  foodog: { 3: 22, 4: 90, 5: 360 },
  coin: { 3: 15, 4: 55, 5: 220 },
  lantern: { 3: 11, 4: 36, 5: 110 },
  fan: { 3: 7, 4: 22, 5: 70 },
  drum: { 3: 4, 4: 15, 5: 55 }
}

export const SCATTER_PAYTABLE: PayRow = { 3: 2, 4: 8, 5: 40 }
export const FREE_SPINS_AWARD: PayRow = { 3: 8, 4: 12, 5: 20 }
export const FREE_SPIN_MULTIPLIER = 2

export type Line = [number, number, number, number, number]

export const LINES: Line[] = [
  [1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0],
  [2, 2, 2, 2, 2],
  [0, 1, 2, 1, 0],
  [2, 1, 0, 1, 2],
  [0, 0, 1, 2, 2],
  [2, 2, 1, 0, 0],
  [1, 0, 0, 0, 1],
  [1, 2, 2, 2, 1],
  [0, 1, 1, 1, 0],
  [2, 1, 1, 1, 2],
  [1, 0, 1, 0, 1],
  [1, 2, 1, 2, 1],
  [0, 1, 0, 1, 0],
  [2, 1, 2, 1, 2]
]

export const LINE_BETS = [1, 2, 5, 10, 20, 50] as const

export const REEL_STRIPS: SymbolId[][] = [
  ['koi', 'fan', 'drum', 'lantern', 'coin', 'drum', 'foodog', 'lantern', 'wild', 'coin', 'fan', 'fan', 'coin', 'coin', 'drum', 'fan', 'koi', 'drum', 'lantern', 'lantern', 'drum', 'foodog', 'foodog', 'scatter', 'koi', 'lantern', 'drum', 'fan', 'fan', 'drum', 'lantern', 'fan'],
  ['coin', 'fan', 'fan', 'foodog', 'coin', 'koi', 'fan', 'coin', 'drum', 'scatter', 'drum', 'foodog', 'drum', 'fan', 'lantern', 'koi', 'fan', 'drum', 'drum', 'koi', 'lantern', 'fan', 'lantern', 'drum', 'lantern', 'drum', 'wild', 'lantern', 'foodog', 'fan', 'lantern', 'coin'],
  ['lantern', 'coin', 'lantern', 'lantern', 'drum', 'coin', 'fan', 'lantern', 'koi', 'foodog', 'fan', 'lantern', 'drum', 'koi', 'fan', 'fan', 'lantern', 'fan', 'drum', 'drum', 'wild', 'scatter', 'coin', 'foodog', 'fan', 'foodog', 'drum', 'drum', 'drum', 'coin', 'koi', 'fan'],
  ['drum', 'fan', 'drum', 'foodog', 'fan', 'fan', 'lantern', 'drum', 'koi', 'lantern', 'koi', 'drum', 'coin', 'drum', 'foodog', 'coin', 'fan', 'scatter', 'fan', 'coin', 'lantern', 'fan', 'koi', 'lantern', 'fan', 'drum', 'drum', 'lantern', 'coin', 'wild', 'foodog', 'lantern'],
  ['foodog', 'fan', 'fan', 'foodog', 'fan', 'fan', 'drum', 'fan', 'drum', 'koi', 'drum', 'coin', 'lantern', 'coin', 'koi', 'fan', 'lantern', 'foodog', 'scatter', 'fan', 'koi', 'coin', 'coin', 'lantern', 'drum', 'lantern', 'drum', 'drum', 'wild', 'drum', 'lantern', 'lantern']
]

export const REEL_STOP_MS = 350
export const REEL_STAGGER_MS = 160
export const REEL_LAND_MS = 430
export const ANTICIPATION_MS = 800

export const STARTING_BALANCE = 10000
export const GAMBLE_COLORS = ['red', 'black'] as const
export const GAMBLE_SUITS = ['hearts', 'diamonds', 'clubs', 'spades'] as const

export type GambleColor = (typeof GAMBLE_COLORS)[number]
export type GambleSuit = (typeof GAMBLE_SUITS)[number]
