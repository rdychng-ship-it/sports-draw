// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { saveStorage, loadStorage } from '../storage';

const STORAGE_KEY = 'draw-organiser';

const schedule = {
  teams: [
    { id: 'meow', name: 'Meow' },
    { id: 'woof', name: 'Woof' },
  ],
  groups: [{ id: 'g1', name: 'A', color: 'red', teamsId: ['meow', 'woof'] }],
  cells: [
    [null, 'g1-meow-woof'],
    [null, null],
  ],
  courts: 1,
  slotLength: 15,
};

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('loads back exactly what was saved', () => {
    saveStorage(schedule);
    expect(loadStorage()).toEqual({ version: 1, ...schedule });
  });

  it('returns null when nothing has been saved yet', () => {
    expect(loadStorage()).toBeNull();
  });

  it('returns null for data saved by a different version', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...schedule, version: 0 }));
    expect(loadStorage()).toBeNull();
  });

  it('returns null when the data has the wrong shape', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...schedule, version: 1, teams: { teams: schedule.teams } }),
    );
    expect(loadStorage()).toBeNull();
  });

  it('returns null and logs an error when the saved text is not valid JSON', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.setItem(STORAGE_KEY, '{not json');

    expect(loadStorage()).toBeNull();
    expect(errorSpy).toHaveBeenCalled();
  });

  it('saves only the grid, not the undo history', () => {
    saveStorage(schedule);
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));

    expect(stored.cells).toEqual(schedule.cells);
    expect(stored).not.toHaveProperty('past');
    expect(stored).not.toHaveProperty('future');
  });

  it('logs an error instead of crashing when saving fails', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage full');
    });

    expect(() => saveStorage(schedule)).not.toThrow();
    expect(errorSpy).toHaveBeenCalled();
  });
});