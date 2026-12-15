import { useReducer } from 'react';
import { cellsReducer, initialCells } from '../utils/cellsReducer';
import { ROWS, START_COURTS } from '../utils/constants';

/**
 * Holds the schedule grid with undo/redo history, and the actions that change it.
 *
 * @param {Object|null} saved - Data from loadStorage(), or null for a fresh grid
 * @param {Object} gamesById - Lookup of game id → game, used to check clashes
 */
export function useSchedule(saved, gamesById) {
  const [history, dispatch] = useReducer(cellsReducer, null, () =>
    saved?.cells
      ? { past: [], present: saved.cells, future: [] }
      : initialCells(ROWS, START_COURTS + 1)
  );

  return {
    cells: history.present,
    // Worked out from the grid (minus the time column), so it can't get out of sync
    courts: history.present[0].length - 1,
    canUndo: history.past.length > 0, 
    canRedo: history.future.length > 0,
    canClear: history.present.flat().some((cell) => cell !== null),

    drop: (row, col, gameId, rOrigin, cOrigin) =>
      dispatch({ type: 'drop', gamesById, row, col, gameId, rOrigin, cOrigin }),
    autofill: () => dispatch({ type: 'autofill', gamesById }),
    setCourts: (courts) => dispatch({ type: 'resize', rows: ROWS, cols: courts + 1 }),
    removeTeam: (teamId) => dispatch({ type: 'removeTeam', teamId, gamesById }),
    clearCell: (row, col) => dispatch({ type: 'clear', row, col }),
    clearAll: () => dispatch({ type: 'clearAll' }),
    undo: () => dispatch({ type: 'undo' }),
    redo: () => dispatch({ type: 'redo' }),
  };
}