import { describe, it, expect } from 'vitest';
import { applyDrop, autoApply, countGroupGames, countTeamGames, hasClash } from '../schedule';
import { buildGameLookup } from '../groups';
import { resizeGrid } from '../grid';

const teams = ['meow', 'woof', 'moo', 'roar', 'iron', 'bronze'].map((id) => ({ id, name: id }));
const groups = [
  { id: 'g1', name: 'A', color: 'red', teamsId: ['meow', 'woof', 'moo', 'roar'] },
  { id: 'g2', name: 'B', color: 'blue', teamsId: ['iron', 'bronze'] },
];
const gamesById = buildGameLookup(groups, teams);

// Game ids used in the tests
const MEOW_WOOF = 'g1-meow-woof';
const MEOW_MOO = 'g1-meow-moo';
const MEOW_ROAR = 'g1-meow-roar';
const WOOF_MOO = 'g1-woof-moo';
const MOO_ROAR = 'g1-moo-roar';
const IRON_BRONZE = 'g2-iron-bronze';

const emptyGrid = () => resizeGrid([], 4, 4);

/** Places games from the list one after another, failing the test if any is refused. */
function place(grid, ...drops) {
  return drops.reduce((g, [row, col, id]) => {
    const next = applyDrop(g, gamesById, row, col, id, null, null);
    if (!next) throw new Error(`setup drop of ${id} was refused`);
    return next;
  }, grid);
}

describe('hasClash', () => {
  it('is false for an empty cell', () => {
    expect(hasClash(emptyGrid(), gamesById, 1, 1)).toBe(false);
  });

  it('is true when a team plays twice in the same row', () => {
    const grid = emptyGrid();
    grid[1][1] = MEOW_WOOF;
    grid[1][2] = MEOW_MOO;
    expect(hasClash(grid, gamesById, 1, 1)).toBe(true);
  });

  it('is false when games in the same row share no teams', () => {
    const grid = emptyGrid();
    grid[1][1] = MEOW_WOOF;
    grid[1][2] = MOO_ROAR;
    expect(hasClash(grid, gamesById, 1, 1)).toBe(false);
  });

  it('ignores games in other rows', () => {
    const grid = emptyGrid();
    grid[1][1] = MEOW_WOOF;
    grid[2][1] = MEOW_MOO;
    expect(hasClash(grid, gamesById, 1, 1)).toBe(false);
  });
});

describe('applyDrop: placing from the list', () => {
  it('places a game in an empty cell', () => {
    const grid = applyDrop(emptyGrid(), gamesById, 1, 1, MEOW_WOOF, null, null);
    expect(grid[1][1]).toBe(MEOW_WOOF);
  });

  it('refuses drops onto the court and time labels', () => {
    expect(applyDrop(emptyGrid(), gamesById, 0, 1, MEOW_WOOF, null, null)).toBeNull();
    expect(applyDrop(emptyGrid(), gamesById, 1, 0, MEOW_WOOF, null, null)).toBeNull();
  });

  it('refuses a game whose team already plays in that time slot', () => {
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF]);
    expect(applyDrop(grid, gamesById, 1, 2, MEOW_MOO, null, null)).toBeNull();
  });

  it('allows the same team in a different time slot', () => {
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF]);
    expect(applyDrop(grid, gamesById, 2, 1, MEOW_MOO, null, null)).not.toBeNull();
  });

  it('allows games from another group in the same time slot', () => {
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF]);
    expect(applyDrop(grid, gamesById, 1, 2, IRON_BRONZE, null, null)).not.toBeNull();
  });

  it('replaces the game in a filled cell', () => {
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF]);
    const next = applyDrop(grid, gamesById, 1, 1, IRON_BRONZE, null, null);
    expect(next[1][1]).toBe(IRON_BRONZE);
    expect(next.flat()).not.toContain(MEOW_WOOF); // goes back to the list
  });

  it('does not change the original grid', () => {
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF]);
    applyDrop(grid, gamesById, 2, 2, IRON_BRONZE, null, null);
    expect(grid[2][2]).toBeNull();
  });
});

describe('applyDrop: moving between cells', () => {
  it('moves a game and empties its old cell', () => {
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF]);
    const next = applyDrop(grid, gamesById, 2, 2, MEOW_WOOF, 1, 1);
    expect(next[2][2]).toBe(MEOW_WOOF);
    expect(next[1][1]).toBeNull();
  });

  it('allows moving within the same time slot (no clash with itself)', () => {
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF]);
    const next = applyDrop(grid, gamesById, 1, 2, MEOW_WOOF, 1, 1);
    expect(next[1][2]).toBe(MEOW_WOOF);
    expect(next[1][1]).toBeNull();
  });

  it('leaves the game in place when dropped on its own cell', () => {
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF]);
    expect(applyDrop(grid, gamesById, 1, 1, MEOW_WOOF, 1, 1)[1][1]).toBe(MEOW_WOOF);
  });

  it('swaps two games when neither ends up clashing', () => {
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF], [2, 1, IRON_BRONZE]);
    const next = applyDrop(grid, gamesById, 2, 1, MEOW_WOOF, 1, 1);
    expect(next[2][1]).toBe(MEOW_WOOF);
    expect(next[1][1]).toBe(IRON_BRONZE);
  });

  it('refuses a swap where the dragged game clashes in its new slot', () => {
    // Row 1: Meow v Woof, Moo v Roar.  Row 2: Woof v Moo
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF], [1, 2, MOO_ROAR], [2, 1, WOOF_MOO]);
    // Woof v Moo onto Moo v Roar → Woof would play twice in row 1
    expect(applyDrop(grid, gamesById, 1, 2, WOOF_MOO, 2, 1)).toBeNull();
  });

  it('refuses a swap where the returning game clashes in the old slot', () => {
    // Row 1: Iron v Bronze, Moo v Roar.  Row 2: Meow v Roar
    const grid = place(emptyGrid(), [1, 1, IRON_BRONZE], [1, 2, MOO_ROAR], [2, 1, MEOW_ROAR]);
    // Iron v Bronze onto Meow v Roar → Meow v Roar returns to row 1, where Roar already plays
    expect(applyDrop(grid, gamesById, 2, 1, IRON_BRONZE, 1, 1)).toBeNull();
  });
});

describe('autoApply', () => {
  // All game ids from the sample data: 6 from Group A + 1 from Group B
  const allGameIds = Object.keys(gamesById);

  // Bigger than emptyGrid(), so there's definitely room for every game
  const roomyGrid = () => resizeGrid([], 10, 4); // 9 time slots, 3 courts

  /** Every game id placed in the grid (ignores empty cells) */
  const placedIds = (grid) => grid.flat().filter((id) => id !== null);

  /** True if any game cell clashes with another in its row */
  const anyClash = (grid) =>
    grid.some((row, i) => row.some((_, j) => i > 0 && j > 0 && hasClash(grid, gamesById, i, j)));

  it('places every game when there is enough room', () => {
    const grid = autoApply(roomyGrid(), gamesById);
    expect(placedIds(grid).sort()).toEqual([...allGameIds].sort());
  });

  it('never puts a team in two games in the same time slot', () => {
    expect(anyClash(autoApply(roomyGrid(), gamesById))).toBe(false);
  });

  it('places each game only once', () => {
    const ids = placedIds(autoApply(roomyGrid(), gamesById));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('leaves the label row and time column empty', () => {
    const grid = autoApply(roomyGrid(), gamesById);
    expect(grid[0].every((cell) => cell === null)).toBe(true);
    expect(grid.every((row) => row[0] === null)).toBe(true);
  });

  it('keeps games that were already placed by hand', () => {
    const start = roomyGrid();
    start[5][2] = MEOW_WOOF;
    const grid = autoApply(start, gamesById);
    expect(grid[5][2]).toBe(MEOW_WOOF);
    expect(placedIds(grid).filter((id) => id === MEOW_WOOF)).toHaveLength(1);
  });

  it('leaves games unplaced when there is not enough room', () => {
    const tiny = resizeGrid([], 2, 2); // 1 time slot, 1 court → room for 1 game
    const grid = autoApply(tiny, gamesById);
    expect(placedIds(grid)).toHaveLength(1);
    expect(anyClash(grid)).toBe(false);
  });

  it('does not change the grid it was given', () => {
    const start = roomyGrid();
    autoApply(start, gamesById);
    expect(placedIds(start)).toHaveLength(0);
  });

  it('does nothing when every game is already placed', () => {
    const full = autoApply(roomyGrid(), gamesById);
    expect(autoApply(full, gamesById)).toEqual(full);
  });
});

describe('countTeamGames', () => {
  it('is 0 for an empty grid', () => {
    expect(countTeamGames(emptyGrid(), gamesById, 'meow')).toBe(0);
  });

  it('counts games where the team is either side', () => {
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF], [2, 1, WOOF_MOO], [3, 1, MOO_ROAR]);
    expect(countTeamGames(grid, gamesById, 'woof')).toBe(2);
    expect(countTeamGames(grid, gamesById, 'moo')).toBe(2);
    expect(countTeamGames(grid, gamesById, 'meow')).toBe(1);
  });

  it('ignores other teams and unknown game ids', () => {
    const grid = place(emptyGrid(), [1, 1, IRON_BRONZE]);
    grid[2][2] = 'no-such-game';
    expect(countTeamGames(grid, gamesById, 'meow')).toBe(0);
    expect(countTeamGames(grid, gamesById, 'iron')).toBe(1);
  });
});

describe('countGroupGames', () => {
  it('is 0 for an empty grid', () => {
    expect(countGroupGames(emptyGrid(), gamesById, 'g1')).toBe(0);
  });

  it('counts only the placed games of that group', () => {
    const grid = place(emptyGrid(), [1, 1, MEOW_WOOF], [1, 2, IRON_BRONZE], [2, 1, MOO_ROAR]);
    expect(countGroupGames(grid, gamesById, 'g1')).toBe(2);
    expect(countGroupGames(grid, gamesById, 'g2')).toBe(1);
  });

  it('ignores unknown game ids', () => {
    const grid = emptyGrid();
    grid[1][1] = 'no-such-game';
    expect(countGroupGames(grid, gamesById, 'g1')).toBe(0);
  });
});
