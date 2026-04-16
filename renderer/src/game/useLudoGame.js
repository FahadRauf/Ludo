import { useState, useCallback, useRef, useEffect } from 'react';
import {
  createInitialState,
  rollDice,
  applyDiceRoll,
  applyMove,
  getLegalMoves,
} from './rules.js';
import { enumerateStepsAlongPath } from './path.js';
import { PLAYER_LABELS } from './constants.js';

const STEP_ANIM_MS = 135;

function snapshotOpponentSteps(state) {
  return state.players.map((p) => p.tokens.map((t) => t.step));
}

function hadCapture(before, after) {
  for (let pi = 0; pi < before.length; pi += 1) {
    for (let ti = 0; ti < before[pi].length; ti += 1) {
      if (before[pi][ti] >= 1 && before[pi][ti] <= 51 && after[pi][ti] === -1) {
        return true;
      }
    }
  }
  return false;
}

export function useLudoGame(initialPlayerCount = 4) {
  const [playerCount, setPlayerCount] = useState(initialPlayerCount);
  const [gameState, setGameState] = useState(() => createInitialState(initialPlayerCount));
  const [lastDice, setLastDice] = useState(null);
  const [displaySteps, setDisplaySteps] = useState({});
  const [animating, setAnimating] = useState(false);
  const animTimerRef = useRef(null);

  const clearAnim = useCallback(() => {
    if (animTimerRef.current) {
      clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearAnim(), [clearAnim]);

  useEffect(() => {
    setLastDice(null);
  }, [gameState.currentPlayerIndex]);

  const restart = useCallback(
    (count) => {
      clearAnim();
      setDisplaySteps({});
      setLastDice(null);
      setAnimating(false);
      const n = count != null ? count : playerCount;
      setPlayerCount(n);
      setGameState(createInitialState(n));
    },
    [clearAnim, playerCount]
  );

  const roll = useCallback(
    (onSound) => {
      if (animating || gameState.gameStatus === 'finished') return;
      if (gameState.phase !== 'rolling') return;
      const d = rollDice();
      setLastDice(d);
      if (onSound?.dice) onSound.dice();
      setGameState((prev) => applyDiceRoll(prev, d));
    },
    [animating, gameState.phase, gameState.gameStatus]
  );

  const selectToken = useCallback(
    (tokenId, onSound) => {
      if (animating || gameState.gameStatus === 'finished') return;
      if (gameState.phase !== 'moving' || gameState.pendingDice == null) return;

      const dice = gameState.pendingDice;
      const moves = getLegalMoves(gameState, dice);
      const chosen = moves.find((m) => m.tokenId === tokenId);
      if (!chosen) return;

      const playerIdx = gameState.currentPlayerIndex;
      const fromStep = gameState.players[playerIdx].tokens[tokenId].step;
      const path = enumerateStepsAlongPath(fromStep, chosen.toStep);
      const key = `${playerIdx}-${tokenId}`;

      setAnimating(true);

      let idx = 0;

      const finish = () => {
        setGameState((prev) => {
          const beforeSnap = snapshotOpponentSteps(prev);
          const next = applyMove(prev, tokenId, dice);
          const captured = hadCapture(beforeSnap, snapshotOpponentSteps(next));
          if (captured && onSound?.capture) onSound.capture();
          return next;
        });
        setLastDice(null);
        setDisplaySteps((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        setAnimating(false);
      };

      function stepOnce() {
        if (idx < path.length) {
          const stepVal = path[idx];
          setDisplaySteps((prev) => ({ ...prev, [key]: stepVal }));
          if (onSound?.move && idx > 0) onSound.move();
          idx += 1;
          animTimerRef.current = setTimeout(stepOnce, STEP_ANIM_MS);
        } else {
          finish();
        }
      }

      stepOnce();
    },
    [animating, gameState]
  );

  const legalMoves =
    gameState.phase === 'moving' && gameState.pendingDice != null
      ? getLegalMoves(gameState, gameState.pendingDice)
      : [];

  const turnLabel =
    gameState.gameStatus === 'finished'
      ? 'Game over'
      : `${PLAYER_LABELS[gameState.players[gameState.currentPlayerIndex].colorIndex]}'s turn`;

  return {
    gameState,
    playerCount,
    setPlayerCount,
    lastDice,
    legalMoves,
    displaySteps,
    animating,
    turnLabel,
    roll,
    selectToken,
    restart,
    labels: PLAYER_LABELS,
  };
}
