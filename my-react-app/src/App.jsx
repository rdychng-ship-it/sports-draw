import { useReducer, useState } from 'react';
import Group from './components/Group';
import Table from './components/Table';
import {CourtSize, TimeSlotDuration} from './components/UserInputs';
import { buildGameLookup, buildTeamLookup, getGroupTeams } from './utils/groups';
import { cellsReducer, initialCells } from './utils/cellsReducer';
import { GroupButtons, ListViewButtons } from './components/GroupButtons';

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
    {id: 'g1', name: 'A', color: 'red', teamsId: ['meow', 'woof', 'moo', 'roar']},
    {id: 'g2', name: 'B', color: 'blue', teamsId: ['iron', 'bronze', 'silver', 'copper']}
  ]

  // Display-ready games keyed by id, rebuilt each render from groups and teams (not state)
  const teamsById = buildTeamLookup(teams); 
  const gamesById = buildGameLookup(groups, teams);

  // States
  const [listView, setListView] = useState('games');
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [courts, setCourts] = useState(START_COURTS);
  const [timeSlot, setTimeSlot] = useState('40');


  // Grid plus undo/redo history ({ past, present, future }), updated only via dispatch
  const [history, dispatch] = useReducer (
    cellsReducer,
    null,
    () => initialCells(ROWS, START_COURTS + 1)
  );

  const cells = history.present;


  // Handles user Inputs
  function handleCourtsChange(n) {
    setCourts(n);
    dispatch({type: 'resize', rows: ROWS, cols: n+1})
  }

  function handleTimeSlotChange(n) {
    setTimeSlot(n)
  }

  function handleDrop(row, col, gameId, r_origin, c_origin) {
    dispatch({ type: 'drop', gamesById, row, col, gameId, rOrigin: r_origin, cOrigin: c_origin });
  }

  function handleSelectedGroupId(n) {
    setSelectedGroupId(n)
  }

  function handleListView(n) {
    setListView(n)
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

          <GroupButtons groups={groups} selectedGroup={selectedGroupId} onSelectGroup={handleSelectedGroupId} />

          <ListViewButtons onToggle={handleListView}/>

          <Group groups={groups} selectedGroupId={selectedGroupId} getGroupTeams={getGroupTeams} listView={listView} gamesById={gamesById} cells={cells}/>

          <button type='button' onClick={automatic}>Press</button>
        </section>

        <section>
          <button type="button" onClick={() => dispatch({ type: 'undo' })} disabled={history.past.length === 0}>
            Undo
          </button>
          <button type="button" onClick={() => dispatch({ type: 'redo' })} disabled={history.future.length === 0}>
            Redo
          </button>
          <Table cells={cells} gamesById={gamesById} duration={timeSlot} onTeamDrop={handleDrop} />
        </section>
        
      </main>
    </>
  );
}
