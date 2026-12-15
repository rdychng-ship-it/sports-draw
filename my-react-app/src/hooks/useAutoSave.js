import { useEffect } from 'react';
import { saveStorage } from '../utils/storage';

/**
 * Saves the schedule to localStorage whenever any part of it changes.
 *
 * @param {Object} data - The schedule to save (same shape as saveStorage takes)
 * @param {Object[]} data.teams - All teams
 * @param {Object[]} data.groups - All groups
 * @param {(string|null)[][]} data.cells - The current grid of game ids
 * @param {number} data.courts - Number of courts
 * @param {number} data.slotLength - Minutes per time slot
 */
export function useAutoSave({ teams, groups, cells, courts, slotLength }) {
  useEffect(() => {
    saveStorage({ teams, groups, cells, courts, slotLength });
  }, [teams, groups, cells, courts, slotLength]);
}
