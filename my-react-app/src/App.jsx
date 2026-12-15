import { useEffect, useReducer, useState } from 'react';
import ListView from './components/ListView';
import Table from './components/Table';
import { GroupButtons, ListViewButtons } from './components/GroupButtons';
import {CourtSize, TimeSlotDuration} from './components/UserInputs';
import Button from './components/Button';
import { buildGameLookup, buildTeamLookup } from './utils/groups';
import { cellsReducer, initialCells } from './utils/cellsReducer';
import { validateName } from './utils/validation';
import { loadStorage, saveStorage } from './utils/storage';


const START_COURTS = 3;
const ROWS = 10; // 1 header row + 9 time slots

/**
 * Root component for the Draw Organiser.
 * Holds the schedule state and passes it to the game list and the table.
 *
 * @returns {JSX.Element} The page header, court input, list of unplaced games and schedule table
 */
export default function Draw() {

  const initial_teams = [
    {id: 'meow', name: 'Meow'},
    {id: 'woof', name: 'Woof'},
    {id: 'moo', name: 'Moo'},
    {id: 'roar', name: 'Roar'},
    {id: 'iron', name: 'Iron'},
    {id: 'bronze', name: 'Bronze'},
    {id: 'silver', name: 'Silver'},
    {id: 'copper', name: 'Copper'}
  ]
  const initial_groups = [
    {id: 'g1', name: 'A', color: 'red', teamsId: ['meow', 'woof', 'moo', 'roar']},
    {id: 'g2', name: 'B', color: 'blue', teamsId: ['iron', 'bronze', 'silver', 'copper']}
  ]



  const [saved] = useState(() => loadStorage());
  console.log(saved);
  // States
  const [listView, setListView] = useState('games');
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [teams, setTeams] = useState(() => saved?.teams ?? initial_teams);
  const [groups, setGroups] = useState(() => saved?.groups ?? initial_groups);
  const [courts, setCourts] = useState(() => saved?.courts ?? START_COURTS);
  const [timeSlot, setTimeSlot] = useState(() => saved?.slotLength ?? 40);
  
  // Display-ready games keyed by id, rebuilt each render from groups and teams (not state)
  const teamsById = buildTeamLookup(teams); 
  const gamesById = buildGameLookup(groups, teams);

    // Variables for Validation
  const groupNames = groups.map((group) => group.name);
  const teamNames = teams.map((team) => team.name);



  // Grid plus undo/redo history ({ past, present, future }), updated only via dispatch
  const [history, dispatch] = useReducer ( cellsReducer, null, () => 
    saved?.cells
    ? { past: [], present: saved.cells, future: [] }
    : initialCells(ROWS, START_COURTS + 1)
  );

  const cells = history.present;

  useEffect(() => {
    saveStorage({teams, groups, cells, courts, slotLength: timeSlot});
    console.log('save');
  })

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

  function handleClearCell(row, col) {
    dispatch({type: 'clear', row, col})
  }

  /**
   * Removes a team: from the team list, from its group, and any of its games from the table.
   * Asks first when the team has games scheduled. Clears undo history for the table.
   *
   * @param {string} teamId - Id of the team to remove
   */
  function handleRemoveTeam(teamId) {
    const team = teamsById[teamId];
    if (!team) return;

    // How many of this team's games are in the table right now
    const scheduled = cells.flat().filter((gameId) => {
      const game = gameId && gamesById[gameId];
      return game && (game.teamA === teamId || game.teamB === teamId);
    }).length;

    const message = scheduled > 0
      ? `Remove ${team.name}? This also removes ${scheduled} scheduled game${scheduled === 1 ? '' : 's'}, and clears undo history.`
      : `Remove ${team.name}?`;
    if (!window.confirm(message)) return;

    // Clear its games from the table first, using the lookup from before the removal
    dispatch({ type: 'removeTeam', teamId, gamesById });
    setTeams((prev) => prev.filter((t) => t.id !== teamId));
    setGroups((prev) =>
      prev.map((group) =>
        group.teamsId.includes(teamId)
          ? { ...group, teamsId: group.teamsId.filter((id) => id !== teamId) }
          : group
      )
    );
  }

  function handleAddGroup(n) {
    const newGroup = {
      id: crypto.randomUUID(), 
      color:'orange', 
      name:n, 
      teamsId:[]
    }
    setGroups((prev) => [...prev, newGroup]);
  }

  function handleAddTeam(n) {
    const newTeam = {
      id: crypto.randomUUID(),
      name: n
    }
    setTeams((prev) => [...prev, newTeam])

    setGroups((prev) =>
      prev.map((group) =>
        group.id === selectedGroupId
          ? { ...group, teamsId: [...group.teamsId, newTeam.id] }
          : group                                                
      ));
  }

  function handleEditTeam(teamId, name) {
    setTeams((prev) => 
      prev.map((team) =>
        team.id === teamId ? {... team, name}
        : team));

  }

  


  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white px-6 py-4">
        <h1 className="text-2xl font-bold">Draw Organiser</h1>
      </header>

      <main className="grid grid-cols-[280px_1fr] items-start gap-6 p-6">
        {/* Sidebar: settings, group/view choice and the game or team list */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4">
            <CourtSize courts={courts} onCourtsChange={handleCourtsChange} />
            <TimeSlotDuration newDuration={timeSlot} onDurationChange={handleTimeSlotChange} />
          </div>

          <GroupButtons 
            groups={groups} 
            selectedGroup={selectedGroupId} 
            onSelectGroup={handleSelectedGroupId} 
            handleAddGroup={handleAddGroup} 
            validate={(name)=>validateName(name, groupNames)}
          />

          <ListViewButtons 
            listView={listView} 
            onToggle={handleListView} 
          />

          <ListView
            groups={groups} 
            selectedGroupId={selectedGroupId} 
            listView={listView} 
            gamesById={gamesById} 
            teamsById={teamsById} 
            cells={cells} 
            handleAddTeam={handleAddTeam} 
            handleEditTeam={handleEditTeam}
            onRemoveTeam={handleRemoveTeam}
            validate={(name, prevName) =>
              validateName(name, teamNames.filter((existing) => existing !== prevName))
            }
          />
        </section>

        {/* Schedule: actions and the grid */}
        <section className="flex flex-col gap-3">
          <div className="flex gap-2">
            <Button onClick={automatic}>Autofill</Button>
            <Button onClick={() => dispatch({ type: 'undo' })} disabled={history.past.length === 0}>
              Undo
            </Button>
            <Button onClick={() => dispatch({ type: 'redo' })} disabled={history.future.length === 0}>
              Redo
            </Button>

            <Button onClick={() => dispatch({ type: 'clearAll' })} disabled={cells.flat().every((cell) => cell === null)}>
              Clear
            </Button>
          </div>
          <Table cells={cells} gamesById={gamesById} duration={timeSlot} onTeamDrop={handleDrop} onClearCell={handleClearCell} />
        </section>
      </main>
    </div>
  );
}
