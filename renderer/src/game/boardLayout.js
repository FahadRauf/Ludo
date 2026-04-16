import { globalFromOuterStep, HOME_STEP_MIN, HOME_STEP_MAX, FINISHED_STEP } from './path.js';
import { SAFE_GLOBAL_INDICES, PLAYER_START } from './constants.js';

const GRID = 15;
export const CELL_PCT = 100 / GRID;

function pct(col, row) {
  return {
    left: ((col + 0.5) / GRID) * 100,
    top: ((row + 0.5) / GRID) * 100,
  };
}

/**
 * 52 outer path cells mapped to [col, row] on a 15×15 grid.
 * Traces clockwise from Red's start at bottom-left of the bottom arm.
 *
 * Layout (corrected quadrant assignments):
 *   Blue (TL)   | path | Green (TR)
 *   ------------|center|------------
 *   Red  (BL)   | path | Yellow (BR)
 */
const OUTER_GRID = [
  [6,13],[6,12],[6,11],[6,10],[6,9],
  [5,8],[4,8],[3,8],[2,8],[1,8],[0,8],
  [0,7],[0,6],
  [1,6],[2,6],[3,6],[4,6],[5,6],
  [6,5],[6,4],[6,3],[6,2],[6,1],[6,0],
  [7,0],[8,0],
  [8,1],[8,2],[8,3],[8,4],[8,5],
  [9,6],[10,6],[11,6],[12,6],[13,6],[14,6],
  [14,7],[14,8],
  [13,8],[12,8],[11,8],[10,8],[9,8],
  [8,9],[8,10],[8,11],[8,12],[8,13],[8,14],
  [7,14],[6,14],
];

const OUTER_PERCENT = OUTER_GRID.map(([c, r]) => pct(c, r));

/**
 * Home columns: 4 game-play cells per player (steps 52-55).
 * Each column runs from the outer edge toward the board center.
 */
const HOME_COLUMNS = [
  [[7,13],[7,12],[7,11],[7,10]],
  [[1,7],[2,7],[3,7],[4,7]],
  [[7,1],[7,2],[7,3],[7,4]],
  [[13,7],[12,7],[11,7],[10,7]],
];

/** Token positions when sitting in the home base (step < 0). */
const BASE_SLOTS = [
  [pct(1.5,10.5), pct(3.5,10.5), pct(1.5,12.5), pct(3.5,12.5)],
  [pct(1.5,1.5),  pct(3.5,1.5),  pct(1.5,3.5),  pct(3.5,3.5)],
  [pct(10.5,1.5), pct(12.5,1.5), pct(10.5,3.5), pct(12.5,3.5)],
  [pct(10.5,10.5),pct(12.5,10.5),pct(10.5,12.5),pct(12.5,12.5)],
];

export function getTokenPositionPercent(playerIndex, step, tokenId) {
  if (step < 0) return BASE_SLOTS[playerIndex][tokenId] ?? BASE_SLOTS[playerIndex][0];

  if (step >= 1 && step <= 51) {
    const g = globalFromOuterStep(playerIndex, step);
    if (g == null) return { left: 50, top: 50 };
    return OUTER_PERCENT[g] ?? { left: 50, top: 50 };
  }

  if (step >= HOME_STEP_MIN && step <= HOME_STEP_MAX) {
    const [c, r] = HOME_COLUMNS[playerIndex][step - HOME_STEP_MIN];
    return pct(c, r);
  }

  if (step === FINISHED_STEP) return { left: 50, top: 50 };
  return null;
}

export function getOuterCellPercent(globalIndex) {
  return OUTER_PERCENT[globalIndex] ?? { left: 50, top: 50 };
}

/* ─── Precomputed cell data for board rendering ─── */

const COLORS = ['red', 'blue', 'green', 'yellow'];

const outerMap = new Map();
OUTER_GRID.forEach(([c, r], g) => outerMap.set(`${c},${r}`, g));

const startColorMap = new Map();
PLAYER_START.forEach((g, pi) => startColorMap.set(g, COLORS[pi]));

const HOME_COL_VISUAL = [
  [[7,13],[7,12],[7,11],[7,10],[7,9]],
  [[1,7],[2,7],[3,7],[4,7],[5,7]],
  [[7,1],[7,2],[7,3],[7,4],[7,5]],
  [[13,7],[12,7],[11,7],[10,7],[9,7]],
];

const homeMap = new Map();
HOME_COL_VISUAL.forEach((cells, pi) => {
  cells.forEach(([c, r]) => homeMap.set(`${c},${r}`, pi));
});

export const BOARD_CELLS = (() => {
  const cells = [];
  for (let row = 0; row < GRID; row++) {
    for (let col = 0; col < GRID; col++) {
      if (col >= 6 && col <= 8 && row >= 6 && row <= 8) continue;
      if (!((col >= 6 && col <= 8) || (row >= 6 && row <= 8))) continue;

      const key = `${col},${row}`;
      const g = outerMap.get(key);
      const hp = homeMap.get(key);

      if (g !== undefined) {
        cells.push({
          col, row, type: 'path',
          globalIndex: g,
          safe: SAFE_GLOBAL_INDICES.has(g),
          startColor: startColorMap.get(g) || null,
        });
      } else if (hp !== undefined) {
        cells.push({ col, row, type: 'home', color: COLORS[hp] });
      }
    }
  }
  return cells;
})();
