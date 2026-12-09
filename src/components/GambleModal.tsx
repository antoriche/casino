import type { GambleState } from '../hooks/useSlotMachine'

const SUIT_GLYPH: Record<string, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠'
}

interface GambleModalProps {
  gamble: GambleState
  onPick: (mode: 'color' | 'suit', choice: string) => void
  onCollect: () => void
}

export function GambleModal({ gamble, onPick, onCollect }: GambleModalProps) {
  const card = gamble.lastCard
  const lost = gamble.lastOutcome === 'lose'
  const cardColor = card ? (card.color === 'red' ? 'card-red' : 'card-black') : ''

  return (
    <div className="modal-backdrop">
      <div className="modal gamble" role="dialog" aria-label="Gamble feature">
        <h2>⚠️ Gamble your win</h2>
        <p className="gamble-stake">
          Stake: <strong>{gamble.amount.toLocaleString()}</strong> credits
        </p>

        <div className={`gamble-card ${card ? cardColor : 'card-hidden'}`}>
          {card ? (
            <span className="gamble-card-face">
              {SUIT_GLYPH[card.suit]}
            </span>
          ) : (
            <span className="gamble-card-back">🀄</span>
          )}
        </div>

        <p className="gamble-outcome">
          {gamble.lastOutcome === 'win' && `✅ Doubled! Try for more or collect.`}
          {gamble.lastOutcome === 'lose' && `💀 Wrong guess — the stake is gone.`}
          {!gamble.lastOutcome && 'Guess the colour to double, or the suit to quadruple.'}
        </p>

        <div className="gamble-choices">
          <div className="gamble-row">
            <button className="btn btn-red" disabled={lost} onClick={() => onPick('color', 'red')}>
              ♥ / ♦ <small>×2</small>
            </button>
            <button className="btn btn-black" disabled={lost} onClick={() => onPick('color', 'black')}>
              ♣ / ♠ <small>×2</small>
            </button>
          </div>
          <div className="gamble-row">
            {Object.entries(SUIT_GLYPH).map(([suit, glyph]) => (
              <button
                key={suit}
                className={`btn btn-suit ${suit === 'hearts' || suit === 'diamonds' ? 'btn-red' : 'btn-black'}`}
                disabled={lost}
                onClick={() => onPick('suit', suit)}
              >
                {glyph} <small>×4</small>
              </button>
            ))}
          </div>
        </div>

        <div className="gamble-history">
          {gamble.history.map((h, i) => (
            <span key={i} className={`history-chip ${h.win ? 'chip-win' : 'chip-lose'}`}>
              {SUIT_GLYPH[h.suit]}
            </span>
          ))}
        </div>

        <button className="btn btn-gold btn-wide" onClick={onCollect}>
          {lost ? 'Continue' : `Collect ${gamble.amount.toLocaleString()}`}
        </button>
      </div>
    </div>
  )
}
