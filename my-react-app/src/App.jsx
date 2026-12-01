import { useReducer, useState } from 'react';
import Group from './components/Group';
import Table from './components/Table';
import { resizeGrid } from './utils/grid';
import { buildGameLookup } from './utils/groups';
import { applyDrop, autoApply } from './utils/schedule';
import {CourtSize, TimeSlotDuration} from './components/UserInputs';
import { cellsReducer } from './utils/cellsReducer';
const START_COURTS = 3;
const ROWS = 10; // 1 header row + 9 time slots

/**
 * Root component for the Draw Organiser.
 * Holds the schedule state and passes it to the game list and the table.
 *
 * @returns {JSX.Element} The page header, court input, list of unplaced games and schedule table
 */
export default function Draw() {

  const teams = [
    {id: 'meow', name: 'Meow'},
    {id: 'woof', name: 'Woof'},
    {id: 'moo', name: 'Moo'},
    {id: 'roar', name: 'Roar'},
    {id: 'iron', name: 'Iron'},
    {id: 'bronze', name: 'Bronze'},
    {id: 'silver', name: 'Silver'},
    {id: 'copper', name: 'Copper'}
  ]
  const groups = [
    {id: 'g1', name: 'A', color: 'red', teamsID: ['meow', 'woof', 'moo', 'roar']},
    {id: 'g2', name: 'B', color: 'blue', teamsID: ['iron', 'bronze', 'silver', 'copper']}
  ]

  // Display-ready games keyed by id, rebuilt each render from groups and teams (not state)
  const gamesById = buildGameLookup(groups, teams);

  const [courts, setCourts] = useState(START_COURTS);

  const [timeSlot, setTimeSlot] = useState('40');

  // Schedule grid: cells[row][col] holds a game id, or null if empty.
  // +1 column for the time labels.

  const [cells, dispatch] = useReducer (
    cellsReducer,
    null,
    () => resizeGrid([], ROWS, START_COURTS + 1)
  );


  function handleCourtsChange(n) {
    setCourts(n);
    dispatch({type: 'resize', rows: ROWS, cols: n+1})
  }

  function handleTimeSlotChange(n) {
    setTimeSlot(n)
  }

  /**
   * Places a game in a cell, swapping with any game already there.
   * Does nothing if the drop would put a team in two games in the same time slot.
   *
   * @param {number} row - Target row
   * @param {number} col - Target column
   * @param {string} gameId - Id of the game being dropped, e.g. "g1-meow-woof"
   * @param {number|null} r_origin - Row it came from, or null if dragged from the list
   * @param {number|null} c_origin - Column it came from, or null if dragged from the list
   */
  function handleDrop(row, col, gameId, r_origin, c_origin) {
    // applyDrop returns null when the drop isn't allowed; keeping prev means nothing changes
    dispatch({ type: 'drop', gamesById, row, col, gameId, rOrigin: r_origin, cOrigin: c_origin });
  }

  function automatic() {
    dispatch({ type: 'autofill', gamesById });
  }
  return (
    <>
      <header><h1>Draw Organizer</h1></header>

      <main>
        <section>
          <CourtSize courts={courts} onCourtsChange={handleCourtsChange} />
          <TimeSlotDuration newDuration={timeSlot} onDurationChange={handleTimeSlotChange} />

          {groups.map((group) => (
            <Group key={group.id} group={group} gamesById={gamesById} cells={cells} />
          ))}
          <button type='button' onClick={automatic}>Press</button>
        </section>
        <section>
          <Table cells={cells} gamesById={gamesById} duration={timeSlot} onTeamDrop={handleDrop} />
        </section>
      </main>
    </>
  );
}
