import { useEffect, useMemo, useState } from 'react'
import { useSlotMachine } from './hooks/useSlotMachine'
import { Reels } from './components/Reels'
import { Controls } from './components/Controls'
import { PaytableModal } from './components/PaytableModal'
import { RulesModal } from './components/RulesModal'
import { JackpotPickModal } from './components/JackpotPickModal'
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
    if (!game.result || game.result.wayWins.length === 0) return set
    const win = game.result.wayWins[game.winIndex % game.result.wayWins.length]
    for (const p of win.positions) set.add(`${p.reel}-${p.row}`)
    if (game.result.jackpotWin > 0) {
      for (const p of game.result.jackpotPositions) set.add(`${p.reel}-${p.row}`)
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

  const wayWin = game.result && game.result.wayWins.length > 0
    ? game.result.wayWins[game.winIndex % game.result.wayWins.length]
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
            🏆 {game.freeSpins.name} · <strong>{game.freeSpins.remaining}</strong> free rolls left ·
            won <strong>{game.freeSpins.won.toLocaleString()}</strong> · win ×{game.freeSpins.multMin}–
            {game.freeSpins.multMax}
          </div>
        )}
      </header>

      <main className="machine">
        <div className="machine-top">
          <div className="marquee-bulbs" aria-hidden="true" />
          <div className="logo-beam" aria-hidden="true">
            <span>🐉</span>
            <span>🐉</span>
            <span>🐉</span>
          </div>
          <span className="marquee">✦ WILD DRAGON ✦ JACKPOT PICK ✦ GAMBLE ✦</span>
        </div>

        <Reels
          grid={game.grid}
          spinId={game.spinId}
          highlight={highlight}
          freeSpins={!!game.freeSpins}
          anticipation={game.anticipation}
        />


        <div className="result-bar" aria-live="polite">
          {wayWin && (
            <span className="result-text">
              {wayWin.count}× {SYMBOLS[wayWin.symbol].name} —{' '}
              <strong>+{wayWin.win.toLocaleString()}</strong>
              {game.lastMultiplier > 1 && (
                <span className="result-mult"> 🏆 ×{game.lastMultiplier}</span>
              )}
            </span>
          )}
          {game.result && game.result.jackpotWin > 0 && (
            <span className="result-text result-jackpot">
              🏆 Jackpot pays <strong>+{game.result.jackpotWin.toLocaleString()}</strong>
            </span>
          )}
          {game.message && <span className="result-text result-message">{game.message}</span>}
        </div>

        <Controls
          balance={game.balance}
          bet={game.bet}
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

      {showPaytable && (
        <PaytableModal coin={game.coin} onClose={() => setShowPaytable(false)} />
      )}

      {showRules && <RulesModal coin={game.coin} onClose={() => setShowRules(false)} />}

      {game.gamble && (
        <GambleModal gamble={game.gamble} onPick={game.pickGamble} onCollect={game.collectGamble} />
      )}

      {game.jackpotPick && <JackpotPickModal onChoose={game.chooseJackpot} />}

      {game.fsOutro !== null && (
        <div className="modal-backdrop">
          <div className="modal fs-modal" role="dialog" aria-label="Free rolls finished">
            <h2>{game.fsOutro.name} complete</h2>
            <p className="fs-total">
              Total won: <strong>{game.fsOutro.won.toLocaleString()}</strong> credits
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
