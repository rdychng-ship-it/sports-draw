# Draw Organiser — Specification

**Status:** Draft v1 · **Last updated:** 2026-12-18

## 1. Purpose

A web app for a **tournament organiser** to build a round-robin draw: teams are put into groups,
every pair in a group plays once, and the games are placed onto a grid of **courts × time slots**
across one or more days. The organiser can autofill the draw, adjust it by hand, and export it to Excel.

Version 1 is for the **organiser only**, on a **laptop**, with data kept in the browser.

## 2. Users

| User | Version 1 | Later |
|---|---|---|
| Organiser | Creates, edits, saves and exports draws | — |
| Players / teams | — | Read-only view link |
| Extra organisers | — | Shared editing |

## 3. Scope

### In version 1
- Several saved draws in the browser (list, open, rename, delete).
- Setup wizard for a new draw, plus an example draw for demos.
- Single- or multi-day events (same times every day).
- Custom-named courts.
- Groups with a colour and an optional court rule.
- Round-robin games generated from each group's teams.
- Drag-and-drop placement, autofill, undo/redo, clear cell, clear all.
- Every setting editable after setup.
- Export to a styled Excel file.

### Not in version 1 (see section 11)
Results and standings, semis/finals, view link and backend, suggestions when games don't fit,
other autofill goals, extra rules (rest gaps, breaks, max games), tablet/phone layouts, CSV/print.

## 4. Data model

Stored data only. Anything that can be worked out from it is **derived, never stored** (section 5).

```
Draw {
  id: string
  name: string                    // e.g. "Winter Cup 2027"
  createdAt, updatedAt: ISO date string
  settings: {
    days: number                  // 1 or more; every day uses the same times
    startTime: "HH:MM"            // e.g. "08:00"
    endTime:   "HH:MM"            // e.g. "17:00"
    slotLength: number            // minutes, same for every game
  }
  courts: Court[]                 // order = column order in the grid
  groups: Group[]
  teams: Team[]
  placements: Placement[]
}

Court     { id, name }                                   // e.g. "Main hall"
Team      { id, name }
Group     { id, name, color, teamIds: string[], courtRule: CourtRule | null }
CourtRule { courtIds: string[], mode: "only" | "prefer" }
Placement { gameId, day, slot, courtId }                 // day and slot start at 0
```

- Placements are a **list**, not a 2D grid, so adding, removing or reordering courts and days
  never loses or shifts games.
- Each team belongs to exactly **one** group.

### Saving
- localStorage key `draw-organiser` holds `{ version, draws: { [id]: Draw }, lastOpenedId }`.
- `version` is bumped whenever the shape changes; older data is migrated or rejected safely.
- Saving happens automatically on every change. Undo history is **not** saved.

## 5. Derived data

| Value | How it is worked out |
|---|---|
| Games | Every pair of teams in each group. Game id: `${groupId}-${teamA}-${teamB}` |
| Slots per day | `floor((endTime − startTime) / slotLength)` |
| Slot start times | `startTime + slot × slotLength` |
| Unplaced games | Games with no placement |
| Game counts | Teams *n* in a group → *n(n−1)/2* games |
| Grid for a day | Placements for that day, arranged by slot and court |

## 6. Rules

| # | Rule | Applies to |
|---|---|---|
| R1 | Every pair of teams in a group plays exactly once. | Game generation |
| R2 | A team cannot play twice in the same slot on the same day. | Drag, swap, autofill |
| R3 | A cell holds at most one game. Dropping on a full cell **swaps** the two games; the swap must pass R2 and R4 for both games. | Drag |
| R4 | Court rule `only`: the group's games may only go on its listed courts. | Drag (refused), autofill |
| R5 | Court rule `prefer`: autofill uses the listed courts first and falls back to others only if a game fits nowhere else. A manual drop elsewhere is **allowed but shows a warning**. | Drag (warning), autofill |
| R6 | Team and group names: trimmed, not empty, max 20 characters, unique (case-insensitive) within teams and within groups. | All name inputs |
| R7 | A group needs at least 2 teams to have games. A group with fewer is allowed but shown with a note. | Group editing |
| R8 | `endTime` must be after `startTime`, with room for at least one slot. Slot length 10–180 min. Courts 1–20. Days 1–14. | Settings |

## 7. Behaviour

### Autofill
- Goal in v1: **finish as early as possible.**
- Goes through day 1 → last day, slot 1 → last slot, courts in order, placing each unplaced game
  in the first cell where it passes all rules (R2, R4, R5).
- Games already placed stay where they are. Games that fit nowhere stay unplaced.
- One autofill = one undo step.

### Undo / redo
- Covers placement changes: drop, swap, autofill, clear cell, clear all.
- Changes that remove teams, groups, courts, days or slots clear the history (old grids would
  refer to things that no longer exist).

### Changing settings after setup
Anything can be changed from the draw page. When a change removes cells or games
(fewer days, courts or slots; a team or group deleted; a team moved to another group):
1. Count the placements affected.
2. If there are any, ask the organiser to confirm, saying how many games go back to the unplaced list.
3. Those placements are removed; the games return to the list (or disappear if the game no longer exists).

### When games don't fit
v1: the unplaced list shows the count (e.g. "4 games not placed"). Suggestions come later (section 11).

## 8. Screens

1. **Draws list (home)**
   - Saved draws, newest first, with name and last-edited date.
   - Open, rename, delete (with confirm). "New draw" and "Use example" buttons.
2. **Setup wizard** (Back / Next, Next disabled until the step is valid)
   1. Event: name, number of days, start time, end time, slot length (shows the slots per day).
   2. Courts: number of courts, rename each.
   3. Groups: add, name, colour, optional court rule (courts + only/prefer).
   4. Teams: add teams to each group (shows games per group).
   5. Review: summary, total games vs total cells, "Create draw".
3. **Draw page**
   - Header: draw name, back to draws list, Export to Excel.
   - Sidebar: group buttons (double-click to edit, + to add), games/teams toggle, unplaced list.
   - Toolbar: Autofill, Undo, Redo, Clear all, day selector (when more than one day).
   - Grid: time labels down the side, court names across the top, games coloured by group.
   - Panels (modal dialogs): event settings, courts, group edit.

## 9. Export to Excel

- One worksheet per day: first column times, one column per court, each game cell reads
  "Team A vs Team B" with its group colour as the fill.
- A "Teams" worksheet listing each group and its teams.
- File name: `<draw name>.xlsx`. Library: ExcelJS, loaded only when Export is clicked.

## 10. Technical

- React + Vite, Tailwind CSS v4, lucide-react icons. Laptop layout (min width ~1024 px).
- Pure logic in `src/utils` with Vitest tests; state in hooks (`src/hooks`); components stay thin.
- Drag and drop: native HTML5 (mouse only is fine for v1).
- CI on every push: lint, tests, build. Deployed automatically (Netlify or Vercel).
- Naming: camelCase, props `onX`, handlers `handleX`, JSDoc on every export.

## 11. Later versions (backlog)

| Item | Notes |
|---|---|
| Results and standings | Enter scores per game; standings table per group (points, tie-breakers to decide). |
| Semis / finals | Organiser picks none, final only, or semis + final; needs standings. |
| View link | Read-only link for players; needs a backend (API + MySQL/Postgres, Docker). |
| **Suggestions when games don't fit** | Suggest more courts, a later end time or another day, with how many games each would fit. |
| More autofill goals | Spread each team's games; balance days; keep a group's games together. |
| More rules | Rest gap between a team's games, blocked slots (breaks), max games per team per day. |
| Different times per day | Per-day start/end times or dates. |
| Tablet / phone | Touch drag (e.g. dnd-kit) and a mobile layout. |
| Other exports | CSV, print/PDF view. |
| Shared editing | More than one organiser on the same draw. |

## 12. Open questions

- Should days show a real date (e.g. "Sat 14 Jun") or just "Day 1, Day 2…"? (v1 assumption: "Day 1…", optional date later.)
- Can the same team name appear in two different groups? (v1 assumption: no, names are unique across all teams.)
- Tie-breakers for standings (later): head-to-head, points difference, points scored?
