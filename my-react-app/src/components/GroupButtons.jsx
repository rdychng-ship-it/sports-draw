import InLineEdit from './InlineEdit';
import Button from './Button';

/**
 * Renders a button for each group, plus an "All" button.
 *
 * @param {Object} props
 * @param {{ id: string, name: string, color: string, teamsId: string[] }[]} props.groups - Groups to make buttons for
 * @param {string|null} props.selectedGroup - Id of the selected group, or null for "All"
 * @param {(id: string|null) => void} props.onSelectGroup - Called with the clicked group's id, or null for "All"
 * @param {(name: string) => void} props.handleAddTeam - Adds a Group with this name to the Group
 * @param {(name: string) => string|null} props.validate - Checks a new group name; returns an error message, or null if it's fine
 * @returns {JSX.Element} Buttons that choose which group's games are listed
 */
export function GroupButtons({ groups, selectedGroup, onSelectGroup, handleAddGroup, validate}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button active={selectedGroup === null} onClick={() => onSelectGroup(null)}>
        All
      </Button>
      {groups.map((group) => (
        <Button
          className="group"
          key={group.id}
          active={selectedGroup === group.id}
          onClick={() => onSelectGroup(group.id)}
        >
          Group {group.name}
        </Button>
      ))}
      <InLineEdit action={handleAddGroup} validate={validate}></InLineEdit>
    </div>
  );
}

/**
 * Toggle between listing games and listing teams.
 *
 * @param {Object} props
 * @param {'games'|'teams'} props.listView - The list currently shown
 * @param {(view: 'games'|'teams') => void} props.onToggle - Called with the chosen view
 * @returns {JSX.Element} Games and Teams buttons
 */
export function ListViewButtons({ listView, onToggle }) {
  return (
    <div className="flex gap-2">
      <Button active={listView !== 'teams'} onClick={() => onToggle('games')}>
        Games
      </Button>
      <Button active={listView === 'teams'} onClick={() => onToggle('teams')}>
        Teams
      </Button>
    </div>
  );
}
