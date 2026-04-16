import { useRef } from 'react';
import { FINISHED_STEP } from './game/constants.js';
import { useLudoGame } from './game/useLudoGame.js';
import { createSoundPlayer, resumeAudio } from './sounds.js';
import Board from './components/Board.jsx';
import Dice from './components/Dice.jsx';
import PlayerPanel from './components/PlayerPanel.jsx';

export default function App() {
  const {
    gameState,
    playerCount,
    lastDice,
    legalMoves,
    displaySteps,
    animating,
    turnLabel,
    roll,
    selectToken,
    restart,
  } = useLudoGame(4);

  const soundsRef = useRef(null);
  if (!soundsRef.current) {
    soundsRef.current = createSoundPlayer();
  }

  const onInteract = () => {
    resumeAudio();
  };

  const diceDisplay =
    gameState.pendingDice != null ? gameState.pendingDice : lastDice;

  const canRoll =
    gameState.phase === 'rolling' &&
    gameState.gameStatus === 'playing' &&
    !animating;

  const wonPlayer =
    gameState.gameStatus === 'finished'
      ? gameState.players.find((p) =>
          p.tokens.every((t) => t.step === FINISHED_STEP)
        )
      : null;

  return (
    <div className="app" onPointerDown={onInteract}>
      <header className="app__header glass">
        <h1 className="app__title">Ludo</h1>
        <div className="app__controls">
          <label className="app__label">
            Players
            <select
              className="app__select"
              value={playerCount}
              onChange={(e) => restart(Number(e.target.value))}
              disabled={animating}
            >
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
            </select>
          </label>
          <button
            type="button"
            className="app__btn"
            onClick={() => restart()}
            disabled={animating}
          >
            Restart
          </button>
        </div>
      </header>

      <main className="app__main">
        <p className="app__turn" role="status">
          {turnLabel}
          {wonPlayer != null ? (
            <span className="app__winner">
              {' '}
              — {['Red', 'Blue', 'Green', 'Yellow'][wonPlayer.colorIndex]} wins!
            </span>
          ) : null}
        </p>

        <div className="app__play">
          <PlayerPanel
            players={gameState.players}
            currentPlayerIndex={gameState.currentPlayerIndex}
          />

          <Board
            players={gameState.players}
            currentPlayerIndex={gameState.currentPlayerIndex}
            displaySteps={displaySteps}
            legalMoves={legalMoves}
            animating={animating}
            onTokenClick={(tokenId) =>
              selectToken(tokenId, soundsRef.current)
            }
          />

          <div className="app__side">
            <Dice
              displayValue={diceDisplay}
              canRoll={canRoll}
              onRoll={() => roll(soundsRef.current)}
            />
            <p className="app__hint glass">
              {gameState.phase === 'rolling' && canRoll
                ? 'Roll the dice.'
                : null}
              {gameState.phase === 'moving'
                ? 'Choose a highlighted token.'
                : null}
              {gameState.gameStatus === 'finished' ? 'Restart to play again.' : null}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
