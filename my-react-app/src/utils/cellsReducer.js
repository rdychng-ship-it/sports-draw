import { resizeGrid } from './grid';
import { applyDrop, autoApply } from './schedule';

// How many past grids to keep for undo
const HISTORY_LIMIT = 50;

/**
 * Builds the starting state: an empty grid with no history.
 *
 * @param {number} rows - Number of rows, including the header row
 * @param {number} cols - Number of columns, including the time column
 * @returns {{ past: (string|null)[][][], present: (string|null)[][], future: (string|null)[][][] }}
 *   The grid (present) plus empty undo (past) and redo (future) lists
 */
export function initialCells(rows, cols) {
  return { past: [], present: resizeGrid([], rows, cols), future: [] };
}

/**
 * Makes `next` the present grid and saves the old one for undo.
 * If nothing changed (same grid), history is left alone.
 *
 * @param {{ past: Array, present: (string|null)[][], future: Array }} state - Current grid plus history
 * @param {(string|null)[][]} next - The new grid
 * @returns {{ past: Array, present: (string|null)[][], future: Array }} The updated state
 */
function commit(state, next) {
  if (next === state.present) return state; // e.g. a refused drop
  return {
    past: [...state.past, state.present].slice(-HISTORY_LIMIT), // keep the most recent only
    present: next,
    future: [], // a new change makes old redos meaningless
  };
}

/**
 * Works out the next state for an action, keeping undo/redo history.
 *
 * @param {{ past: Array, present: (string|null)[][], future: Array }} state - Current grid plus history
 * @param {Object} action - What happened; `type` says which kind of change
 * @returns {{ past: Array, present: (string|null)[][], future: Array }} The new state
 */
export function cellsReducer(state, action) {
  switch (action.type) {
    case 'drop':
      return commit(
        state,
        applyDrop(state.present, action.gamesById, action.row, action.col,
                  action.gameId, action.rOrigin, action.cOrigin) ?? state.present
      );

    case 'autofill':
      return commit(state, autoApply(state.present, action.gamesById));

    case 'resize':
      // Old grids have the old size, so history is cleared rather than kept
      return { past: [], present: resizeGrid(state.present, action.rows, action.cols), future: [] };

    case 'undo':
      if (state.past.length === 0) return state;
      return {
        past: state.past.slice(0, -1),              // everything except the last
        present: state.past[state.past.length - 1], // the last saved grid
        future: [state.present, ...state.future],   // so redo can bring it back
      };

    case 'redo':
      if (state.future.length === 0) return state;
      return {
        past: [...state.past, state.present],
        present: state.future[0],
        future: state.future.slice(1),
      };

    case 'clear':
      // Empty one cell; its game goes back to the list. Undoable via commit.
      return commit(
        state,
        state.present.map((rowArr, i) =>
          rowArr.map((cell, j) => (i === action.row && j === action.col ? null : cell))
        )
      );

    case 'removeTeam': {
      // Empty every cell whose game involves the removed team.
      // action.gamesById is the lookup from BEFORE the removal, so it still knows those games.
      const involvesTeam = (gameId) => {
        const game = action.gamesById[gameId];
        return game && (game.teamA === action.teamId || game.teamB === action.teamId);
      };
      const next = state.present.map((rowArr) =>
        rowArr.map((cell) => (cell && involvesTeam(cell) ? null : cell))
      );
      // History is cleared: undo can't bring the team back, so old grids would hold games
      // for a team that no longer exists.
      return { past: [], present: next, future: [] };
    }

    case 'clearAll': {
      return commit(
        state,
        state.present.map((rowArr) => rowArr.map(() => null))
      )
    }

    default:
      throw new Error(`Unknown cells action: ${action.type}`);
  }
}
