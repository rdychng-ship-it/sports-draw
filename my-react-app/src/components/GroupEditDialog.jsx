import { useEffect, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import Button from './Button';
import { GROUP_COLORS } from '../utils/constants';

/**
 * A modal panel for editing one group: its name, its colour and its teams.
 * Name and colour are a draft until Save; adding or removing a team applies straight away.
 * Uses the built-in <dialog> element, which gives the dimmed backdrop, Escape to close
 * and keeps keyboard focus inside the panel.
 *
 * @param {Object} props
 * @param {{ id: string, name: string, color: string, teamsId: string[] }} props.group - The group being edited
 * @param {Object<string, { id: string, name: string }>} props.teamsById - Teams keyed by id
 * @param {(name: string, prevName?: string) => string|null} props.validateGroupName - Checks the group name
 * @param {(name: string) => string|null} props.validateTeamName - Checks a new team name
 * @param {(changes: { name: string, color: string }) => void} props.onSave - Saves the new name and colour
 * @param {(name: string) => void} props.onAddTeam - Adds a team with this name to the group
 * @param {(teamId: string) => void} props.onRemoveTeam - Removes a team (asks first)
 * @param {() => void} props.onDelete - Deletes the whole group (asks first)
 * @param {() => void} props.onClose - Called once the panel has closed
 * @param {boolean} [props.isNew=false] - True for a group just made with "+": the title and
 *   buttons change, and closing without saving throws the group away
 * @returns {JSX.Element} The edit panel
 */
export default function GroupEditDialog({
  group,
  teamsById,
  validateGroupName,
  validateTeamName,
  onSave,
  onAddTeam,
  onRemoveTeam,
  onDelete,
  onClose,
  isNew = false,
}) {
  const dialogRef = useRef(null);
  const nameRef = useRef(null);

  // Draft values: only sent to the hook when Save is pressed
  const [name, setName] = useState(group.name);
  const [color, setColor] = useState(group.color);
  const [nameError, setNameError] = useState(null);

  const [newTeam, setNewTeam] = useState('');
  const [teamError, setTeamError] = useState(null);

  const teams = group.teamsId.map((id) => teamsById[id]).filter(Boolean);
  const gameCount = (teams.length * (teams.length - 1)) / 2; // round robin: every pair plays once
  const hasChanges =
    name.trim() !== group.name || color !== group.color || (isNew && teams.length > 0);

  // Open as a modal when the component appears, then put the cursor in the name box
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    nameRef.current.focus();
    nameRef.current.select();
  }, []);

  // close() lets the browser return focus to the group button; the dialog's onClose then tells App
  function close() {
    dialogRef.current.close();
  }

  function handleCancel(e) {
    // Escape key: ask before throwing away unsaved changes
    const question = isNew ? 'Discard this new group?' : 'Discard your changes to this group?';
    if (hasChanges && !window.confirm(question)) {
      e.preventDefault();
    }
  }

  function handleSave(e) {
    e.preventDefault();
    const problem = validateGroupName(name, group.name);
    if (problem) {
      setNameError(problem);
      nameRef.current.focus();
      return;
    }
    onSave({ name: name.trim(), color });
    close();
  }

  function handleAddTeam(e) {
    e.preventDefault();
    const problem = validateTeamName(newTeam);
    if (problem) {
      setTeamError(problem);
      return;
    }
    onAddTeam(newTeam.trim());
    setNewTeam('');
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={handleCancel}
      aria-labelledby="group-edit-title"
      className="m-auto w-full max-w-md rounded-xl border border-gray-200 bg-white p-0 text-gray-900 shadow-xl backdrop:bg-black/40"
    >
      <div className="flex flex-col gap-5 p-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 id="group-edit-title" className="flex items-center gap-2 text-lg font-semibold">
            <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: color }} />
            {isNew ? 'New group' : `Edit group ${group.name}`}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Name and colour (the draft) */}
        <form id="group-edit-form" onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="group-name" className="text-sm font-medium text-gray-600">Group name</label>
            <input
              id="group-name"
              ref={nameRef}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setNameError(null);
              }}
              aria-invalid={nameError ? 'true' : undefined}
              className="rounded border border-gray-300 px-2 py-1 focus:outline-2 focus:outline-gray-800"
            />
            {nameError && <p className="text-sm text-red-600">{nameError}</p>}
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium text-gray-600">Colour</legend>
            <div className="flex flex-wrap gap-2">
              {GROUP_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={c}
                  aria-pressed={c === color}
                  className={`h-7 w-7 rounded-full ${c === color ? 'ring-2 ring-gray-900 ring-offset-2' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </fieldset>
        </form>

        {/* Teams (changes apply straight away) */}
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-gray-600">Teams</span>
            <span className="text-xs text-gray-500">
              {teams.length} team{teams.length === 1 ? '' : 's'} · {gameCount} game{gameCount === 1 ? '' : 's'}
            </span>
          </div>

          {teams.length > 0 ? (
            <ul className="max-h-56 divide-y divide-gray-200 overflow-y-auto rounded border border-gray-200">
              {teams.map((team) => (
                <li key={team.id} className="flex items-center justify-between px-3 py-2 text-sm">
                  <span>{team.name}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveTeam(team.id)}
                    aria-label={`Remove ${team.name}`}
                    title={`Remove ${team.name}`}
                    className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-500">
              No teams yet. A group needs at least 2 to make games.
            </p>
          )}

          <form onSubmit={handleAddTeam} className="flex flex-col gap-1">
            <div className="flex gap-2">
              <input
                value={newTeam}
                onChange={(e) => {
                  setNewTeam(e.target.value);
                  setTeamError(null);
                }}
                placeholder="New team name"
                aria-label="New team name"
                className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-1 text-sm focus:outline-2 focus:outline-gray-800"
              />
              <Button type="submit">Add team</Button>
            </div>
            {teamError && <p className="text-sm text-red-600">{teamError}</p>}
          </form>
        </div>

        {/* Footer: Delete far from Save so it's hard to hit by accident */}
        <div className="flex items-center justify-between border-t border-gray-200 pt-4">
          {isNew ? (
            <span /> // a new group is thrown away by Cancel, so no Delete button
          ) : (
            <button
              type="button"
              onClick={onDelete}
              className="flex items-center gap-1 rounded border border-red-300 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
            >
              <Trash2 size={14} /> Delete group
            </button>
          )}
          <div className="flex gap-2">
            <Button onClick={close}>Cancel</Button>
            <Button type="submit" form="group-edit-form" active>
              {isNew ? 'Create group' : 'Save'}
            </Button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
