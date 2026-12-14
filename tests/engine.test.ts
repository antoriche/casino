import {
  COINS_PER_SPIN,
  JACKPOT_PAYTABLE,
  JACKPOT_OPTIONS,
  PAYTABLE,
  REEL_STRIPS,
  REELS,
  REELS_WITH_WILD
} from '../src/game/config'
import {
  spinGrid,
  evaluateGrid,
  playSpin,
  drawGambleCard,
  drawMultiplier,
  withMultiplier,
  makeRng,
  type Grid
} from '../src/game/engine'
import assert from 'node:assert/strict'
import { test } from 'node:test'

function fixedRng(sequence: number[]) {
  let i = 0
  return () => sequence[i++ % sequence.length]
}

test('reel strips are valid and long enough', () => {
  assert.equal(REEL_STRIPS.length, REELS)
  for (const strip of REEL_STRIPS) {
    assert.ok(strip.length >= 8, 'strip must be long enough to hide the window')
    for (const s of strip) assert.ok(s, 'strip symbols must be known ids')
  }
})

test('no reel strip shows the same symbol twice in a window', () => {
  for (const strip of REEL_STRIPS) {
    for (let i = 0; i < strip.length; i++) {
      const window = new Set([
        strip[i],
        strip[(i + 1) % strip.length],
        strip[(i + 2) % strip.length]
      ])
      assert.equal(window.size, 3, `strip window at ${i} repeats a symbol`)
    }
  }
})

test('spun reels never repeat a symbol', () => {
  const rng = makeRng()
  for (let i = 0; i < 300; i++) {
    for (const column of spinGrid(rng)) {
      assert.equal(new Set(column).size, 3)
    }
  }
})

test('wild only appears on reels 2, 3 and 4', () => {
  REEL_STRIPS.forEach((strip, reel) => {
    if (REELS_WITH_WILD.includes(reel)) {
      assert.ok(strip.includes('wild'), `reel ${reel + 1} must carry the wild`)
    } else {
      assert.ok(!strip.includes('wild'), `reel ${reel + 1} must not carry the wild`)
    }
  })
})

test('grid has 5 reels of 3 rows with known symbols', () => {
  const rng = makeRng()
  const grid = spinGrid(rng)
  assert.equal(grid.length, 5)
  for (const column of grid) {
    assert.equal(column.length, 3)
    for (const s of column) assert.ok(typeof s === 'string' && s.length > 0)
  }
})

test('ways win pays on adjacent reels regardless of row', () => {
  const grid: Grid = [
    ['koi', 'lantern', 'fan'],
    ['fan', 'foodog', 'drum'],
    ['fan', 'koi', 'drum'],
    ['lantern', 'drum', 'koi'],
    ['drum', 'koi', 'lantern']
  ]
  const result = evaluateGrid(grid, 2)
  const fanWin = result.wayWins.find((w) => w.symbol === 'fan')
  assert.ok(fanWin, 'fans on reels 1-3 on different rows should win')
  assert.equal(fanWin.count, 3)
  assert.equal(fanWin.ways, 1)
  assert.equal(fanWin.win, PAYTABLE.fan[3] * 2)
})

test('ways multiply when a symbol repeats on the same reel', () => {
  const grid: Grid = [
    ['koi', 'koi', 'drum'],
    ['koi', 'drum', 'fan'],
    ['koi', 'foodog', 'lantern'],
    ['lantern', 'drum', 'fan'],
    ['drum', 'foodog', 'lantern']
  ]
  const result = evaluateGrid(grid, 1)
  const koiWin = result.wayWins.find((w) => w.symbol === 'koi')
  assert.ok(koiWin, 'koi on the first three reels should win')
  assert.equal(koiWin.count, 3)
  assert.equal(koiWin.ways, 2)
  assert.equal(koiWin.win, PAYTABLE.koi[3] * 2)
})

test('streak stops at the first reel without the symbol or a wild', () => {
  const grid: Grid = [
    ['koi', 'foodog', 'drum'],
    ['koi', 'foodog', 'drum'],
    ['koi', 'foodog', 'drum'],
    ['fan', 'foodog', 'lantern'],
    ['koi', 'foodog', 'drum']
  ]
  const result = evaluateGrid(grid, 1)
  const koiWin = result.wayWins.find((w) => w.symbol === 'koi')
  assert.ok(koiWin, 'koi should still win on the first three reels')
  assert.equal(koiWin.count, 3)
  assert.ok(!result.wayWins.some((w) => w.symbol === 'koi' && w.count > 3))
})

test('wild substitutes for way symbols and counts towards ways', () => {
  const grid: Grid = [
    ['koi', 'koi', 'drum'],
    ['wild', 'drum', 'fan'],
    ['koi', 'foodog', 'lantern'],
    ['foodog', 'drum', 'lantern'],
    ['drum', 'foodog', 'lantern']
  ]
  const result = evaluateGrid(grid, 1)
  const koiWin = result.wayWins.find((w) => w.symbol === 'koi')
  assert.ok(koiWin, 'wild should complete a koi way')
  assert.equal(koiWin.count, 3)
  assert.equal(koiWin.ways, 2)
})

test('a run of dragons alone pays the wild table', () => {
  const grid: Grid = [
    ['wild', 'wild', 'wild'],
    ['wild', 'wild', 'wild'],
    ['wild', 'wild', 'wild'],
    ['jackpot', 'jackpot', 'jackpot'],
    ['jackpot', 'jackpot', 'jackpot']
  ]
  const result = evaluateGrid(grid, 1)
  const wildWin = result.wayWins.find((w) => w.symbol === 'wild')
  assert.ok(wildWin, 'three dragons should pay the wild values')
  assert.equal(wildWin.count, 3)
  assert.equal(wildWin.ways, 27)
  assert.equal(wildWin.win, PAYTABLE.wild[3] * 27)
  assert.ok(result.wayWins.every((w) => w.symbol === 'wild'),
    'the pure dragon run must not double-pay other symbols')
})

test('the dragon is highlighted only when the win needs it', () => {
  const notNeeded: Grid = [
    ['koi', 'drum', 'fan'],
    ['koi', 'wild', 'lantern'],
    ['koi', 'fan', 'lantern'],
    ['drum', 'foodog', 'lantern'],
    ['drum', 'fan', 'foodog']
  ]
  const res1 = evaluateGrid(notNeeded, 1)
  const natural = res1.wayWins.find((w) => w.symbol === 'koi')
  assert.ok(natural, 'three koi should win without the dragon')
  assert.ok(!natural.positions.some((p) => p.reel === 1 && p.row === 1),
    'a dragon next to a complete win must not be highlighted')

  const needed: Grid = [
    ['koi', 'drum', 'fan'],
    ['wild', 'lantern', 'drum'],
    ['koi', 'foodog', 'lantern'],
    ['drum', 'fan', 'lantern'],
    ['drum', 'fan', 'foodog']
  ]
  const res2 = evaluateGrid(needed, 1)
  const substituted = res2.wayWins.find((w) => w.symbol === 'koi')
  assert.ok(substituted, 'the dragon should complete the koi win')
  assert.ok(substituted.positions.some((p) => p.reel === 1 && p.row === 0),
    'a dragon doing the substituting must be highlighted')
})

test('jackpot pays anywhere and 3+ trigger the pick bonus', () => {
  const grid: Grid = [
    ['jackpot', 'koi', 'drum'],
    ['fan', 'jackpot', 'koi'],
    ['lantern', 'drum', 'jackpot'],
    ['koi', 'fan', 'drum'],
    ['lantern', 'drum', 'koi']
  ]
  const result = evaluateGrid(grid, 5)
  assert.equal(result.jackpotCount, 3)
  assert.equal(result.jackpotWin, JACKPOT_PAYTABLE[3] * 5)
})

test('jackpot symbols never form way wins and are not wild-substituted', () => {
  const grid: Grid = [
    ['jackpot', 'drum', 'koi'],
    ['jackpot', 'drum', 'koi'],
    ['jackpot', 'drum', 'fan'],
    ['koi', 'drum', 'drum'],
    ['fan', 'drum', 'lantern']
  ]
  const result = evaluateGrid(grid, 1)
  assert.ok(!result.wayWins.some((w) => w.symbol === 'jackpot'), 'jackpot is not a way symbol')
  assert.equal(result.jackpotCount, 3)
  assert.equal(result.jackpotWin, JACKPOT_PAYTABLE[3])
})

test('no wins when no symbol repeats on consecutive reels', () => {
  const grid: Grid = [
    ['koi', 'drum', 'fan'],
    ['koi', 'foodog', 'lantern'],
    ['drum', 'foodog', 'fan'],
    ['koi', 'drum', 'lantern'],
    ['fan', 'foodog', 'lantern']
  ]
  const result = evaluateGrid(grid, 1)
  assert.equal(result.totalWin, 0)
  assert.equal(result.jackpotCount, 0)
  assert.equal(result.wayWins.length, 0)
})

test('independent symbols win simultaneously and add up', () => {
  const grid: Grid = [
    ['koi', 'drum', 'fan'],
    ['koi', 'drum', 'fan'],
    ['koi', 'drum', 'lantern'],
    ['foodog', 'lantern', 'foodog'],
    ['koi', 'fan', 'drum']
  ]
  const result = evaluateGrid(grid, 1)
  const total = result.wayWins.reduce((sum, w) => sum + w.win, 0)
  assert.equal(total, result.totalWin)
  const koiWin = result.wayWins.find((w) => w.symbol === 'koi')
  const drumWin = result.wayWins.find((w) => w.symbol === 'drum')
  assert.ok(koiWin && drumWin, 'koi and drum should both win')
  assert.equal(result.totalWin, PAYTABLE.koi[3] + PAYTABLE.drum[3])
})

test('withMultiplier scales way and jackpot wins', () => {
  const rng = fixedRng([0, 0.2, 0.4, 0.6, 0.8])
  const base = playSpin(rng, 10)
  const scaled = withMultiplier(base, 3)
  assert.equal(scaled.totalWin, base.totalWin * 3)
})

test('drawn multipliers stay inside the chosen jackpot range', () => {
  const rng = makeRng()
  for (const option of JACKPOT_OPTIONS) {
    for (let i = 0; i < 200; i++) {
      const m = drawMultiplier(rng, option.multMin, option.multMax)
      assert.ok(m >= option.multMin && m <= option.multMax)
    }
  }
})

test('gamble card draws are well-formed', () => {
  const rng = makeRng()
  for (let i = 0; i < 100; i++) {
    const card = drawGambleCard(rng)
    assert.ok(['red', 'black'].includes(card.color))
    assert.ok(['hearts', 'diamonds', 'clubs', 'spades'].includes(card.suit))
    if (card.suit === 'hearts' || card.suit === 'diamonds') assert.equal(card.color, 'red')
    if (card.suit === 'clubs' || card.suit === 'spades') assert.equal(card.color, 'black')
  }
})

test('simulated RTP with jackpot pick stays in a plausible slot range', () => {
  const rng = makeRng()
  const rounds = 200000
  let wagered = 0
  let won = 0
  for (let i = 0; i < rounds; i++) {
    wagered += COINS_PER_SPIN
    const spin = playSpin(rng, 1)
    won += spin.totalWin
    if (spin.jackpotCount >= 3) {
      const option = JACKPOT_OPTIONS[Math.floor(rng() * JACKPOT_OPTIONS.length)]
      const avgMult = (option.multMin + option.multMax) / 2
      let spins = option.spins
      let guard = 0
      while (spins > 0 && guard < 200) {
        const fs = playSpin(rng, 1)
        won += fs.totalWin * avgMult
        if (fs.jackpotCount >= 3) spins += option.spins
        spins--
        guard++
      }
    }
  }
  const rtp = won / wagered
  assert.ok(rtp > 0.8 && rtp < 1.05, `RTP ${rtp.toFixed(3)} out of plausible range`)
})

test('100k-spin simulation keeps a minimum hit rate and jackpot trigger rate', () => {
  const rng = makeRng()
  const rounds = 100000
  let hits = 0
  let triggers = 0
  for (let i = 0; i < rounds; i++) {
    const spin = playSpin(rng, 1)
    if (spin.totalWin > 0) hits++
    if (spin.jackpotCount >= 3) triggers++
  }
  const hitRate = hits / rounds
  const triggerRate = triggers / rounds
  assert.ok(
    hitRate >= 0.7,
    `hit rate ${(hitRate * 100).toFixed(1)}% below 70% over ${rounds} spins`
  )
  assert.ok(
    triggerRate >= 0.01,
    `jackpot trigger rate ${(triggerRate * 100).toFixed(2)}% below 1% (1 in 100) over ${rounds} spins`
  )
})
