# Dragon Gold Deluxe 🐉

An original **play-for-fun** Asian-themed slot machine, built as a **React + TypeScript PWA**.
Inspired by classic dragon-and-gold slots (e.g. Spadegaming's *Dragon Gold*) — all code and
artwork here are original and it is **not affiliated with any commercial slot provider**.

> **Virtual credits only.** There is no real-money wagering, deposits, or payouts of any kind.
> 18+ · If gambling stops being fun, visit begambleaware.org

## Game features

- **5 reels × 3 rows, 243 ways to win** — matching symbols on consecutive reels from reel 1
  pay left to right **regardless of their row**; the more symbols in a row (3, 4 or 5), the
  higher the value, and repeats on the same reel multiply the win (payout = symbol value ×
  coin × ways; a spin costs coin × 30)
- **Golden Dragon WILD** appears only on reels 2, 3 and 4 and substitutes for every symbol
  except the Jackpot
- **🏆 Jackpot symbol** pays anywhere; 3+ trigger a **jackpot pick bonus** — choose your prize:
  - 🥉 **Bronze** — 12 free rolls, every win ×1–×3
  - 🥈 **Silver** — 8 free rolls, every win ×2–×4
  - 🥇 **Gold** — 4 free rolls, every win ×3–×6

  During the free rolls a multiplier is drawn for every win; 3+ jackpots retrigger.
- **Gamble feature** — stake a win on a card draw: guess the colour to double (×2) or the
  suit to quadruple (×4); wrong guess loses the stake
- **Anticipation** — when two jackpots have landed, the last reel spins longer for suspense
- Autoplay, adjustable bet, paytable, **game rules popup with the full value table**,
  **live symbol-value chips** (per-way ×3/×4/×5 at the current coin value), rolling-reel spin
  animation, sound effects, and demo-credit top-up when you run dry
- Mobile-first responsive layout: fills the viewport with no scrolling on phone-sized screens
  (safe-area aware, landscape and short-screen compaction)

### Math (simulated, 400k spins)

| Metric | Value |
| --- | --- |
| RTP | ~94% |
| Hit rate | ~60% of spins |
| Jackpot pick trigger | ~0.7% of spins |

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
    config.ts      symbols, paytable, reel strips, jackpot options, bet ladder
    engine.ts      pure slot engine: spins, evaluation, multipliers, gamble draw
  hooks/
    useSlotMachine.ts  game state machine (balance, spins, jackpot pick, free rolls, autoplay)
  components/      Reels, Controls, PaytableModal, RulesModal, JackpotPickModal, SymbolValues
  App.tsx          layout, overlays, keyboard support (space = spin)
scripts/
  generate-icons.mjs   regenerates public/icons/*.png (dependency-free PNG encoder)
tests/
  engine.test.ts   engine unit tests + RTP plausibility simulation
```

### Tuning the math

The engine is fully deterministic given an RNG seed: change `PAYTABLE`, `REEL_STRIPS`,
`JACKPOT_PAYTABLE`, or `JACKPOT_OPTIONS` in `src/game/config.ts`, then run `npm test` — the
RTP simulation test asserts a plausible (80–105%) return-to-player so accidental
misconfiguration fails CI. For a quick standalone measurement run:

```bash
npx tsx scripts/simulate.ts 300000
```
