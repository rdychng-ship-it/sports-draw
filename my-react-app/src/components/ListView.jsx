import { DRAG_TYPE, getGroupTeams } from '../utils/groups';
import InLineEdit from './InlineEdit';
import RemoveButton from './RemoveButton';
import { Pencil } from 'lucide-react';

/**
 * Lists the selected group's unplaced games or its teams
 * (every group's, when no group is selected).
 *
 * @param {Object} props
 * @param {{ id: string, name: string, color: string, teamsId: string[] }[]} props.groups - All groups
 * @param {string|null} props.selectedGroupId - Id of the selected group, or null for all groups
 * @param {'games'|'teams'} props.listView - Which list to show
 * @param {Object<string, { id: string, groupId: string, label: string, color: string }>} props.gamesById
 *   Display-ready games keyed by id
 * @param {Object<string, { id: string, name: string }>} props.teamsById - Teams keyed by id
 * @param {(string|null)[][]} props.cells - The schedule grid of game ids, used to hide placed games
 * @param {(name: string) => void} props.handleAddTeam - Adds a team with this name to the selected group
 * @param {(name: string) => string|null} props.validate - Checks a new team name; returns an error message, or null if it's fine
 * @param {(teamId: string) => void} props.onRemoveTeam - Removes a team (and its scheduled games)
 * @returns {JSX.Element} A heading and either the team list or the draggable game list
 */
export default function Group({ groups, selectedGroupId, listView, gamesById, teamsById, cells, handleAddTeam, handleEditTeam, validate, onRemoveTeam }) {
  const selectedGroup = groups.find((group) => group.id === selectedGroupId);

  // Games already in the table are hidden from the list
  const placed = new Set(cells.flat());
  const games = Object.values(gamesById).filter(
    (game) => (selectedGroupId === null || game.groupId === selectedGroupId) && !placed.has(game.id)
  );
  const groupTeams = getGroupTeams(selectedGroup, teamsById);

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">
        {selectedGroup ? `Group ${selectedGroup.name}` : 'All groups'}
      </h2>
      <div className="h-64 overflow-y-auto">
      {listView === 'teams' ? (
        <><ul className="flex flex-col gap-2">
          {groupTeams.map((team) => (
            <li
              key={team.id}
              className={`group flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium ${team.color ? 'text-white' : 'border border-gray-300 bg-white'}`}
              style={team.color ? { backgroundColor: team.color } : undefined}
            >
              
              <InLineEdit 
                action={(name) => handleEditTeam(team.id, name)} 
                validate={validate} 
                value={<Pencil className="size-3" aria-hidden="true" />}
                initialValue={team.name}
                >
              </InLineEdit>
              <RemoveButton
                label={`Remove team ${team.name}`}
                onRemove={() => onRemoveTeam(team.id)}
                className={team.color ? 'text-white/80 hover:text-white' : 'text-gray-500 hover:text-gray-800'}
              />
            </li>
          ))}
        </ul>
        <InLineEdit action={handleAddTeam} validate={validate}></InLineEdit></>
      ) : (
        <ul className="flex flex-col gap-2">
          {games.length === 0 && (
            <li className="text-sm text-gray-500">All games placed</li>
          )}
          {games.map((game) => (
            <li
              key={game.id}
              className="cursor-grab rounded-md px-3 py-2 text-sm font-medium text-white active:cursor-grabbing"
              style={{ backgroundColor: game.color }}
              draggable="true"
              onDragStart={(e) =>
                // Same shape as Table sends; null origin means "from the list"
                e.dataTransfer.setData(
                  DRAG_TYPE,
                  JSON.stringify({ dropped: game.id, r_origin: null, c_origin: null })
                )
              }
            >
              {game.label}
            </li>
          ))}
        </ul>
      )}
      </div>
    </div>
  );
}
