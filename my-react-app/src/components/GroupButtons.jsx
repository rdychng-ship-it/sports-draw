import Button from './Button';

/**
 * Renders a button for each group, plus an "All" button.
 *
 * @param {Object} props
 * @param {{ id: string, name: string, color: string, teamsId: string[] }[]} props.groups - Groups to make buttons for
 * @param {string|null} props.selectedGroup - Id of the selected group, or null for "All"
 * @param {(id: string|null) => void} props.onSelectGroup - Called with the clicked group's id, or null for "All"
 * @param {() => void} props.onAddGroup - Creates a new group and opens it for editing
 * @param {(id: string) => void} props.onEditGroup - Opens the edit panel for a group (on double-click)
 * @returns {JSX.Element} Buttons that choose which group's games are listed
 */
export function GroupButtons({ groups, selectedGroup, onSelectGroup, onAddGroup, onEditGroup }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button active={selectedGroup === null} onClick={() => onSelectGroup(null)}>
        All
      </Button>
      {groups.map((group) => (
        <Button
          key={group.id}
          active={selectedGroup === group.id}
          onClick={() => onSelectGroup(group.id)}
          onDoubleClick={() => onEditGroup(group.id)}
          title="Double-click to edit"
        >
          Group {group.name}
        </Button>
      ))}
      <Button onClick={onAddGroup} aria-label="Add group" title="Add group">
        +
      </Button>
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
