import { LINES, PAYTABLE, SCATTER_PAYTABLE, FREE_SPINS_AWARD, SYMBOLS } from '../game/config'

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
        <p className="paytable-note">Pays shown for a line bet of {lineBet} · 15 fixed lines · wins pay left to right</p>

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
                <span className="paytable-glyph">{SYMBOLS.scatter.glyph}</span> {SYMBOLS.scatter.name}
                <span className="tag tag-scatter">SCATTER</span>
              </td>
              <td>{SCATTER_PAYTABLE[3] * lineBet}</td>
              <td>{SCATTER_PAYTABLE[4] * lineBet}</td>
              <td>{SCATTER_PAYTABLE[5] * lineBet}</td>
            </tr>
          </tbody>
        </table>

        <div className="paytable-rules">
          <p>
            🧧 <strong>Scatter pays anywhere.</strong> 3, 4 or 5 ingots award{' '}
            {FREE_SPINS_AWARD[3]}/{FREE_SPINS_AWARD[4]}/{FREE_SPINS_AWARD[5]} free spins with all wins doubled.
            Free spins can retrigger.
          </p>
          <p>
            🐉 <strong>Golden Dragon is WILD</strong> and substitutes for every symbol except the ingot.
          </p>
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
