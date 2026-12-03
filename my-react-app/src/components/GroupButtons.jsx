/**
 * Renders a button for each group, plus an "All" button.
 *
 * @param {Object} props
 * @param {{ id: string, name: string, color: string, teamsID: string[] }[]} props.groups - Groups to make buttons for
 * @param {(id: string|null) => void} props.onSelectGroup - Called with the clicked group's id, or null for "All"
 * @returns {JSX.Element} Buttons that choose which group's games are listed
 */
export function GroupButtons({groups, onSelectGroup}) {
    return (
        <div>
            <button type='button' onClick={() => onSelectGroup(null)}>
                    All
            </button>
            {groups.map((group) => (
                <button key={group.id} type='button' onClick={() => onSelectGroup(group.id)}>
                    {`group ${group.name}`}
                </button>
            ))}
        </div>
    )
}

export function ListViewButtons({onToggle}) {
    return (
        <div>
            <button type="button" onClick={() => onToggle('games')}>
                Games
            </button>
            <button type="button" onClick={() => onToggle('teams')}>
                Teams
            </button>
        </div>
    )
}