interface RulesModalProps {
  onClose: () => void
}

export function RulesModal({ onClose }: RulesModalProps) {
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
              Wins pay when 3 or more matching symbols line up on any of the 15 fixed paylines,
              reading <strong>left to right</strong> from the first reel.
            </li>
            <li>
              Only the highest win per line is paid; wins on different lines are added together.
            </li>
          </ul>
        </section>

        <section>
          <h3>🐉 Golden Dragon — WILD</h3>
          <p>
            The dragon substitutes for every symbol except the Gold Ingot, helping you complete or
            extend winning lines.
          </p>
        </section>

        <section>
          <h3>🧧 Gold Ingot — SCATTER</h3>
          <ul>
            <li>
              Ingots pay <strong>anywhere</strong> on the reels — paylines don't matter.
            </li>
            <li>
              <strong>3 ingots</strong> award <strong>8 free spins</strong>, <strong>4</strong> award{' '}
              <strong>12</strong>, <strong>5</strong> award <strong>20</strong>.
            </li>
            <li>
              During free spins every win pays <strong>double (×2)</strong>.
            </li>
            <li>
              Landing 3+ ingots during free spins <strong>retriggers</strong> — extra spins are added
              to your remaining count.
            </li>
          </ul>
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
          <h3>⚖️ Fair play</h3>
          <p>
            Every spin is drawn independently from per-reel symbol strips using a random number
            generator — past spins never influence future ones. The long-term theoretical return is
            about <strong>95%</strong>; short sessions can be much higher or lower. Credits are{' '}
            <strong>virtual only</strong> — nothing of value can be won or lost.
          </p>
        </section>

        <p className="rules-footer">18+ · If gambling stops being fun, visit begambleaware.org</p>
      </div>
    </div>
  )
}
