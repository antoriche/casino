import { JACKPOT_PAYTABLE, PAYTABLE, SYMBOLS } from '../game/config'

const ORDER = ['wild', 'koi', 'foodog', 'coin', 'lantern', 'fan', 'drum'] as const

interface SymbolValuesProps {
  coin: number
  onOpenPaytable: () => void
}

function fmt(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : String(n)
}

export function SymbolValues({ coin, onOpenPaytable }: SymbolValuesProps) {
  return (
    <div className="values-bar" aria-label="Symbol payouts per way for 3, 4 and 5 of a kind at the current coin value">
      <span className="values-label">per way ×3 · ×4 · ×5</span>
      {ORDER.map((id) => {
        const info = SYMBOLS[id]
        const row = PAYTABLE[id]
        const values = [row[3], row[4], row[5]].map((p) => p * coin)
        return (
          <button
            key={id}
            className="value-chip"
            title={`${info.name}: 3/4/5 pay ${values[0]} / ${values[1]} / ${values[2]} per way at ${coin} coin`}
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
        title={`Jackpot: 3/4/5 anywhere pay ${JACKPOT_PAYTABLE[3] * coin} / ${JACKPOT_PAYTABLE[4] * coin} / ${JACKPOT_PAYTABLE[5] * coin} and trigger the jackpot pick`}
        onClick={onOpenPaytable}
      >
        <span className="value-glyph" aria-hidden="true">
          {SYMBOLS.jackpot.glyph}
        </span>
        <span className="value-amount">
          {[JACKPOT_PAYTABLE[3], JACKPOT_PAYTABLE[4], JACKPOT_PAYTABLE[5]]
            .map((p) => p * coin)
            .map(fmt)
            .join('·')}
        </span>
      </button>
    </div>
  )
}
