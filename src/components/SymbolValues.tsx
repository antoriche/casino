import { PAYTABLE, SCATTER_PAYTABLE, SYMBOLS } from '../game/config'

const ORDER = ['wild', 'koi', 'foodog', 'coin', 'lantern', 'fan', 'drum'] as const

interface SymbolValuesProps {
  lineBet: number
  onOpenPaytable: () => void
}

export function SymbolValues({ lineBet, onOpenPaytable }: SymbolValuesProps) {
  return (
    <div className="values-bar" aria-label="Symbol payouts for three of a kind at the current line bet">
      <span className="values-label">×3 pays</span>
      {ORDER.map((id) => {
        const info = SYMBOLS[id]
        const value = PAYTABLE[id][3] * lineBet
        return (
          <button
            key={id}
            className="value-chip"
            title={`${info.name}: 3/4/5 pay ${PAYTABLE[id][3] * lineBet} / ${PAYTABLE[id][4] * lineBet} / ${PAYTABLE[id][5] * lineBet} at line bet ${lineBet}`}
            onClick={onOpenPaytable}
          >
            <span className="value-glyph" aria-hidden="true">
              {info.glyph}
            </span>
            <span className="value-amount">{value.toLocaleString()}</span>
          </button>
        )
      })}
      <button
        className="value-chip value-scatter"
        title={`Gold Ingot: 3 anywhere pays ${SCATTER_PAYTABLE[3] * lineBet} and awards 8 free spins`}
        onClick={onOpenPaytable}
      >
        <span className="value-glyph" aria-hidden="true">
          {SYMBOLS.scatter.glyph}
        </span>
        <span className="value-amount">{(SCATTER_PAYTABLE[3] * lineBet).toLocaleString()}</span>
      </button>
    </div>
  )
}
