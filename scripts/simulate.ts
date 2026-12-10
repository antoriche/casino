import { COINS_PER_SPIN, JACKPOT_OPTIONS, PAYTABLE, JACKPOT_PAYTABLE } from '../src/game/config'
import { makeRng, playSpin } from '../src/game/engine'

const rounds = Number(process.argv[2] ?? 200000)
const rng = makeRng()
let wagered = 0
let won = 0
let spinsPlayed = 0
let hits = 0
let triggers = 0

for (let i = 0; i < rounds; i++) {
  wagered += COINS_PER_SPIN
  spinsPlayed++
  const spin = playSpin(rng, 1)
  if (spin.totalWin > 0) hits++
  won += spin.totalWin
  if (spin.jackpotCount >= 3) {
    triggers++
    const option = JACKPOT_OPTIONS[Math.floor(rng() * JACKPOT_OPTIONS.length)]
    const avgMult = (option.multMin + option.multMax) / 2
    let spins = option.spins
    let guard = 0
    while (spins > 0 && guard < 200) {
      spinsPlayed++
      const fs = playSpin(rng, 1)
      const fsWin = fs.totalWin * avgMult
      won += fsWin
      if (fsWin > 0) hits++
      if (fs.jackpotCount >= 3) spins += option.spins
      spins--
      guard++
    }
  }
}

console.log('RTP', (won / wagered).toFixed(4))
console.log('hit rate', (hits / spinsPlayed).toFixed(4))
console.log('jackpot trigger', (triggers / rounds).toFixed(5))
console.log('paytable', JSON.stringify(PAYTABLE), JSON.stringify(JACKPOT_PAYTABLE))
