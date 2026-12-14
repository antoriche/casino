import {
  JACKPOT_OPTIONS,
  JACKPOT_PAYTABLE,
  PAYTABLE,
  SYMBOLS
} from '../game/config'
import { SymbolIcon } from './SymbolIcon'

interface RulesModalProps {
  coin: number
  onClose: () => void
}

export function RulesModal({ coin, onClose }: RulesModalProps) {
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
              Choose your <strong>bet</strong> — it is your total bet per spin.
            </li>
            <li>
              Press <strong>SPIN</strong> (or the space bar) to spin the reels.
            </li>
            <li>
              Land 3, 4 or 5 matching symbols on <strong>consecutive reels, starting from reel
              1</strong>, reading <strong>left to right</strong>.{' '}
              <strong>Vertical position doesn't matter</strong> — symbols can sit on any row,
              even a different one per reel.
            </li>
            <li>
              The more matching symbols, the higher the value. A reel never shows the same
              symbol twice.
            </li>
          </ul>
        </section>

        <section>
          <h3>🐉 Golden Dragon — WILD (reels 2, 3 and 4)</h3>
          <p>
            The dragon appears only on reels 2, 3 and 4 and substitutes for every symbol
            <strong> except the Jackpot</strong>, helping you complete or extend winning combinations.
            A run of dragons alone pays the highest dragon values.
          </p>
        </section>

        <section>
          <h3>Jackpot symbol — gold ingot</h3>
          <ul>
            <li>
              The Jackpot pays <strong>anywhere</strong> on the reels — position doesn't matter.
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
            range of your chosen jackpot. Landing 3+ jackpot symbols during free rolls{' '}
            <strong>retriggers</strong>
            {' '}- you pick a new jackpot when the current ones end.
          </p>
        </section>

        <section>
          <h3>🎴 Gamble feature</h3>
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
            Values below are shown for your current bet of <strong>{coin * 30}</strong> — they
            scale with your bet. Columns show the payout for 3, 4 and 5 matching symbols on
            consecutive reels.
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
                      <SymbolIcon id={id} className="paytable-glyph" /> {info.name}
                      {id === 'wild' && <span className="tag">WILD</span>}
                    </td>
                    <td>{row[3] * coin}</td>
                    <td>{row[4] * coin}</td>
                    <td>{row[5] * coin}</td>
                  </tr>
                )
              })}
              <tr>
                <td>
                  <SymbolIcon id="jackpot" className="paytable-glyph" /> {SYMBOLS.jackpot.name}
                  <span className="tag tag-jackpot">ANYWHERE</span>
                </td>
                <td>{JACKPOT_PAYTABLE[3] * coin}</td>
                <td>{JACKPOT_PAYTABLE[4] * coin}</td>
                <td>{JACKPOT_PAYTABLE[5] * coin}</td>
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
