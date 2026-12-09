export const REELS = 5
export const ROWS = 3

export type SymbolId =
  | 'wild'
  | 'jackpot'
  | 'koi'
  | 'foodog'
  | 'coin'
  | 'lantern'
  | 'fan'
  | 'drum'

export type SymbolKind = 'wild' | 'jackpot' | 'high' | 'low'

export interface SymbolInfo {
  id: SymbolId
  name: string
  kind: SymbolKind
  glyph: string
  color: string
}

export const SYMBOLS: Record<SymbolId, SymbolInfo> = {
  wild: { id: 'wild', name: 'Golden Dragon', kind: 'wild', glyph: '🐉', color: '#ffd54a' },
  jackpot: { id: 'jackpot', name: 'Jackpot', kind: 'jackpot', glyph: '🏆', color: '#ff5a5a' },
  koi: { id: 'koi', name: 'Koi Carp', kind: 'high', glyph: '🐟', color: '#ff9d5c' },
  foodog: { id: 'foodog', name: 'Foo Dog', kind: 'high', glyph: '🦁', color: '#ffc46b' },
  coin: { id: 'coin', name: 'Lucky Coin', kind: 'high', glyph: '🪙', color: '#f6d365' },
  lantern: { id: 'lantern', name: 'Lantern', kind: 'low', glyph: '🏮', color: '#e2574c' },
  fan: { id: 'fan', name: 'Silk Fan', kind: 'low', glyph: '🎋', color: '#8fd694' },
  drum: { id: 'drum', name: 'Fortune Drum', kind: 'low', glyph: '🥁', color: '#b08cd9' }
}

export type PayRow = Record<3 | 4 | 5, number>

export const PAYTABLE: Record<Exclude<SymbolId, 'jackpot'>, PayRow> = {
  wild: { 3: 80, 4: 400, 5: 1600 },
  koi: { 3: 40, 4: 165, 5: 620 },
  foodog: { 3: 25, 4: 100, 5: 400 },
  coin: { 3: 17, 4: 62, 5: 250 },
  lantern: { 3: 12, 4: 40, 5: 125 },
  fan: { 3: 8, 4: 25, 5: 80 },
  drum: { 3: 5, 4: 17, 5: 60 }
}

export const JACKPOT_PAYTABLE: PayRow = { 3: 2, 4: 8, 5: 40 }

export interface JackpotOption {
  id: 'bronze' | 'silver' | 'gold'
  name: string
  glyph: string
  spins: number
  multMin: number
  multMax: number
  description: string
}

export const JACKPOT_OPTIONS: JackpotOption[] = [
  {
    id: 'bronze',
    name: 'Bronze Jackpot',
    glyph: '🥉',
    spins: 12,
    multMin: 1,
    multMax: 3,
    description: '12 free rolls · every win ×1 to ×3'
  },
  {
    id: 'silver',
    name: 'Silver Jackpot',
    glyph: '🥈',
    spins: 8,
    multMin: 2,
    multMax: 4,
    description: '8 free rolls · every win ×2 to ×4'
  },
  {
    id: 'gold',
    name: 'Gold Jackpot',
    glyph: '🥇',
    spins: 4,
    multMin: 3,
    multMax: 6,
    description: '4 free rolls · every win ×3 to ×6'
  }
]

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

export const REELS_WITH_WILD = [1, 2, 3]

export const REEL_STRIPS: SymbolId[][] = [
  ['koi', 'fan', 'drum', 'lantern', 'coin', 'drum', 'foodog', 'lantern', 'fan', 'coin', 'fan', 'fan', 'coin', 'coin', 'drum', 'fan', 'koi', 'drum', 'lantern', 'lantern', 'drum', 'foodog', 'foodog', 'jackpot', 'koi', 'lantern', 'drum', 'fan', 'fan', 'drum', 'lantern', 'fan'],
  ['coin', 'fan', 'fan', 'foodog', 'coin', 'koi', 'fan', 'coin', 'drum', 'jackpot', 'drum', 'foodog', 'drum', 'fan', 'lantern', 'koi', 'fan', 'drum', 'drum', 'koi', 'lantern', 'fan', 'lantern', 'drum', 'lantern', 'drum', 'wild', 'lantern', 'foodog', 'fan', 'lantern', 'coin'],
  ['lantern', 'coin', 'lantern', 'lantern', 'drum', 'coin', 'fan', 'lantern', 'koi', 'foodog', 'fan', 'lantern', 'drum', 'koi', 'fan', 'fan', 'lantern', 'fan', 'drum', 'drum', 'wild', 'jackpot', 'coin', 'foodog', 'fan', 'foodog', 'drum', 'drum', 'drum', 'coin', 'koi', 'fan'],
  ['drum', 'fan', 'drum', 'foodog', 'fan', 'fan', 'lantern', 'drum', 'koi', 'lantern', 'koi', 'drum', 'coin', 'drum', 'foodog', 'coin', 'fan', 'jackpot', 'fan', 'coin', 'lantern', 'fan', 'koi', 'lantern', 'fan', 'drum', 'drum', 'lantern', 'coin', 'wild', 'foodog', 'lantern'],
  ['foodog', 'fan', 'fan', 'foodog', 'fan', 'fan', 'drum', 'fan', 'drum', 'koi', 'drum', 'coin', 'lantern', 'coin', 'koi', 'fan', 'lantern', 'foodog', 'jackpot', 'fan', 'koi', 'coin', 'coin', 'lantern', 'drum', 'lantern', 'drum', 'drum', 'fan', 'drum', 'lantern', 'lantern']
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
