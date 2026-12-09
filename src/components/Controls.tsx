interface ControlsProps {
  balance: number
  bet: number
  totalBet: number
  spinning: boolean
  canSpin: boolean
  canGamble: boolean
  autoplay: boolean
  inFreeSpins: boolean
  muted: boolean
  onChangeBet: (delta: number) => void
  onSpin: () => void
  onToggleAutoplay: () => void
  onToggleMute: () => void
  onOpenPaytable: () => void
  onOpenRules: () => void
  onGamble: () => void
  onTopUp: () => void
  topUpNeeded: boolean
}

export function Controls({
  balance,
  bet,
  totalBet,
  spinning,
  canSpin,
  canGamble,
  autoplay,
  inFreeSpins,
  muted,
  onChangeBet,
  onSpin,
  onToggleAutoplay,
  onToggleMute,
  onOpenPaytable,
  onOpenRules,
  onGamble,
  onTopUp,
  topUpNeeded
}: ControlsProps) {
  return (
    <div className="controls">
      <div className="controls-center">
        {topUpNeeded && (
          <button className="btn btn-gold" onClick={onTopUp}>
            🪙 Top up demo credits
          </button>
        )}
        <button
          className="btn btn-spin"
          onClick={onSpin}
          disabled={!canSpin || (!inFreeSpins && balance < totalBet && !topUpNeeded)}
        >
          {spinning ? '…' : inFreeSpins ? 'FREE SPIN' : 'SPIN'}
        </button>
      </div>

      <div className="controls-right">
        <div className="bet-stepper">
            <span className="stat-label">Bet</span>
            <div className="stepper">
              <button className="btn btn-small" onClick={() => onChangeBet(-1)} disabled={spinning || inFreeSpins}>
                −
              </button>
              <span className="bet-value">{bet}</span>
              <button className="btn btn-small" onClick={() => onChangeBet(1)} disabled={spinning || inFreeSpins}>
                +
              </button>
            </div>
        </div>
        <div className="control-buttons">
          <button className={`btn btn-small ${autoplay ? 'btn-active' : ''}`} onClick={onToggleAutoplay}>
            {autoplay ? '⏹ STOP' : 'AUTO'}
          </button>
          <button className="btn btn-small" onClick={onOpenPaytable}>
            ℹ️ Pays
          </button>
          <button className="btn btn-small" onClick={onOpenRules}>
            📖 Rules
          </button>
          <button className="btn btn-small" onClick={onToggleMute}>
            {muted ? '🔇' : '🔊'}
          </button>
          <button className="btn btn-small btn-gamble" onClick={onGamble} disabled={!canGamble}>
            🎲 Gamble
          </button>
        </div>
      </div>
    </div>
  )
}
