import {
  JACKPOT_OPTIONS,
  JACKPOT_PAYTABLE,
  PAYTABLE,
  SYMBOLS
} from '../game/config'
import { SymbolIcon } from './SymbolIcon'

interface PaytableModalProps {
  coin: number
  onClose: () => void
}

export function PaytableModal({ coin, onClose }: PaytableModalProps) {
  const order = ['wild', 'koi', 'foodog', 'coin', 'lantern', 'fan', 'drum'] as const

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal paytable" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Paytable">
        <button className="modal-close" onClick={onClose} aria-label="Close paytable">
          ✕
        </button>
        <h2>Paytable</h2>
        <p className="paytable-note">
          Pays scale with your bet · wins pay left to right on adjacent reels, any row · the
          more matching symbols (3, 4 or 5), the higher the value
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

        <div className="paytable-rules">
          <p>
            🐉 <strong>Golden Dragon is WILD</strong> on reels 2, 3 and 4 only, and substitutes for
            every symbol except the Jackpot.
          </p>
          <p>
            <strong>The Jackpot pays anywhere</strong> — rows don't matter. 3 or more award a pick
            bonus — choose one of the jackpots below. During the free rolls a multiplier is drawn
            for every win.
          </p>
          <ul className="jackpot-list">
            {JACKPOT_OPTIONS.map((option) => (
              <li key={option.id}>
                {option.glyph} <strong>{option.name}</strong> — {option.description}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
