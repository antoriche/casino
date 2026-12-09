import { useEffect, useMemo, useState } from 'react'
import { useSlotMachine } from './hooks/useSlotMachine'
import { Reels } from './components/Reels'
import { Controls } from './components/Controls'
import { PaytableModal } from './components/PaytableModal'
import { SymbolValues } from './components/SymbolValues'
import { RulesModal } from './components/RulesModal'
import { GambleModal } from './components/GambleModal'
import { SYMBOLS } from './game/config'
import { sfx } from './sound'

export default function App() {
  const game = useSlotMachine()
  const [showPaytable, setShowPaytable] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const [muted, setMuted] = useState(() => sfx.isMuted())

  const highlight = useMemo(() => {
    const set = new Set<string>()
    if (!game.result || game.result.lineWins.length === 0) return set
    const win = game.result.lineWins[game.winIndex % game.result.lineWins.length]
    for (const p of win.positions) set.add(`${p.reel}-${p.row}`)
    if (game.result.scatterWin > 0) {
      for (const p of game.result.scatterPositions) set.add(`${p.reel}-${p.row}`)
    }
    return set
  }, [game.result, game.winIndex])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        game.spin()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [game])

  const toggleMute = () => {
    const next = !muted
    sfx.setMuted(next)
    setMuted(next)
  }

  const winLine = game.result && game.result.lineWins.length > 0
    ? game.result.lineWins[game.winIndex % game.result.lineWins.length]
    : null

  return (
    <div className={`app ${game.freeSpins ? 'app-free' : ''}`}>
      <header className="header">
        <div className="logo">
          <span className="logo-dragon">🐉</span>
          <h1>
            Dragon <em>Gold</em> Deluxe
          </h1>
        </div>
        {game.freeSpins && (
          <div className="fs-badge">
            🧧 FREE SPINS <strong>{game.freeSpins.remaining}</strong> left · won{' '}
            <strong>{game.freeSpins.won.toLocaleString()}</strong> · ×2
          </div>
        )}
      </header>

      <main className="machine">
        <div className="machine-top">
          <span className="marquee">✦ 15 LINES ✦ WILD DRAGON ✦ FREE SPINS ✦ GAMBLE ✦</span>
        </div>

        <Reels
          grid={game.grid}
          spinId={game.spinId}
          highlight={highlight}
          freeSpins={!!game.freeSpins}
          anticipation={game.anticipation}
        />

        <SymbolValues lineBet={game.lineBet} onOpenPaytable={() => setShowPaytable(true)} />

        <div className="result-bar" aria-live="polite">
          {winLine && (
            <span className="result-text">
              {winLine.count}× {SYMBOLS[winLine.symbol].name} on line {winLine.line + 1} —{' '}
              <strong>+{winLine.win.toLocaleString()}</strong>
            </span>
          )}
          {game.result && game.result.scatterWin > 0 && (
            <span className="result-text result-scatter">
              🧧 Scatter pays <strong>+{game.result.scatterWin.toLocaleString()}</strong>
            </span>
          )}
          {game.message && <span className="result-text result-message">{game.message}</span>}
        </div>

        <Controls
          balance={game.balance}
          lineBet={game.lineBet}
          totalBet={game.totalBet}
          lastWin={game.lastWin}
          spinning={game.spinning}
          canSpin={game.canSpin}
          canGamble={game.canGamble}
          autoplay={game.autoplay}
          inFreeSpins={!!game.freeSpins}
          muted={muted}
          onChangeBet={game.changeBet}
          onSpin={game.spin}
          onToggleAutoplay={game.toggleAutoplay}
          onToggleMute={toggleMute}
          onOpenPaytable={() => setShowPaytable(true)}
          onOpenRules={() => setShowRules(true)}
          onGamble={game.openGamble}
          onTopUp={game.topUp}
          topUpNeeded={game.topUpNeeded}
        />
      </main>

      <footer className="footer">
        <p>
          Play-for-fun demo · virtual credits only · no real-money gambling · not affiliated with any
          commercial slot provider
        </p>
        <p className="footer-18">18+ · If gambling stops being fun, visit begambleaware.org</p>
      </footer>

      {showPaytable && <PaytableModal lineBet={game.lineBet} onClose={() => setShowPaytable(false)} />}

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {game.gamble && (
        <GambleModal gamble={game.gamble} onPick={game.pickGamble} onCollect={game.collectGamble} />
      )}

      {game.fsIntro !== null && (
        <div className="modal-backdrop">
          <div className="modal fs-modal" role="dialog" aria-label="Free spins awarded">
            <div className="fs-fireworks">🎆🧧🎆</div>
            <h2>{game.fsIntro} FREE SPINS!</h2>
            <p>All wins during free spins pay <strong>double</strong>.</p>
            <p>Land 3+ ingots to retrigger.</p>
            <button className="btn btn-gold btn-wide" onClick={game.startFreeSpins}>
              Start free spins
            </button>
          </div>
        </div>
      )}

      {game.fsOutro !== null && (
        <div className="modal-backdrop">
          <div className="modal fs-modal" role="dialog" aria-label="Free spins finished">
            <h2>Free spins complete</h2>
            <p className="fs-total">
              Total won: <strong>{game.fsOutro.toLocaleString()}</strong> credits
            </p>
            <button className="btn btn-gold btn-wide" onClick={game.closeFreeSpinsOutro}>
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
