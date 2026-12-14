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
  koi: { id: 'koi', name: 'Golden Koi', kind: 'high', glyph: '🐟', color: '#7ab8ff' },
  foodog: { id: 'foodog', name: 'Golden Turtle', kind: 'high', glyph: '🐢', color: '#b98cf0' },
  coin: { id: 'coin', name: 'Lucky Coin', kind: 'high', glyph: '🪙', color: '#f6d365' },
  lantern: { id: 'lantern', name: 'Lucky Envelope', kind: 'low', glyph: '🧧', color: '#e2574c' },
  fan: { id: 'fan', name: 'Green Nine', kind: 'low', glyph: '9', color: '#58c96b' },
  drum: { id: 'drum', name: 'Gold Queen', kind: 'low', glyph: 'Q', color: '#f0c34e' }
}

export type PayRow = Record<3 | 4 | 5, number>

export const PAYTABLE: Record<Exclude<SymbolId, 'jackpot'>, PayRow> = {
  wild: { 3: 30, 4: 150, 5: 600 },
  koi: { 3: 15, 4: 62, 5: 232 },
  foodog: { 3: 10, 4: 37, 5: 150 },
  coin: { 3: 6, 4: 23, 5: 94 },
  lantern: { 3: 4, 4: 15, 5: 47 },
  fan: { 3: 3, 4: 10, 5: 30 },
  drum: { 3: 2, 4: 6, 5: 22 }
}

export const JACKPOT_PAYTABLE: PayRow = { 3: 1, 4: 4, 5: 20 }

export const COINS_PER_SPIN = 30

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
    name: 'Green Dragon',
    glyph: '🐉',
    spins: 8,
    multMin: 1,
    multMax: 3,
    description: '8 free rolls · every win ×1 to ×3'
  },
  {
    id: 'silver',
    name: 'Red Dragon',
    glyph: '🐉',
    spins: 6,
    multMin: 2,
    multMax: 4,
    description: '6 free rolls · every win ×2 to ×4'
  },
  {
    id: 'gold',
    name: 'Gold Dragon',
    glyph: '🐉',
    spins: 3,
    multMin: 3,
    multMax: 6,
    description: '3 free rolls · every win ×3 to ×6'
  }
]

export const BETS = [30, 60, 150, 300, 600, 1500] as const

export const REELS_WITH_WILD = [1, 2, 3]

export const REEL_STRIPS: SymbolId[][] = [
  ['fan', 'drum', 'lantern', 'fan', 'drum', 'lantern', 'fan', 'drum', 'coin', 'fan', 'drum', 'lantern', 'fan', 'koi', 'coin', 'drum', 'jackpot', 'fan', 'foodog', 'lantern', 'coin', 'koi', 'drum', 'foodog', 'fan', 'jackpot', 'drum', 'foodog', 'coin', 'fan', 'lantern', 'koi', 'coin'],
  ['fan', 'drum', 'lantern', 'fan', 'drum', 'lantern', 'fan', 'drum', 'lantern', 'coin', 'fan', 'drum', 'lantern', 'foodog', 'koi', 'fan', 'drum', 'coin', 'foodog', 'koi', 'drum', 'fan', 'coin', 'lantern', 'wild', 'drum', 'koi', 'fan', 'lantern', 'foodog', 'jackpot', 'coin'],
  ['drum', 'fan', 'lantern', 'drum', 'fan', 'lantern', 'drum', 'fan', 'lantern', 'coin', 'fan', 'drum', 'koi', 'foodog', 'drum', 'lantern', 'coin', 'fan', 'foodog', 'drum', 'koi', 'coin', 'lantern', 'fan', 'drum', 'coin', 'lantern', 'koi', 'wild', 'fan', 'foodog', 'jackpot'],
  ['fan', 'drum', 'lantern', 'fan', 'drum', 'lantern', 'fan', 'drum', 'coin', 'fan', 'lantern', 'drum', 'fan', 'foodog', 'lantern', 'koi', 'coin', 'drum', 'koi', 'fan', 'lantern', 'coin', 'drum', 'foodog', 'koi', 'drum', 'jackpot', 'lantern', 'fan', 'foodog', 'wild', 'coin'],
  ['fan', 'drum', 'lantern', 'fan', 'drum', 'lantern', 'fan', 'drum', 'lantern', 'fan', 'drum', 'coin', 'fan', 'lantern', 'coin', 'fan', 'jackpot', 'koi', 'foodog', 'drum', 'fan', 'foodog', 'koi', 'drum', 'coin', 'lantern', 'drum', 'coin', 'jackpot', 'fan', 'lantern', 'foodog', 'koi', 'lantern']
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
