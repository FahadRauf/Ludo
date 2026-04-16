import {
  PLAYER_START,
  OUTER_STEP_MIN,
  OUTER_STEP_MAX,
  HOME_STEP_MIN,
  HOME_STEP_MAX,
  FINISHED_STEP,
  SAFE_GLOBAL_INDICES,
} from './constants.js';

/**
 * Global outer-ring index (0–51) for a token on the outer path.
 * step 1 = player’s colored start square.
 */
export function globalFromOuterStep(playerIndex, step) {
  if (step < OUTER_STEP_MIN || step > OUTER_STEP_MAX) return null;
  const start = PLAYER_START[playerIndex];
  return (start + step - 1) % 52;
}

export function isSafeGlobal(globalIndex) {
  if (globalIndex == null) return true;
  return SAFE_GLOBAL_INDICES.has(globalIndex);
}

/**
 * Compute destination step after moving `dice` from `fromStep`.
 * Returns null if the move is illegal (overshoot home, etc.).
 */
export function computeDestinationStep(fromStep, dice) {
  if (fromStep < 0 || fromStep >= FINISHED_STEP) return null;
  const next = fromStep + dice;
  if (next > FINISHED_STEP) return null;
  return next;
}

/**
 * Enumerate each step index visited after each single increment along the journey
 * (for animation): from exclusive `fromStep` to inclusive `toStep`.
 */
export function enumerateStepsAlongPath(fromStep, toStep) {
  let start = fromStep + 1;
  if (fromStep < 0) start = 1;
  if (toStep < start) return [];
  const out = [];
  for (let s = start; s <= toStep; s += 1) {
    out.push(s);
  }
  return out;
}

/**
 * For rendering: outer ring uses global index; home uses spoke position 0–3 for steps 52–55.
 */
export function homeSpokeIndex(step) {
  if (step < HOME_STEP_MIN || step > HOME_STEP_MAX) return null;
  return step - HOME_STEP_MIN;
}

export {
  OUTER_STEP_MIN,
  OUTER_STEP_MAX,
  HOME_STEP_MIN,
  HOME_STEP_MAX,
  FINISHED_STEP,
};
