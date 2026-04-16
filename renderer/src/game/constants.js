/** Player order: Red → Blue → Green → Yellow (clockwise turn order). */
export const PLAYER_COLORS = ['red', 'blue', 'green', 'yellow'];

export const PLAYER_LABELS = ['Red', 'Blue', 'Green', 'Yellow'];

/** Global cell index (0–51) where each color’s track begins (clockwise). */
export const PLAYER_START = [0, 13, 26, 39];

/**
 * Star / safe cells on the outer ring (global indices).
 * These match the usual 8 safe squares on a classic Ludo cross board.
 */
export const SAFE_GLOBAL_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

export const TOKENS_PER_PLAYER = 4;

export const DICE_MIN = 1;
export const DICE_MAX = 6;

/** Step index on a token’s journey: 1–51 outer, 52–55 home column, 56 finished. */
export const OUTER_STEP_MIN = 1;
export const OUTER_STEP_MAX = 51;
export const HOME_STEP_MIN = 52;
export const HOME_STEP_MAX = 55;
export const FINISHED_STEP = 56;

/** After this many consecutive 6s, the turn is forfeited (common house rule). */
export const MAX_CONSECUTIVE_SIXES = 3;
