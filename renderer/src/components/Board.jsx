import { FINISHED_STEP } from '../game/constants.js';
import { getTokenPositionPercent, BOARD_CELLS } from '../game/boardLayout.js';
import Token from './Token.jsx';

const COLORS = ['red', 'blue', 'green', 'yellow'];

const BASES = [
  { gc: '1 / 7',  gr: '10 / 16', color: 'red' },
  { gc: '1 / 7',  gr: '1 / 7',   color: 'blue' },
  { gc: '10 / 16', gr: '1 / 7',   color: 'green' },
  { gc: '10 / 16', gr: '10 / 16', color: 'yellow' },
];

export default function Board({
  players,
  currentPlayerIndex,
  displaySteps,
  legalMoves,
  animating,
  onTokenClick,
}) {
  const movable = new Set(legalMoves.map((m) => `${currentPlayerIndex}-${m.tokenId}`));

  function effectiveStep(playerIndex, tokenId, token) {
    const key = `${playerIndex}-${tokenId}`;
    if (displaySteps[key] != null) return displaySteps[key];
    return token.step;
  }

  return (
    <div className="board-wrap">
      <div className="board">
        {/* Home bases */}
        {BASES.map(({ gc, gr, color }) => (
          <div
            key={color}
            className={`board__base board__base--${color}`}
            style={{ gridColumn: gc, gridRow: gr }}
          >
            <div className="board__base-inner">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="board__base-dot" />
              ))}
            </div>
          </div>
        ))}

        {/* Path and home-column cells */}
        {BOARD_CELLS.map((cell) => {
          const cls = ['board__cell'];
          if (cell.type === 'home') {
            cls.push('board__cell--home', `board__cell--${cell.color}`);
          } else if (cell.startColor) {
            cls.push('board__cell--start', `board__cell--${cell.startColor}`);
          } else if (cell.safe) {
            cls.push('board__cell--safe');
          }
          return (
            <div
              key={`${cell.col}-${cell.row}`}
              className={cls.join(' ')}
              style={{ gridColumn: cell.col + 1, gridRow: cell.row + 1 }}
            >
              {(cell.safe || cell.startColor) && (
                <span className="board__star">★</span>
              )}
            </div>
          );
        })}

        {/* Center with colored triangles */}
        <div
          className="board__center"
          style={{ gridColumn: '7 / 10', gridRow: '7 / 10' }}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <polygon points="50,50 0,0 100,0"     className="board__tri--green" />
            <polygon points="50,50 100,0 100,100"  className="board__tri--yellow" />
            <polygon points="50,50 100,100 0,100"  className="board__tri--red" />
            <polygon points="50,50 0,100 0,0"      className="board__tri--blue" />
          </svg>
        </div>

        {/* Tokens overlay */}
        <div className="board__tokens">
          {players.map((pl, pi) =>
            pl.tokens.map((tok) => {
              const step = effectiveStep(pi, tok.id, tok);
              const pos = getTokenPositionPercent(pi, step, tok.id);
              if (!pos) return null;
              const key = `${pi}-${tok.id}`;
              const canMove = movable.has(key) && !animating;
              const isFinished = step === FINISHED_STEP;
              const sx = isFinished ? (tok.id % 2) * 12 - 6 : 0;
              const sy = isFinished ? Math.floor(tok.id / 2) * -10 + 5 : 0;
              return (
                <Token
                  key={key}
                  colorName={COLORS[pl.colorIndex]}
                  highlighted={canMove}
                  dimmed={isFinished}
                  onClick={canMove ? () => onTokenClick(tok.id) : undefined}
                  style={{
                    left: `${pos.left}%`,
                    top: `${pos.top}%`,
                    transform: `translate(calc(-50% + ${sx}px), calc(-50% + ${sy}px))`,
                  }}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
