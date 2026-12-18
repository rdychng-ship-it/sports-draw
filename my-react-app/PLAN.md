# Draw Organiser — v1 build plan

Branch: `rebuild/v1-from-spec` · Spec: `SPEC.md` · Instructions: `CLAUDE.md`

**How to use this file:** each AI session picks the next unticked step, does only that step,
runs lint and tests, then ticks the box (`[x]`) in the same commit as the work.
One step = one commit, using the commit message shown.

## Decisions
- **Adapt the current code** rather than starting fresh: reuse and reshape existing utils,
  hooks and components to fit the new data model. Remove what's no longer needed as you go.
- **Old saved data is ignored.** Storage version 2 starts clean; version 1 data is discarded.
- **Approved dependencies:** React Testing Library (step 3), ExcelJS (step 25).
  Install them in those steps; anything else needs asking first.
- Screen switching uses React state (no router in v1).

## Phase 0: Prepare the branch
- [ ] 1. `chore: remove unused template assets and set page title`
      Delete `src/assets/`, `public/icons.svg`, root `gitnore.txt` and root `package-lock.json`;
      title "Draw Organiser"; replace the Vite favicon.
- [ ] 2. `refactor: move shared components into components/ui`
      `Button`, `RemoveButton`, `InlineEdit`; add `type="button"` where missing; fix their JSDoc.
- [ ] 3. `chore: add React Testing Library`
      Install it, configure jsdom for component tests, add one sample test.

## Phase 1: Data model and saving
- [ ] 4. `feat: add draw types and example draw`
      JSDoc typedefs (Draw, Court, Group, Team, CourtRule, Placement) in `utils/types.js`;
      move sample data into `data/exampleDraw.js` in the new shape.
- [ ] 5. `feat: save several draws in localStorage`
      Rework `utils/storage.js` to version 2 `{ version, draws, lastOpenedId }`:
      list, load, save, rename, delete. Version 1 data ignored. Tests.

## Phase 2: Derived data
- [ ] 6. `feat: add derived data functions`
      Tests first. Adapt `utils/groups.js` and `utils/time.js`: games from groups, slots per day,
      slot start times, unplaced games, grid for a day from placements.

## Phase 3: Scheduling rules
- [ ] 7. `feat: add canPlace scheduling rules`
      Tests first. Grow `hasClash` / `applyDrop` in `utils/schedule.js` into `canPlace`
      covering R2 (team clash), R3 (swap), R4 (only courts), R5 (prefer courts → warning).
- [ ] 8. `feat: add placement operations`
      Place, move, swap, remove, and count placements affected by a settings change. Tests.

## Phase 4: Autofill
- [ ] 9. `feat: rework autofill for days and court rules`
      Tests first. Earliest first across days, slots, courts; respects R2, R4, R5
      (prefer courts first, then fall back); leaves existing placements; unfit games stay unplaced.

## Phase 5: State
- [ ] 10. `feat: add draw reducer with undo and redo`
      Rework `cellsReducer` into a draw reducer over placements, settings, courts, groups, teams.
      History rules from SPEC §7. Tests.
- [ ] 11. `feat: add useDraw and useDrawList hooks`
      Replace `useSchedule` / `useTeamsAndGroups` / `useAutoSave` with hooks over the reducer
      and storage, with autosave.
- [ ] **Checkpoint:** everything above tested; app may be temporarily broken in the UI.

## Phase 6: Screens
- [ ] 12. `feat: add draws list page and screen switching`
      App switches between draws list, setup and draw page. New, Use example, Open, Rename, Delete.
- [ ] 13. `feat: add setup wizard shell`
      Step header, Back / Next, a draft validated per step.
- [ ] 14. `feat: add wizard event step`
      Name, days, start/end time, slot length; shows slots per day.
- [ ] 15. `feat: add wizard courts step`
- [ ] 16. `feat: add wizard groups step with court rules`
- [ ] 17. `feat: add wizard teams step`
- [ ] 18. `feat: add wizard review step and create draw`
- [ ] **Checkpoint:** create a draw from the wizard end to end.
- [ ] 19. `feat: add draw page grid with day selector`
      Adapt `Table`: time labels, court names, coloured games, one day at a time.
- [ ] 20. `feat: add drag and drop with rule checks`
      Refuse rule-breaking drops; show a warning for prefer courts.
- [ ] 21. `feat: add sidebar with groups and unplaced list`
      Adapt `Sidebar` / `ListView`; "N games not placed" count.
- [ ] 22. `feat: add toolbar actions`
      Autofill, Undo, Redo, Clear all (adapt `ScheduleToolbar`).
- [ ] 23. `feat: add group edit dialog with court rule`
      Adapt `GroupEditDialog`.
- [ ] 24. `feat: add event settings and courts dialogs`
      Confirm before changes that remove placed games.
- [ ] **Checkpoint:** full flow works: wizard → draw → edit → reload keeps everything.

Each screen step includes its React Testing Library test in the same commit.

## Phase 7: Export and finish
- [ ] 25. `feat: export draw to Excel`
      Install ExcelJS; load it only on click. One sheet per day plus a Teams sheet (SPEC §9).
- [ ] 26. `chore: remove code replaced by the rebuild`
      Delete anything no longer used; run knip or a manual check.
- [ ] 27. `docs: update README for v1`
      Features, screenshot, how to run; move `ToDo.md` items into GitHub Issues.
- [ ] 28. `chore: deploy to Netlify or Vercel`
- [ ] **Merge** `rebuild/v1-from-spec` into `main`.
