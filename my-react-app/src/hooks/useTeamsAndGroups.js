import { useState } from 'react';
import { initial_teams, initial_groups } from '../utils/constants';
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
   * Adds a new, empty group.
   *
   * @param {string} name - The new group's name
   */
  function addGroup(name) {
    const newGroup = { id: crypto.randomUUID(), name, color: 'orange', teamsId: [] };
    setGroups((prev) => [...prev, newGroup]);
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
   * Checks a new group name.
   *
   * @param {string} name - The typed name
   * @returns {string|null} An error message, or null if the name is fine
   */
  function validateGroupName(name) {
    return validateName(name, groups.map((group) => group.name));
  }

  return {
    teams,
    groups,
    addTeam,
    renameTeam,
    removeTeam,
    addGroup,
    validateTeamName,
    validateGroupName,
  };
}
