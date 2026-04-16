import {
  TOKENS_PER_PLAYER,
  FINISHED_STEP,
  MAX_CONSECUTIVE_SIXES,
} from './constants.js';
import { globalFromOuterStep, computeDestinationStep, isSafeGlobal } from './path.js';

function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

export function rollDice() {
  return 1 + Math.floor(Math.random() * 6);
}

/**
 * @param {object} state
 * @param {number} dice
 * @returns {Array<{ tokenId: number, toStep: number }>}
 */
export function getLegalMoves(state, dice) {
  const player = state.players[state.currentPlayerIndex];
  const moves = [];

  for (let tid = 0; tid < TOKENS_PER_PLAYER; tid += 1) {
    const token = player.tokens[tid];
    const fromStep = token.step;
    if (fromStep === FINISHED_STEP) continue;

    const dest = tryGetLegalDestination(state, state.currentPlayerIndex, fromStep, dice);
    if (dest !== null) {
      moves.push({ tokenId: tid, toStep: dest });
    }
  }

  return moves;
}

/**
 * Returns destination step or null if illegal.
 */
export function tryGetLegalDestination(state, playerIndex, fromStep, dice) {
  if (fromStep === FINISHED_STEP) return null;

  if (fromStep < 0) {
    if (dice !== 6) return null;
    return 1;
  }

  const dest = computeDestinationStep(fromStep, dice);
  if (dest === null) return null;

  if (dest >= 1 && dest <= 51) {
    const g = globalFromOuterStep(playerIndex, dest);
    if (g !== null && isSafeGlobal(g)) return dest;
    return dest;
  }

  if (dest >= 52 && dest <= FINISHED_STEP) {
    return dest;
  }

  return null;
}

function captureOpponentsAtGlobal(state, capturingPlayerIndex, globalIndex) {
  for (let p = 0; p < state.players.length; p += 1) {
    if (p === capturingPlayerIndex) continue;
    for (const t of state.players[p].tokens) {
      if (t.step < 1 || t.step > 51) continue;
      const g = globalFromOuterStep(p, t.step);
      if (g === globalIndex) {
        t.step = -1;
      }
    }
  }
}

/**
 * Apply move; returns new state.
 */
export function applyMove(state, tokenId, dice) {
  const next = cloneState(state);
  const pIdx = next.currentPlayerIndex;
  const player = next.players[pIdx];
  const token = player.tokens[tokenId];
  const fromStep = token.step;

  const dest = tryGetLegalDestination(next, pIdx, fromStep, dice);
  if (dest === null) {
    return state;
  }

  const landingGlobal =
    dest >= 1 && dest <= 51 ? globalFromOuterStep(pIdx, dest) : null;

  if (landingGlobal !== null && !isSafeGlobal(landingGlobal)) {
    captureOpponentsAtGlobal(next, pIdx, landingGlobal);
  }

  token.step = dest;

  const won = next.players[pIdx].tokens.every((t) => t.step === FINISHED_STEP);
  if (won) {
    next.gameStatus = 'finished';
    next.phase = 'finished';
    next.pendingDice = null;
    return next;
  }

  const rolledSix = dice === 6;
  if (rolledSix) {
    next.phase = 'rolling';
    next.pendingDice = null;
  } else {
    next.currentPlayerIndex = (pIdx + 1) % next.players.length;
    next.phase = 'rolling';
    next.pendingDice = null;
  }

  return next;
}

/**
 * Register a dice roll (before moving). Handles third-six forfeit and no-move pass.
 */
export function applyDiceRoll(state, dice) {
  const next = cloneState(state);
  if (state.gameStatus === 'finished') return state;

  if (dice === 6 && state.consecutiveSixes === MAX_CONSECUTIVE_SIXES - 1) {
    next.consecutiveSixes = 0;
    next.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
    next.phase = 'rolling';
    next.pendingDice = null;
    return next;
  }

  if (dice === 6) {
    next.consecutiveSixes = state.consecutiveSixes + 1;
  } else {
    next.consecutiveSixes = 0;
  }

  const moves = getLegalMoves(next, dice);
  if (moves.length === 0) {
    next.consecutiveSixes = 0;
    next.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
    next.phase = 'rolling';
    next.pendingDice = null;
    return next;
  }

  next.pendingDice = dice;
  next.phase = 'moving';
  return next;
}

export function createInitialState(playerCount) {
  const n = Math.min(4, Math.max(2, playerCount));
  const players = [];
  for (let i = 0; i < n; i += 1) {
    players.push({
      colorIndex: i,
      tokens: Array.from({ length: TOKENS_PER_PLAYER }, (_, id) => ({ id, step: -1 })),
    });
  }
  return {
    players,
    currentPlayerIndex: 0,
    phase: 'rolling',
    pendingDice: null,
    consecutiveSixes: 0,
    gameStatus: 'playing',
  };
}

export function getCurrentPlayerLabel(state, labels) {
  const p = state.players[state.currentPlayerIndex];
  return labels[p.colorIndex];
}
