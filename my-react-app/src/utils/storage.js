const STORAGE_KEY='draw-organiser';
const SAVE_VERSION= 1;

/**
 * Saves the schedule to the browser's localStorage, so it survives a refresh.
 * Failures (e.g. private browsing or full storage) are logged, not thrown.
 *
 * @param {Object} data - The schedule to save
 * @param {{ id: string, name: string }[]} data.teams - All teams
 * @param {{ id: string, name: string, color: string, teamsId: string[] }[]} data.groups - All groups
 * @param {(string|null)[][]} data.cells - The current grid of game ids (not the undo history)
 * @param {number} data.courts - Number of courts
 * @param {number} data.slotLength - Minutes per time slot
 */
export function saveStorage({teams, groups, cells, courts, slotLength}) {
    try {
        const toSave = {
            version: SAVE_VERSION,
            teams,
            groups,
            cells,
            courts,
            slotLength,
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
        
    } catch (error){
        console.error('Could not save schedule', error);
    }
    
}

/**
 * Loads the saved schedule from the browser's localStorage.
 * Returns null when there is nothing usable, so the caller falls back to defaults:
 * nothing saved yet, data from a different save version, data in the wrong shape,
 * or text that isn't valid JSON.
 *
 * @returns {{
*   version: number,
*   teams: { id: string, name: string }[],
*   groups: { id: string, name: string, color: string, teamsId: string[] }[],
*   cells: (string|null)[][],
*   courts: number,
*   slotLength: number
* } | null} The saved schedule, or null if there isn't a valid one
*/
export function loadStorage() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        // Nothing saved yet (null) or saved by a different version of the app
        if (saved?.version !== SAVE_VERSION) {
            return null;
        }

        // Guard against data that has the right version but the wrong shape
        if (!Array.isArray(saved.teams) || !Array.isArray(saved.groups) || !Array.isArray(saved.cells)) {
            return null;
        }

        return saved;
    } catch (error) {
        // Saved text wasn't valid JSON, or localStorage is blocked
        console.error('Could not load schedule', error);
        return null;
    }
}
