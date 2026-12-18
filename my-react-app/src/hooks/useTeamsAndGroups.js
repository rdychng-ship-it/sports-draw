import { useState } from 'react';
import { initial_teams, initial_groups, GROUP_COLORS } from '../utils/constants';
import { validateName } from '../utils/validation';

/**
 * Holds the teams and groups, and the actions that change them.
 * Teams and groups are changed together so they never get out of sync
 * (e.g. removing a team also removes it from its group).
 *
 * @param {Object|null} saved - Data from loadStorage(), or null to start with the default teams and groups
 */
export function useTeamsAndGroups(saved) {
  const [teams, setTeams] = useState(() => saved?.teams ?? initial_teams);
  const [groups, setGroups] = useState(() => saved?.groups ?? initial_groups);

  /**
   * Adds a new team, and puts it in a group if one is given.
   *
   * @param {string} name - The new team's name
   * @param {string|null} groupId - Group to add it to, or null for no group
   */
  function addTeam(name, groupId) {
    const newTeam = { id: crypto.randomUUID(), name };
    setTeams((prev) => [...prev, newTeam]);
    setGroups((prev) =>
      prev.map((group) =>
        group.id === groupId
          ? { ...group, teamsId: [...group.teamsId, newTeam.id] }
          : group
      )
    );
  }

  /**
   * Renames a team.
   *
   * @param {string} teamId - Id of the team to rename
   * @param {string} name - The new name
   */
  function renameTeam(teamId, name) {
    setTeams((prev) =>
      prev.map((team) => (team.id === teamId ? { ...team, name } : team))
    );
  }

  /**
   * Removes a team from the team list and from any group it is in.
   * Does not touch the schedule grid: App also calls schedule.removeTeam for that.
   *
   * @param {string} teamId - Id of the team to remove
   */
  function removeTeam(teamId) {
    setTeams((prev) => prev.filter((team) => team.id !== teamId));
    setGroups((prev) =>
      prev.map((group) =>
        group.teamsId.includes(teamId)
          ? { ...group, teamsId: group.teamsId.filter((id) => id !== teamId) }
          : group
      )
    );
  }

  /**
   * Adds a new, empty group with the next free letter as its name (A, B, C…)
   * and the first colour no other group is using.
   *
   * @returns {string} The new group's id, so it can be opened for editing
   */
  function addGroup() {
    const usedNames = groups.map((group) => group.name.toLowerCase());
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const name =
      letters.find((letter) => !usedNames.includes(letter.toLowerCase())) ?? `Group ${groups.length + 1}`;

    const usedColors = groups.map((group) => group.color);
    const color = GROUP_COLORS.find((c) => !usedColors.includes(c)) ?? GROUP_COLORS[0];

    const newGroup = { id: crypto.randomUUID(), name, color, teamsId: [] };
    setGroups((prev) => [...prev, newGroup]);
    return newGroup.id;
  }

  /**
   * Changes a group's name and/or colour.
   *
   * @param {string} groupId - Id of the group to change
   * @param {{ name?: string, color?: string }} changes - The new values
   */
  function updateGroup(groupId, changes) {
    setGroups((prev) =>
      prev.map((group) => (group.id === groupId ? { ...group, ...changes } : group))
    );
  }

  /**
   * Removes a group and all of its teams.
   * Does not touch the schedule grid: App also clears the group's games for that.
   *
   * @param {string} groupId - Id of the group to remove
   */
  function removeGroup(groupId) {
    const group = groups.find((g) => g.id === groupId);
    if (!group) return;
    setTeams((prev) => prev.filter((team) => !group.teamsId.includes(team.id)));
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
  }

  /**
   * Checks a team name. When renaming, pass the team's current name so it isn't
   * counted as a duplicate of itself.
   *
   * @param {string} name - The typed name
   * @param {string} [prevName] - The team's current name, when renaming
   * @returns {string|null} An error message, or null if the name is fine
   */
  function validateTeamName(name, prevName) {
    const otherNames = teams.map((team) => team.name).filter((existing) => existing !== prevName);
    return validateName(name, otherNames);
  }

  /**
   * Checks a group name. When renaming, pass the group's current name so it isn't
   * counted as a duplicate of itself.
   *
   * @param {string} name - The typed name
   * @param {string} [prevName] - The group's current name, when renaming
   * @returns {string|null} An error message, or null if the name is fine
   */
  function validateGroupName(name, prevName) {
    const otherNames = groups.map((group) => group.name).filter((existing) => existing !== prevName);
    return validateName(name, otherNames);
  }

  return {
    teams,
    groups,
    addTeam,
    renameTeam,
    removeTeam,
    addGroup,
    updateGroup,
    removeGroup,
    validateTeamName,
    validateGroupName,
  };
}
