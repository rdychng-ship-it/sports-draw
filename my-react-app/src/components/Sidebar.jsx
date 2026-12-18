import ListView from './ListView';
import { GroupButtons, ListViewButtons } from './GroupButtons';
import { CourtSize, TimeSlotDuration } from './UserInputs';

/**
 * The left-hand column: court and slot settings, group and view choice,
 * and the list of games or teams.
 *
 * @param {Object} props
 * @param {ReturnType<typeof import('../hooks/useSchedule').useSchedule>} props.schedule - The schedule from useSchedule
 * @param {ReturnType<typeof import('../hooks/useTeamsAndGroups').useTeamsAndGroups>} props.roster - Teams and groups from useTeamsAndGroups
 * @param {Object} props.gamesById - Lookup of game id → display-ready game
 * @param {Object} props.teamsById - Lookup of team id → team
 * @param {number} props.timeSlot - Minutes per time slot
 * @param {(n: number) => void} props.onTimeSlotChange - Called with a new slot length
 * @param {string|null} props.selectedGroupId - Id of the selected group, or null for all
 * @param {(id: string|null) => void} props.onSelectGroup - Called when a group button is clicked
 * @param {'games'|'teams'} props.listView - Which list is shown
 * @param {(view: 'games'|'teams') => void} props.onListViewChange - Called when the view is toggled
 * @param {(teamId: string) => void} props.onRemoveTeam - Removes a team (after asking)
 * @param {(groupId: string) => void} props.onEditGroup - Opens the edit panel for a group
 * @param {() => void} props.onAddGroup - Creates a new group and opens it for editing
 * @returns {JSX.Element} The sidebar section
 */
export default function Sidebar({
  schedule,
  roster,
  gamesById,
  teamsById,
  timeSlot,
  onTimeSlotChange,
  selectedGroupId,
  onSelectGroup,
  listView,
  onListViewChange,
  onRemoveTeam,
  onEditGroup,
  onAddGroup,
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4">
        <CourtSize courts={schedule.courts} onCourtsChange={schedule.setCourts} />
        <TimeSlotDuration newDuration={timeSlot} onDurationChange={onTimeSlotChange} />
      </div>

      <GroupButtons
        groups={roster.groups}
        selectedGroup={selectedGroupId}
        onSelectGroup={onSelectGroup}
        onAddGroup={onAddGroup}
        onEditGroup={onEditGroup}
      />

      <ListViewButtons listView={listView} onToggle={onListViewChange} />

      <ListView
        groups={roster.groups}
        selectedGroupId={selectedGroupId}
        listView={listView}
        gamesById={gamesById}
        teamsById={teamsById}
        cells={schedule.cells}
        handleAddTeam={(name) => roster.addTeam(name, selectedGroupId)}
        handleEditTeam={roster.renameTeam}
        onRemoveTeam={onRemoveTeam}
        validate={roster.validateTeamName}
      />
    </section>
  );
}
