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
  type JackpotOption
} from '../game/config'
import {
  drawGambleCard,
  drawMultiplier,
  makeRng,
  playSpin,
  withMultiplier,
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
  multMin: number
  multMax: number
  name: string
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
  const [lastMultiplier, setLastMultiplier] = useState(1)
  const [winIndex, setWinIndex] = useState(0)
  const [freeSpins, setFreeSpins] = useState<FreeSpinsState | null>(null)
  const [jackpotPick, setJackpotPick] = useState(false)
  const [fsOutro, setFsOutro] = useState<{ won: number; name: string } | null>(null)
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
  const jackpotPickRef = useRef(jackpotPick)
  jackpotPickRef.current = jackpotPick
  const fsOutroRef = useRef(fsOutro)
  fsOutroRef.current = fsOutro
  const autoplayRef = useRef(autoplay)
  autoplayRef.current = autoplay

  const spinIdRef = useRef(0)
  const pendingRef = useRef<{ result: SpinResult; wasFree: boolean } | null>(null)
  const pendingPickRef = useRef(false)
  const timerRef = useRef<number | null>(null)

  const busy =
    spinning || jackpotPick || fsOutro !== null || gamble !== null

  const startFreeSpins = useCallback((option: JackpotOption) => {
    const session: FreeSpinsState = {
      remaining: option.spins,
      total: option.spins,
      won: 0,
      multMin: option.multMin,
      multMax: option.multMax,
      name: option.name
    }
    freeSpinsRef.current = session
    setFreeSpins(session)
    pendingPickRef.current = false
    jackpotPickRef.current = false
    setJackpotPick(false)
    sfx.coin()
  }, [])

  const showJackpotPick = useCallback(() => {
    jackpotPickRef.current = true
    setJackpotPick(true)
    sfx.bigWin()
  }, [])

  const applyResult = useCallback(
    (appliedSpinId: number) => {
      const pending = pendingRef.current
      if (!pending || appliedSpinId !== spinIdRef.current) return
      pendingRef.current = null
      const { result: spin, wasFree } = pending

      setSpinning(false)
      setGrid(spin.grid)

      const fs = freeSpinsRef.current
      let displayResult = spin
      let credited = spin.totalWin

      if (wasFree && fs) {
        const multiplier = spin.totalWin > 0 ? drawMultiplier(makeRng(), fs.multMin, fs.multMax) : 1
        displayResult = { grid: spin.grid, ...withMultiplier(spin, multiplier) }
        credited = displayResult.totalWin
        setLastMultiplier(multiplier)
      } else {
        setLastMultiplier(1)
      }

      setResult(displayResult)
      setWinIndex(0)

      if (credited > 0) {
        setBalance((b) => {
          const next = b + credited
          persistBalance(next)
          return next
        })
        setLastWin(credited)
        if (credited >= 50 * lineBetRef.current * LINE_COUNT) sfx.bigWin()
        else sfx.win()
      }

      if (wasFree && fs) {
        const retrigger = spin.jackpotCount >= 3
        if (retrigger) pendingPickRef.current = true
        const remaining = fs.remaining - 1
        const won = fs.won + credited
        if (remaining > 0) {
          const next = { ...fs, remaining, won }
          freeSpinsRef.current = next
          setFreeSpins(next)
        } else {
          freeSpinsRef.current = null
          setFreeSpins(null)
          setFsOutro({ won, name: fs.name })
        }
      } else if (spin.jackpotCount >= 3) {
        showJackpotPick()
      }
    },
    [showJackpotPick]
  )

  const spin = useCallback(() => {
    if (
      spinningRef.current ||
      gambleRef.current ||
      jackpotPickRef.current ||
      fsOutroRef.current !== null
    ) {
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
    const fresh = playSpin(makeRng(), lineBetRef.current)
    pendingRef.current = { result: fresh, wasFree: !!fs }
    const anticipate = fresh.jackpotPositions.filter((p) => p.reel < REELS - 1).length >= 2
    setAnticipation(anticipate)
    const duration =
      REEL_STOP_MS + (REELS - 1) * REEL_STAGGER_MS + REEL_LAND_MS + (anticipate ? ANTICIPATION_MS : 0)
    timerRef.current = window.setTimeout(() => applyResult(nextSpinId), duration)
    setGrid(fresh.grid)
    setSpinId(nextSpinId)
  }, [applyResult])

  const closeFreeSpinsOutro = useCallback(() => {
    fsOutroRef.current = null
    setFsOutro(null)
    if (pendingPickRef.current) {
      showJackpotPick()
    }
  }, [showJackpotPick])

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
    if (!freeSpins || spinning || jackpotPick || fsOutro !== null || gamble) return
    const id = window.setTimeout(spin, 600)
    return () => window.clearTimeout(id)
  }, [freeSpins, spinning, jackpotPick, fsOutro, gamble, spinId, spin])

  useEffect(() => {
    if (!autoplay || busy || freeSpins) return
    if (balanceRef.current < totalBet) {
      setAutoplay(false)
      return
    }
    const id = window.setTimeout(spin, 700)
    return () => window.clearTimeout(id)
  }, [autoplay, busy, freeSpins, totalBet, spin, spinId])

  const canGamble =
    lastWin > 0 &&
    !spinning &&
    !freeSpins &&
    !jackpotPick &&
    fsOutro === null &&
    gamble === null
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
    lastMultiplier,
    winIndex,
    freeSpins,
    jackpotPick,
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
    chooseJackpot: startFreeSpins,
    closeFreeSpinsOutro,
    openGamble,
    pickGamble,
    collectGamble
  }
}
