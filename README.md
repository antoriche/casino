# Dragon Gold Deluxe 🐉

An original **play-for-fun** Asian-themed slot machine, built as a **React + TypeScript PWA**.
Inspired by classic dragon-and-gold slots (e.g. Spadegaming's *Dragon Gold*) — all code and
artwork here are original and it is **not affiliated with any commercial slot provider**.

> **Virtual credits only.** There is no real-money wagering, deposits, or payouts of any kind.
> 18+ · If gambling stops being fun, visit begambleaware.org

## Game features

- **5 reels × 3 rows, 15 fixed paylines**, wins pay left to right
- **Golden Dragon WILD** substitutes for all symbols except the scatter
- **Gold Ingot SCATTER** pays anywhere; 3/4/5 award **8/12/20 free spins**
  - all free-spin wins pay **×2**, free spins can **retrigger**
- **Gamble feature** — stake a win on a card draw: guess the colour to double (×2) or the
  suit to quadruple (×4); wrong guess loses the stake
- **Anticipation** — when two scatters have landed, the last reel spins longer for suspense
- Autoplay, adjustable line bet, paytable with all 15 payline diagrams, **game rules popup**,
  **live symbol-value chips** (tap any chip for the full paytable), rolling-reel spin animation,
  sound effects, and demo-credit top-up when you run dry
- Mobile-first responsive layout: fills the viewport with no scrolling on phone-sized screens
  (safe-area aware, landscape and short-screen compaction)

### Math (simulated, 300k spins)

| Metric | Value |
| --- | --- |
| RTP | ~94.8% |
| Hit rate | ~45% |
| Free-spins trigger | ~0.7% of spins |

## Getting started

```bash
npm install
npm run dev        # dev server
npm test           # engine tests (node:test)
npm run build      # typecheck + production PWA build
npm run preview    # serve the production build
```

Install it as an app from your browser ("Add to Home Screen" / install prompt) — the service
worker precaches all assets so it runs offline.

## Project structure

```
src/
  game/
    config.ts      symbols, paytable, paylines, reel strips, bet ladder
    engine.ts      pure slot engine: spins, evaluation, free spins, gamble draw
  hooks/
    useSlotMachine.ts  game state machine (balance, spins, free spins, gamble, autoplay)
  components/      Reels, Controls, PaytableModal, GambleModal
  App.tsx          layout, overlays, keyboard support (space = spin)
scripts/
  generate-icons.mjs   regenerates public/icons/*.png (dependency-free PNG encoder)
tests/
  engine.test.ts   engine unit tests + RTP plausibility simulation
```

### Tuning the math

The engine is fully deterministic given an RNG seed: change `PAYTABLE`, `REEL_STRIPS`, or
`FREE_SPINS_AWARD` in `src/game/config.ts`, then run `npm test` — the RTP simulation test
asserts a plausible (80–105%) return-to-player so accidental misconfiguration fails CI.
