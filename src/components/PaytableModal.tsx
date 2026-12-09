import {
  JACKPOT_OPTIONS,
  JACKPOT_PAYTABLE,
  LINES,
  PAYTABLE,
  SYMBOLS
} from '../game/config'

interface PaytableModalProps {
  lineBet: number
  onClose: () => void
}

export function PaytableModal({ lineBet, onClose }: PaytableModalProps) {
  const order = ['wild', 'koi', 'foodog', 'coin', 'lantern', 'fan', 'drum'] as const

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal paytable" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Paytable">
        <button className="modal-close" onClick={onClose} aria-label="Close paytable">
          ✕
        </button>
        <h2>Paytable</h2>
        <p className="paytable-note">
          Pays shown for a line bet of {lineBet} · 15 fixed lines · wins pay left to right ·
          the value grows with the number of matching symbols (3, 4 or 5)
        </p>

        <table className="paytable-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>×3</th>
              <th>×4</th>
              <th>×5</th>
            </tr>
          </thead>
          <tbody>
            {order.map((id) => {
              const info = SYMBOLS[id]
              const row = PAYTABLE[id]
              return (
                <tr key={id}>
                  <td>
                    <span className="paytable-glyph">{info.glyph}</span> {info.name}
                    {id === 'wild' && <span className="tag">WILD</span>}
                  </td>
                  <td>{row[3] * lineBet}</td>
                  <td>{row[4] * lineBet}</td>
                  <td>{row[5] * lineBet}</td>
                </tr>
              )
            })}
            <tr>
              <td>
                <span className="paytable-glyph">{SYMBOLS.jackpot.glyph}</span> {SYMBOLS.jackpot.name}
                <span className="tag tag-jackpot">ANYWHERE</span>
              </td>
              <td>{JACKPOT_PAYTABLE[3] * lineBet}</td>
              <td>{JACKPOT_PAYTABLE[4] * lineBet}</td>
              <td>{JACKPOT_PAYTABLE[5] * lineBet}</td>
            </tr>
          </tbody>
        </table>

        <div className="paytable-rules">
          <p>
            🐉 <strong>Golden Dragon is WILD</strong> on reels 2, 3 and 4 only, and substitutes for
            every symbol except the 🏆 Jackpot.
          </p>
          <p>
            🏆 <strong>Jackpot pays anywhere.</strong> 3 or more award a pick bonus — choose one of
            the jackpots below. During the free rolls a multiplier is drawn for every win.
          </p>
          <ul className="jackpot-list">
            {JACKPOT_OPTIONS.map((option) => (
              <li key={option.id}>
                {option.glyph} <strong>{option.name}</strong> — {option.description}
              </li>
            ))}
          </ul>
        </div>

        <h3>Paylines</h3>
        <div className="lines-grid">
          {LINES.map((line, i) => (
            <div key={i} className="line-card">
              <span className="line-number">{i + 1}</span>
              <div className="line-mini">
                {[0, 1, 2].map((row) =>
                  line.map((cell, reel) => (
                    <span key={`${row}-${reel}`} className={`line-cell ${cell === row ? 'line-cell-on' : ''}`} />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
