import { useState } from 'react';
import Table from './components/Table';
import Sidebar from './components/Sidebar';
import ScheduleToolbar from './components/ScheduleToolbar';
import GroupEditDialog from './components/GroupEditDialog';
import { buildGameLookup, buildTeamLookup } from './utils/groups';
import { countGroupGames, countTeamGames } from './utils/schedule';
import { loadStorage } from './utils/storage';
import { useSchedule } from './hooks/useSchedule';
import { useTeamsAndGroups } from './hooks/useTeamsAndGroups';
import { useAutoSave } from './hooks/useAutoSave';

/**
 * Root component for the Draw Organiser.
 * Connects the hooks (teams and groups, schedule, saving) to the sidebar and the table.
 *
 * @returns {JSX.Element} The page header, sidebar, schedule toolbar and schedule table
 */
export default function Draw() {
  // Read localStorage once, on the first render
  const [saved] = useState(() => loadStorage());

  // What's on screen right now (not saved)
  const [listView, setListView] = useState('games');
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [timeSlot, setTimeSlot] = useState(() => saved?.slotLength ?? 40);
  const [editingGroupId, setEditingGroupId] = useState(null); // group shown in the edit panel, or null
  const [newGroupId, setNewGroupId] = useState(null); // group made with "+" that hasn't been saved yet

  const roster = useTeamsAndGroups(saved);

  // Display-ready lookups, rebuilt each render from teams and groups (not state)
  const teamsById = buildTeamLookup(roster.teams);
  const gamesById = buildGameLookup(roster.groups, roster.teams);

  const schedule = useSchedule(saved, gamesById);

  useAutoSave({
    teams: roster.teams,
    groups: roster.groups,
    cells: schedule.cells,
    courts: schedule.courts,
    slotLength: timeSlot,
  });

  /**
   * Removes a team: from the team list, from its group, and any of its games from the table.
   * Asks first, and warns when games will be removed. Clears undo history for the table.
   *
   * @param {string} teamId - Id of the team to remove
   */
  function handleRemoveTeam(teamId) {
    const team = teamsById[teamId];
    if (!team) return;

    const scheduled = countTeamGames(schedule.cells, gamesById, teamId);
    const message = scheduled > 0
      ? `Remove ${team.name}? This also removes ${scheduled} scheduled game${scheduled === 1 ? '' : 's'}, and clears undo history.`
      : `Remove ${team.name}?`;
    if (!window.confirm(message)) return;

    // Clear its games from the table first, while gamesById still knows them
    schedule.removeTeam(teamId);
    roster.removeTeam(teamId);
  }

  /**
   * Deletes a group, its teams and any of their games in the table.
   * Asks first, saying how many teams and scheduled games will go.
   *
   * @param {string} groupId - Id of the group to delete
   */
  function handleDeleteGroup(groupId) {
    const group = roster.groups.find((g) => g.id === groupId);
    if (!group) return;

    const teamCount = group.teamsId.length;
    const scheduled = countGroupGames(schedule.cells, gamesById, groupId);
    let message = `Delete group ${group.name}`;
    if (teamCount > 0) message += ` and its ${teamCount} team${teamCount === 1 ? '' : 's'}`;
    message += '?';
    if (scheduled > 0) {
      message += ` This also removes ${scheduled} scheduled game${scheduled === 1 ? '' : 's'}, and clears undo history.`;
    }
    if (!window.confirm(message)) return;

    // Clear the games first, while gamesById still knows them
    group.teamsId.forEach((teamId) => schedule.removeTeam(teamId));
    roster.removeGroup(groupId);
    setEditingGroupId(null);
    if (selectedGroupId === groupId) setSelectedGroupId(null);
  }

  // "+": make a group straight away so teams can be added to it, then open the panel
  function handleAddGroup() {
    const id = roster.addGroup();
    setNewGroupId(id);
    setEditingGroupId(id);
  }

  // The panel closed: a new group that was never saved is thrown away (with any teams added to it)
  function handleCloseGroupPanel() {
    if (editingGroupId === newGroupId) roster.removeGroup(newGroupId);
    setNewGroupId(null);
    setEditingGroupId(null);
  }

  const editingGroup = roster.groups.find((g) => g.id === editingGroupId);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white px-6 py-4">
        <h1 className="text-2xl font-bold">Draw Organiser</h1>
      </header>

      <main className="grid grid-cols-[280px_1fr] items-start gap-6 p-6">
        <Sidebar
          schedule={schedule}
          roster={roster}
          gamesById={gamesById}
          teamsById={teamsById}
          timeSlot={timeSlot}
          onTimeSlotChange={setTimeSlot}
          selectedGroupId={selectedGroupId}
          onSelectGroup={setSelectedGroupId}
          listView={listView}
          onListViewChange={setListView}
          onRemoveTeam={handleRemoveTeam}
          onEditGroup={setEditingGroupId}
          onAddGroup={handleAddGroup}
        />

        {/* Schedule: actions and the grid */}
        <section className="flex flex-col gap-3">
          <ScheduleToolbar schedule={schedule} />
          <Table
            cells={schedule.cells}
            gamesById={gamesById}
            duration={timeSlot}
            onTeamDrop={schedule.drop}
            onClearCell={schedule.clearCell}
          />
        </section>
      </main>

      {editingGroup && (
        <GroupEditDialog
          key={editingGroup.id} // a different group starts with a fresh draft
          group={editingGroup}
          teamsById={teamsById}
          validateGroupName={roster.validateGroupName}
          validateTeamName={roster.validateTeamName}
          isNew={editingGroup.id === newGroupId}
          onSave={(changes) => {
            roster.updateGroup(editingGroup.id, changes);
            setNewGroupId(null); // saved, so keep it when the panel closes
          }}
          onAddTeam={(name) => roster.addTeam(name, editingGroup.id)}
          onRemoveTeam={handleRemoveTeam}
          onDelete={() => handleDeleteGroup(editingGroup.id)}
          onClose={handleCloseGroupPanel}
        />
      )}
    </div>
  );
}
