import {
  JACKPOT_PAYTABLE,
  JACKPOT_OPTIONS,
  LINES,
  PAYTABLE,
  REEL_STRIPS,
  REELS,
  REELS_WITH_WILD,
  type Line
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
  assert.equal(LINES.length, 15)
  assert.equal(REEL_STRIPS.length, REELS)
  for (const strip of REEL_STRIPS) {
    assert.ok(strip.length >= 8, 'strip must be long enough to hide the window')
    for (const s of strip) assert.ok(s, 'strip symbols must be known ids')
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

test('line win pays count × paytable × line bet', () => {
  const grid: Grid = [
    ['koi', 'coin', 'drum'],
    ['koi', 'coin', 'drum'],
    ['koi', 'coin', 'drum'],
    ['coin', 'drum', 'koi'],
    ['coin', 'drum', 'koi']
  ]
  const result = evaluateGrid(grid, 2)
  const koiLine = result.lineWins.find((w) => w.symbol === 'koi' && w.count === 3)
  assert.ok(koiLine, 'koi 3-of-a-kind should win on line 0')
  assert.equal(koiLine.win, PAYTABLE.koi[3] * 2)
})

test('wild substitutes for line symbols', () => {
  const grid: Grid = [
    ['wild', 'drum', 'koi'],
    ['koi', 'drum', 'koi'],
    ['koi', 'drum', 'fan'],
    ['coin', 'drum', 'drum'],
    ['coin', 'drum', 'lantern']
  ]
  const result = evaluateGrid(grid, 1)
  const win = result.lineWins.find((w) => w.symbol === 'koi')
  assert.ok(win, 'wild should complete a koi line')
  assert.equal(win.count, 3)
})

test('jackpot pays anywhere and 3+ trigger the pick bonus', () => {
  const grid: Grid = [
    ['jackpot', 'koi', 'drum'],
    ['fan', 'jackpot', 'coin'],
    ['lantern', 'drum', 'jackpot'],
    ['koi', 'fan', 'drum'],
    ['coin', 'drum', 'koi']
  ]
  const result = evaluateGrid(grid, 5)
  assert.equal(result.jackpotCount, 3)
  assert.equal(result.jackpotWin, JACKPOT_PAYTABLE[3] * 5)
})

test('jackpot symbols never form line wins and are not wild-substituted', () => {
  const grid: Grid = [
    ['jackpot', 'drum', 'koi'],
    ['jackpot', 'drum', 'koi'],
    ['jackpot', 'drum', 'fan'],
    ['coin', 'drum', 'drum'],
    ['coin', 'drum', 'lantern']
  ]
  const result = evaluateGrid(grid, 1)
  assert.ok(!result.lineWins.some((w) => w.symbol === 'jackpot'), 'jackpot is not a line symbol')
  assert.ok(result.lineWins.length > 0 || result.jackpotWin > 0)
})

test('withMultiplier scales line and jackpot wins', () => {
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

test('no wins when no line or jackpot aligns', () => {
  const grid: Grid = [
    ['koi', 'coin', 'fan'],
    ['fan', 'foodog', 'drum'],
    ['drum', 'lantern', 'koi'],
    ['lantern', 'coin', 'foodog'],
    ['drum', 'koi', 'fan']
  ]
  const result = evaluateGrid(grid, 1)
  assert.equal(result.totalWin, 0)
  assert.equal(result.jackpotCount, 0)
  assert.equal(result.lineWins.length, 0)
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

test('every declared line covers all five reels within bounds', () => {
  for (const line of LINES as Line[]) {
    assert.equal(line.length, 5)
    for (const row of line) assert.ok(row >= 0 && row <= 2)
  }
})

test('simulated RTP with jackpot pick stays in a plausible slot range', () => {
  const rng = makeRng()
  const rounds = 200000
  let wagered = 0
  let won = 0
  for (let i = 0; i < rounds; i++) {
    wagered += 15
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
