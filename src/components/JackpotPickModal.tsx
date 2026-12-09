import { JACKPOT_OPTIONS, type JackpotOption } from '../game/config'

interface JackpotPickModalProps {
  onChoose: (option: JackpotOption) => void
}

export function JackpotPickModal({ onChoose }: JackpotPickModalProps) {
  return (
    <div className="modal-backdrop">
      <div className="modal jackpot-pick" role="dialog" aria-label="Choose your jackpot">
        <div className="fs-fireworks">🏆✨🏆</div>
        <h2>Jackpot!</h2>
        <p className="jackpot-sub">Choose your prize — free rolls and their win multipliers:</p>
        <div className="jackpot-options">
          {JACKPOT_OPTIONS.map((option) => (
            <button
              key={option.id}
              className={`jackpot-option jackpot-${option.id}`}
              onClick={() => onChoose(option)}
            >
              <span className="jackpot-glyph">{option.glyph}</span>
              <span className="jackpot-name">{option.name}</span>
              <span className="jackpot-desc">{option.description}</span>
            </button>
          ))}
        </div>
        <p className="jackpot-note">
          During your free rolls a multiplier is drawn for every win. Land 3+ 🏆 to retrigger.
        </p>
      </div>
    </div>
  )
}
