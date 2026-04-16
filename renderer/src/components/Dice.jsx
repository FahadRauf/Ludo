export default function Dice({ displayValue, canRoll, onRoll }) {
  const face =
    displayValue == null ? (canRoll ? '?' : '—') : displayValue;
  return (
    <button
      type="button"
      className="dice"
      disabled={!canRoll}
      onClick={onRoll}
      aria-label="Roll dice"
    >
      <span className="dice__value">{face}</span>
    </button>
  );
}
