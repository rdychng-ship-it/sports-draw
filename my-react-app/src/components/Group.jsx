import { DRAG_TYPE, teamsById } from '../utils/groups';
/**
 * Lists the selected group's unplaced games or its teams
 * (every group's, when no group is selected).
 *
 * @param {Object} props
 * @param {{ id: string, name: string, color: string, teamsID: string[] }[]} props.groups - All groups
 * @param {string|null} props.selectedGroupId - Id of the selected group, or null for all groups
 * @param {'games'|'teams'} props.listView - Which list to show
 * @param {Object<string, { id: string, groupId: string, label: string, color: string }>} props.gamesById
 *   Display-ready games keyed by id
 * @param {Object<string, { id: string, name: string }>} props.teamsById - Teams keyed by id
 * @param {(string|null)[][]} props.cells - The schedule grid of game ids, used to hide placed games
 * @returns {JSX.Element} A heading and either the team list or the draggable game list
 */
export default function Group({ groups, selectedGroupId, getGroupTeams, listView, gamesById, cells, }) {
  const selectedGroup = groups.find((group) => group.id == selectedGroupId);
  // Games already in the table are hidden from the list
  const placed = new Set(cells.flat());
  const games = Object.values(gamesById).filter(
    (game) => (game.groupId === selectedGroupId || selectedGroupId  === null) && !placed.has(game.id)
  );
  const groupTeams = getGroupTeams(selectedGroup, teamsById);

  return (
    <div>
      <h2>Group</h2>
      {listView === 'teams' ? (
        <ul className='group-teams'>
          {groupTeams.map((team) => (
            <li
              key={team.id}
              className='teams-item'  
              style={{backgroundColor: team.color}}
            >
              {team.name}
            </li>
        
          ))}
        </ul>
        ) : (<ul className="group-games">
          {games.map((game) => (
            <li
              key={game.id}
              className="games-item"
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
        </ul>)}
    </div>
  );
}
