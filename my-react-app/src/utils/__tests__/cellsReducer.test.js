import { describe, it, expect } from 'vitest';
import { cellsReducer, initialCells } from '../cellsReducer';
import { buildGameLookup } from '../groups';

const teams = ['meow', 'woof', 'moo', 'roar'].map((id) => ({ id, name: id }));
const groups = [{ id: 'g1', name: 'A', color: 'red', teamsId: ['meow', 'woof', 'moo', 'roar'] }];
const gamesById = buildGameLookup(groups, teams);

/** A drop from the list onto a cell */
const drop = (row, col, gameId) => ({
  type: 'drop', gamesById, row, col, gameId, rOrigin: null, cOrigin: null,
});

describe('cellsReducer', () => {
  it('starts with an empty grid and no history', () => {
    const state = initialCells(4, 4);
    expect(state.present).toHaveLength(4);
    expect(state.past).toEqual([]);
    expect(state.future).toEqual([]);
  });

  it('records a drop so it can be undone', () => {
    const start = initialCells(4, 4);
    const after = cellsReducer(start, drop(1, 1, 'g1-meow-woof'));
    expect(after.present[1][1]).toBe('g1-meow-woof');
    expect(after.past).toHaveLength(1);
  });

  it('undo restores the previous grid', () => {
    const start = initialCells(4, 4);
    const after = cellsReducer(start, drop(1, 1, 'g1-meow-woof'));
    expect(cellsReducer(after, { type: 'undo' }).present).toBe(start.present);
  });

  it('redo re-applies an undone change', () => {
    const after = cellsReducer(initialCells(4, 4), drop(1, 1, 'g1-meow-woof'));
    const undone = cellsReducer(after, { type: 'undo' });
    expect(cellsReducer(undone, { type: 'redo' }).present).toBe(after.present);
  });

  it('does not record a refused drop', () => {
    const after = cellsReducer(initialCells(4, 4), drop(1, 1, 'g1-meow-woof'));
    // Meow already plays in row 1
    expect(cellsReducer(after, drop(1, 2, 'g1-meow-moo'))).toBe(after);
  });

  it('clears redo when a new change is made', () => {
    const after = cellsReducer(initialCells(4, 4), drop(1, 1, 'g1-meow-woof'));
    const undone = cellsReducer(after, { type: 'undo' });
    expect(cellsReducer(undone, drop(2, 1, 'g1-moo-roar')).future).toEqual([]);
  });

  it('undo and redo do nothing when there is nothing to undo or redo', () => {
    const start = initialCells(4, 4);
    expect(cellsReducer(start, { type: 'undo' })).toBe(start);
    expect(cellsReducer(start, { type: 'redo' })).toBe(start);
  });

  it('autofill can be undone in one step', () => {
    const start = initialCells(10, 4);
    const filled = cellsReducer(start, { type: 'autofill', gamesById });
    expect(filled.present.flat().filter(Boolean)).toHaveLength(6);
    expect(cellsReducer(filled, { type: 'undo' }).present).toBe(start.present);
  });

  it('resize keeps games and clears history', () => {
    const after = cellsReducer(initialCells(4, 4), drop(1, 1, 'g1-meow-woof'));
    const resized = cellsReducer(after, { type: 'resize', rows: 4, cols: 5 });
    expect(resized.present[1]).toHaveLength(5);
    expect(resized.present[1][1]).toBe('g1-meow-woof');
    expect(resized.past).toEqual([]);
  });

  it('does not change the history arrays it was given', () => {
    const after = cellsReducer(initialCells(4, 4), drop(1, 1, 'g1-meow-woof'));
    const pastBefore = [...after.past];
    cellsReducer(after, { type: 'undo' });
    expect(after.past).toEqual(pastBefore);
  });

  it('throws on an unknown action', () => {
    expect(() => cellsReducer(initialCells(4, 4), { type: 'autofil' })).toThrow();
  });

  it('clears a cell and can be undone', () => {
    const placed = cellsReducer(initialCells(4, 4), drop(1, 1, 'g1-meow-woof'));
    const cleared = cellsReducer(placed, { type: 'clear', row: 1, col: 1 });
    expect(cleared.present[1][1]).toBeNull();
    expect(cellsReducer(cleared, { type: 'undo' }).present[1][1]).toBe('g1-meow-woof');
  });

  it('removeTeam empties every cell with that team, and only those', () => {
    let state = initialCells(4, 4);
    state = cellsReducer(state, drop(1, 1, 'g1-meow-woof'));
    state = cellsReducer(state, drop(2, 1, 'g1-moo-roar'));
    state = cellsReducer(state, drop(3, 2, 'g1-meow-moo'));
    const after = cellsReducer(state, { type: 'removeTeam', teamId: 'meow', gamesById });
    expect(after.present[1][1]).toBeNull();               // Meow vs Woof
    expect(after.present[3][2]).toBeNull();               // Meow vs Moo
    expect(after.present[2][1]).toBe('g1-moo-roar');      // untouched
  });

  it('removeTeam clears undo and redo history', () => {
    const state = cellsReducer(initialCells(4, 4), drop(1, 1, 'g1-meow-woof'));
    const after = cellsReducer(state, { type: 'removeTeam', teamId: 'meow', gamesById });
    expect(after.past).toEqual([]);
    expect(after.future).toEqual([]);
  });

  it('removeTeam leaves the grid alone when the team has no games placed', () => {
    const state = cellsReducer(initialCells(4, 4), drop(1, 1, 'g1-moo-roar'));
    const after = cellsReducer(state, { type: 'removeTeam', teamId: 'meow', gamesById });
    expect(after.present).toEqual(state.present);
  });

  it('clearAll empties every cell', () => {
    let state = cellsReducer(initialCells(4, 4), drop(1, 1, 'g1-meow-woof'));
    state = cellsReducer(state, drop(2, 2, 'g1-moo-roar'));
    const cleared = cellsReducer(state, { type: 'clearAll' });
    expect(cleared.present.flat().every((cell) => cell === null)).toBe(true);
  });

  it('clearAll keeps the grid the same size', () => {
    const state = cellsReducer(initialCells(4, 5), drop(1, 1, 'g1-meow-woof'));
    const cleared = cellsReducer(state, { type: 'clearAll' });
    expect(cleared.present).toHaveLength(4);
    expect(cleared.present.every((row) => row.length === 5)).toBe(true);
  });

  it('clearAll can be undone in one step', () => {
    let state = cellsReducer(initialCells(4, 4), drop(1, 1, 'g1-meow-woof'));
    state = cellsReducer(state, drop(2, 2, 'g1-moo-roar'));
    const restored = cellsReducer(cellsReducer(state, { type: 'clearAll' }), { type: 'undo' });
    expect(restored.present).toBe(state.present);
  });


});
