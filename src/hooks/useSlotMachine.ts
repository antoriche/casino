import { useCallback, useEffect, useRef, useState } from 'react'
import {
  LINE_BETS,
  LINES,
  REELS,
  REEL_LAND_MS,
  REEL_STAGGER_MS,
  REEL_STOP_MS,
  ANTICIPATION_MS,
  STARTING_BALANCE,
  FREE_SPIN_MULTIPLIER
} from '../game/config'
import {
  drawGambleCard,
  makeRng,
  playSpin,
  type Grid,
  type SpinResult
} from '../game/engine'
import { sfx } from '../sound'

const LINE_COUNT = LINES.length
const BALANCE_KEY = 'dgd-balance'
const MIN_BET = LINE_BETS[0] * LINE_COUNT

export type Phase = 'idle' | 'spinning' | 'gambling'

export interface FreeSpinsState {
  remaining: number
  total: number
  won: number
}

export interface GambleState {
  amount: number
  lastCard: { suit: string; color: 'red' | 'black' } | null
  lastOutcome: 'win' | 'lose' | null
  history: { suit: string; color: 'red' | 'black'; win: boolean }[]
}

function loadBalance(): number {
  try {
    const raw = localStorage.getItem(BALANCE_KEY)
    const parsed = raw ? Number.parseInt(raw, 10) : Number.NaN
    if (Number.isFinite(parsed) && parsed >= 0) return parsed
  } catch {
    /* storage unavailable */
  }
  return STARTING_BALANCE
}

function persistBalance(value: number) {
  try {
    localStorage.setItem(BALANCE_KEY, String(value))
  } catch {
    /* storage unavailable */
  }
}

function randomGrid(): Grid {
  return playSpin(makeRng(), 1).grid
}

export function useSlotMachine() {
  const [balance, setBalance] = useState(loadBalance)
  const [betIndex, setBetIndex] = useState(2)
  const [grid, setGrid] = useState<Grid>(randomGrid)
  const [spinId, setSpinId] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<SpinResult | null>(null)
  const [lastWin, setLastWin] = useState(0)
  const [winIndex, setWinIndex] = useState(0)
  const [freeSpins, setFreeSpins] = useState<FreeSpinsState | null>(null)
  const [fsIntro, setFsIntro] = useState<number | null>(null)
  const [fsOutro, setFsOutro] = useState<number | null>(null)
  const [autoplay, setAutoplay] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [gamble, setGamble] = useState<GambleState | null>(null)
  const [anticipation, setAnticipation] = useState(false)

  const lineBet = LINE_BETS[betIndex]
  const totalBet = lineBet * LINE_COUNT

  const balanceRef = useRef(balance)
  balanceRef.current = balance
  const lineBetRef = useRef(lineBet)
  lineBetRef.current = lineBet
  const spinningRef = useRef(spinning)
  spinningRef.current = spinning
  const freeSpinsRef = useRef(freeSpins)
  freeSpinsRef.current = freeSpins
  const gambleRef = useRef(gamble)
  gambleRef.current = gamble
  const fsIntroRef = useRef(fsIntro)
  fsIntroRef.current = fsIntro
  const fsOutroRef = useRef(fsOutro)
  fsOutroRef.current = fsOutro
  const autoplayRef = useRef(autoplay)
  autoplayRef.current = autoplay

  const spinIdRef = useRef(0)
  const pendingRef = useRef<{ result: SpinResult; wasFree: boolean } | null>(null)
  const timerRef = useRef<number | null>(null)

  const busy = spinning || fsIntro !== null || fsOutro !== null || gamble !== null

  const applyResult = useCallback((appliedSpinId: number) => {
    const pending = pendingRef.current
    if (!pending || appliedSpinId !== spinIdRef.current) return
    pendingRef.current = null
    const { result: spin, wasFree } = pending

    setSpinning(false)
    setGrid(spin.grid)
    setResult(spin)
    setWinIndex(0)

    if (spin.totalWin > 0) {
      setBalance((b) => {
        const next = b + spin.totalWin
        persistBalance(next)
        return next
      })
      setLastWin(spin.totalWin)
      if (spin.totalWin >= 50 * lineBetRef.current * 15) sfx.bigWin()
      else sfx.win()
    }

    const fs = freeSpinsRef.current
    if (wasFree && fs) {
      const remaining = fs.remaining - 1
      const won = fs.won + spin.totalWin
      const extra = spin.freeSpinsAwarded
      if (remaining > 0 || extra > 0) {
        const next = { remaining: remaining + extra, total: fs.total + extra, won }
        freeSpinsRef.current = next
        setFreeSpins(next)
      } else {
        freeSpinsRef.current = null
        setFreeSpins(null)
        setFsOutro(won)
      }
    } else if (spin.freeSpinsAwarded > 0) {
      sfx.bigWin()
      fsIntroRef.current = spin.freeSpinsAwarded
      setFsIntro(spin.freeSpinsAwarded)
    }
  }, [])

  const spin = useCallback(() => {
    if (spinningRef.current || gambleRef.current || fsIntroRef.current !== null || fsOutroRef.current !== null) {
      return
    }
    const fs = freeSpinsRef.current
    if (!fs) {
      if (balanceRef.current < lineBetRef.current * LINE_COUNT) {
        setMessage('Not enough credits. Lower your bet or top up.')
        setAutoplay(false)
        sfx.lose()
        return
      }
      setBalance((b) => {
        const next = b - lineBetRef.current * LINE_COUNT
        persistBalance(next)
        return next
      })
    }
    setMessage(null)
    setLastWin(0)
    setResult(null)
    setSpinning(true)
    sfx.click()
    const nextSpinId = spinIdRef.current + 1
    spinIdRef.current = nextSpinId
    const fresh = playSpin(makeRng(), lineBetRef.current, fs ? FREE_SPIN_MULTIPLIER : 1)
    pendingRef.current = { result: fresh, wasFree: !!fs }
    const anticipate = fresh.scatterPositions.filter((p) => p.reel < REELS - 1).length >= 2
    setAnticipation(anticipate)
    const duration =
      REEL_STOP_MS + (REELS - 1) * REEL_STAGGER_MS + REEL_LAND_MS + (anticipate ? ANTICIPATION_MS : 0)
    timerRef.current = window.setTimeout(() => applyResult(nextSpinId), duration)
    setGrid(fresh.grid)
    setSpinId(nextSpinId)
  }, [applyResult])

  const startFreeSpins = useCallback(() => {
    if (fsIntroRef.current === null) return
    const session = { remaining: fsIntroRef.current, total: fsIntroRef.current, won: 0 }
    freeSpinsRef.current = session
    setFreeSpins(session)
    fsIntroRef.current = null
    setFsIntro(null)
  }, [])

  const closeFreeSpinsOutro = useCallback(() => {
    fsOutroRef.current = null
    setFsOutro(null)
  }, [])

  const changeBet = useCallback((delta: number) => {
    if (spinningRef.current || freeSpinsRef.current) return
    setBetIndex((i) => {
      const next = Math.min(LINE_BETS.length - 1, Math.max(0, i + delta))
      if (next !== i) sfx.click()
      return next
    })
  }, [])

  const toggleAutoplay = useCallback(() => {
    setAutoplay((a) => !a)
    sfx.click()
  }, [])

  const topUp = useCallback(() => {
    setBalance((b) => {
      const next = b + STARTING_BALANCE
      persistBalance(next)
      return next
    })
    setMessage('Demo credits topped up. Have fun!')
    sfx.coin()
  }, [])

  const openGamble = useCallback(() => {
    if (lastWin <= 0 || spinningRef.current || freeSpinsRef.current) return
    const stake = lastWin
    setBalance((b) => {
      const next = b - stake
      persistBalance(next)
      return next
    })
    setLastWin(0)
    setGamble({ amount: stake, lastCard: null, lastOutcome: null, history: [] })
    sfx.click()
  }, [lastWin])

  const pickGamble = useCallback((mode: 'color' | 'suit', choice: string) => {
    const current = gambleRef.current
    if (!current || current.lastOutcome === 'lose') return
    const card = drawGambleCard(makeRng())
    const win = mode === 'color' ? card.color === choice : card.suit === choice
    const amount = win ? current.amount * (mode === 'color' ? 2 : 4) : 0
    setGamble({
      amount,
      lastCard: card,
      lastOutcome: win ? 'win' : 'lose',
      history: [...current.history, { ...card, win }]
    })
    if (win) sfx.coin()
    else sfx.lose()
  }, [])

  const collectGamble = useCallback(() => {
    const current = gambleRef.current
    if (!current) return
    if (current.amount > 0) {
      setBalance((b) => {
        const next = b + current.amount
        persistBalance(next)
        return next
      })
      setLastWin(current.amount)
    }
    setGamble(null)
    sfx.coin()
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!result || result.lineWins.length === 0) return
    const id = window.setInterval(() => {
      setWinIndex((i) => (i + 1) % result.lineWins.length)
    }, 900)
    return () => window.clearInterval(id)
  }, [result])

  useEffect(() => {
    if (!freeSpins || spinning || fsIntro !== null || fsOutro !== null || gamble) return
    const id = window.setTimeout(spin, 600)
    return () => window.clearTimeout(id)
  }, [freeSpins, spinning, fsIntro, fsOutro, gamble, spinId, spin])

  useEffect(() => {
    if (!autoplay || busy || freeSpins) return
    if (balanceRef.current < totalBet) {
      setAutoplay(false)
      return
    }
    const id = window.setTimeout(spin, 700)
    return () => window.clearTimeout(id)
  }, [autoplay, busy, freeSpins, totalBet, spin, spinId])

  const canGamble = lastWin > 0 && !spinning && !freeSpins && fsIntro === null && fsOutro === null && gamble === null
  const canSpin = !busy
  const topUpNeeded = balance < MIN_BET && !busy

  return {
    balance,
    betIndex,
    lineBet,
    totalBet,
    grid,
    spinId,
    spinning,
    result,
    lastWin,
    winIndex,
    freeSpins,
    fsIntro,
    fsOutro,
    autoplay,
    message,
    gamble,
    anticipation,
    phase: (spinning ? 'spinning' : gamble ? 'gambling' : 'idle') as Phase,
    canSpin,
    canGamble,
    topUpNeeded,
    spin,
    changeBet,
    toggleAutoplay,
    topUp,
    startFreeSpins,
    closeFreeSpinsOutro,
    openGamble,
    pickGamble,
    collectGamble
  }
}
