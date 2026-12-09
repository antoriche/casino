import {
  JACKPOT_OPTIONS,
  JACKPOT_PAYTABLE,
  PAYTABLE,
  SYMBOLS
} from '../game/config'

interface RulesModalProps {
  lineBet: number
  onClose: () => void
}

export function RulesModal({ lineBet, onClose }: RulesModalProps) {
  const order = ['wild', 'koi', 'foodog', 'coin', 'lantern', 'fan', 'drum'] as const

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal rules" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Game rules">
        <button className="modal-close" onClick={onClose} aria-label="Close rules">
          ✕
        </button>
        <h2>📖 Game Rules</h2>

        <section>
          <h3>How to play</h3>
          <ul>
            <li>
              Choose your <strong>line bet</strong> — your total bet is line bet × 15 lines.
            </li>
            <li>
              Press <strong>SPIN</strong> (or the space bar) to spin the reels.
            </li>
            <li>
              Wins pay when 3, 4 or 5 matching symbols line up on any of the 15 fixed paylines,
              reading <strong>left to right</strong> from the first reel — the more symbols in a
              row, the higher the value.
            </li>
            <li>
              Only the highest win per line is paid; wins on different lines are added together.
            </li>
            <li>
              Use the <strong>🕸 Lines</strong> toggle to draw all 15 paylines on the reels and see
              exactly where symbols must land.
            </li>
          </ul>
        </section>

        <section>
          <h3>🐉 Golden Dragon — WILD (reels 2, 3 and 4)</h3>
          <p>
            The dragon appears only on reels 2, 3 and 4 and substitutes for every symbol
            <strong> except the 🏆 Jackpot</strong>, helping you complete or extend winning lines.
          </p>
        </section>

        <section>
          <h3>🏆 Jackpot symbol</h3>
          <ul>
            <li>
              The Jackpot pays <strong>anywhere</strong> on the reels — paylines don't matter.
            </li>
            <li>
              Land <strong>3 or more</strong> and you pick your prize — a combination of free rolls
              and win multipliers:
            </li>
          </ul>
          <ul className="jackpot-list">
            {JACKPOT_OPTIONS.map((option) => (
              <li key={option.id}>
                {option.glyph} <strong>{option.name}</strong> — {option.description}
              </li>
            ))}
          </ul>
          <p>
            During your free rolls, <strong>a multiplier is drawn for every win</strong> from the
            range of your chosen jackpot. Landing 3+ 🏆 during free rolls <strong>retriggers</strong>
            {' '}— you pick a new jackpot when the current ones end.
          </p>
        </section>

        <section>
          <h3>🎲 Gamble feature</h3>
          <p>
            After any win in the base game you may stake it: guess the <strong>colour</strong> of a
            hidden card to <strong>double</strong> it (×2), or its <strong>suit</strong> to{' '}
            <strong>quadruple</strong> it (×4). A wrong guess loses the stake. You can keep gambling
            or collect at any time.
          </p>
        </section>

        <section>
          <h3>💰 Symbol values</h3>
          <p className="paytable-note">
            Values below are for a line bet of <strong>{lineBet}</strong> — they scale with your
            line bet. Columns show the payout for 3, 4 and 5 symbols in a row.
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
        </section>

        <section>
          <h3>⚖️ Fair play</h3>
          <p>
            Every spin is drawn independently from per-reel symbol strips using a random number
            generator — past spins never influence future ones. Credits are <strong>virtual
            only</strong> — nothing of value can be won or lost.
          </p>
        </section>

        <p className="rules-footer">18+ · If gambling stops being fun, visit begambleaware.org</p>
      </div>
    </div>
  )
}
