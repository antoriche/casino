import { JACKPOT_PAYTABLE, PAYTABLE, SYMBOLS } from '../game/config'

const ORDER = ['wild', 'koi', 'foodog', 'coin', 'lantern', 'fan', 'drum'] as const

interface SymbolValuesProps {
  lineBet: number
  onOpenPaytable: () => void
}

function fmt(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : String(n)
}

export function SymbolValues({ lineBet, onOpenPaytable }: SymbolValuesProps) {
  return (
    <div className="values-bar" aria-label="Symbol payouts for 3, 4 and 5 of a kind at the current line bet">
      <span className="values-label">pays ×3 · ×4 · ×5</span>
      {ORDER.map((id) => {
        const info = SYMBOLS[id]
        const row = PAYTABLE[id]
        const values = [row[3], row[4], row[5]].map((p) => p * lineBet)
        return (
          <button
            key={id}
            className="value-chip"
            title={`${info.name}: 3/4/5 pay ${values[0]} / ${values[1]} / ${values[2]} at line bet ${lineBet}`}
            onClick={onOpenPaytable}
          >
            <span className="value-glyph" aria-hidden="true">
              {info.glyph}
            </span>
            <span className="value-amount">{values.map(fmt).join('·')}</span>
          </button>
        )
      })}
      <button
        className="value-chip value-jackpot"
        title={`Jackpot: 3/4/5 anywhere pay ${JACKPOT_PAYTABLE[3] * lineBet} / ${JACKPOT_PAYTABLE[4] * lineBet} / ${JACKPOT_PAYTABLE[5] * lineBet} and trigger the jackpot pick`}
        onClick={onOpenPaytable}
      >
        <span className="value-glyph" aria-hidden="true">
          {SYMBOLS.jackpot.glyph}
        </span>
        <span className="value-amount">
          {[JACKPOT_PAYTABLE[3], JACKPOT_PAYTABLE[4], JACKPOT_PAYTABLE[5]]
            .map((p) => p * lineBet)
            .map(fmt)
            .join('·')}
        </span>
      </button>
    </div>
  )
}
