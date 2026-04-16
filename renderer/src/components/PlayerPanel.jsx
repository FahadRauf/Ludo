import { PLAYER_LABELS } from '../game/constants.js';

export default function PlayerPanel({ players, currentPlayerIndex, labels = PLAYER_LABELS }) {
  return (
    <div className="player-panel glass">
      <h2 className="player-panel__title">Players</h2>
      <ul className="player-panel__list">
        {players.map((p, i) => (
          <li
            key={p.colorIndex}
            className={`player-panel__row${i === currentPlayerIndex ? ' player-panel__row--active' : ''}`}
          >
            <span className={`player-panel__swatch player-panel__swatch--${['red', 'blue', 'green', 'yellow'][p.colorIndex]}`} />
            <span className="player-panel__name">{labels[p.colorIndex]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
