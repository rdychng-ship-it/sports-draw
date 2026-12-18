# Draw Organiser — project instructions

Read `SPEC.md` first. It is the source of truth for features, data and rules.
Then read `PLAN.md` and work on the next unticked step. Tick it off (`[x]`) in the same commit.
If a request conflicts with the spec, point it out and ask before going ahead.

## About me and how to work with me
- I'm a junior developer learning React. I need to understand and explain every part of this project.
- You write the code and I review it.
- Work in **small steps**: one feature or change per request, then stop so I can review and test.
- Before a change that touches more than 2–3 files, give a short plan and wait for my OK.
- **Teach as you go**: after each change, say what changed and why, and explain any React or
  JavaScript idea I might not know yet, with a short example.
- If I say "hints only" or "no code", explain the approach without writing the code.
- Use NZ / British spelling in anything the user sees (colour, organiser). Code names stay as
  they are (`color` in CSS and data).

### Tests first for core logic
For pure logic (derived data, scheduling rules, autofill, reducer), write the tests first and
explain what each one checks, then write the code.

### Git
- After I've reviewed and approved a change, you may **commit** it. Never push, merge,
  rebase or delete branches.
- Commit messages use Conventional Commits: `feat: …`, `fix: …`, `test: …`, `refactor: …`,
  `docs: …`, `style: …`, `chore: …`. Lowercase after the colon, imperative, under ~70 characters.
- One commit per finished step. Don't commit failing lint or tests.

## Commands
- `npm run dev` — start the dev server
- `npm run lint` — ESLint (must pass)
- `npm run test:run` — Vitest, run once (must pass)
- `npm run build` — production build (must pass)

Run lint and tests before saying a task is done.

## Tech stack
- React 19 + Vite, React Compiler enabled (don't add `useMemo` / `useCallback` for performance)
- Tailwind CSS v4 (`@import 'tailwindcss'`), lucide-react for icons
- Vitest (+ jsdom for browser APIs); native HTML5 drag and drop
- Data saved in localStorage (no backend in v1)

## Project structure
```
src/
  App.jsx                 // connects hooks to the layout; no logic of its own
  components/             // app components (default export)
    ui/                   // generic building blocks: Button, RemoveButton, InlineEdit
  hooks/                  // state + actions (named exports, use… prefix)
  utils/                  // pure functions, no React (named exports)
    __tests__/            // Vitest tests for utils
  data/                   // sample/example data
```

## Code rules
- **Pure logic goes in `src/utils`**, with tests. Components and hooks stay thin and call those functions.
- **Never store derived data** (games, counts, slots per day, unplaced games). Work it out each render.
- **Immutable updates only**: spread, `map`, `filter`. No `push`, `splice` or changing objects in place.
- One source of truth per value; pass ids, look up objects.
- Naming: camelCase for variables and functions, PascalCase for components, UPPER_SNAKE_CASE for constants.
  Props that are callbacks are `onX`; the functions passed to them are `handleX`.
- Components: default export, file name matches the component name.
  Hooks and utils: named exports.
- JSDoc on every exported function and component (`@param`, `@returns`), kept in sync with the code.
- Buttons always have `type="button"` unless they submit a form.
- Dialogs use the native `<dialog>` element with `showModal()`.
- Accessibility: labels for inputs, `aria-label` on icon-only buttons.
- No new dependencies without asking me first, except the ones already approved in `PLAN.md`
  (React Testing Library, ExcelJS).

## Tests
- Every function in `src/utils` has tests: normal cases, edge cases, and "does not change its input".
- Key user flows have component tests with React Testing Library (setup wizard steps, the
  dialogs, drag/autofill/undo on the draw page). Test what the user sees and does, not
  internal state.
- For a new rule from the spec, write the test first, show it to me, then write the code.
- Test files: `src/utils/__tests__/<file>.test.js`.

## Don't
- Don't change files unrelated to the current task.
- Don't delete code or files without telling me.
- Don't leave `console.log`, commented-out code or unused imports.
- Don't add features that aren't in `SPEC.md` or that I didn't ask for.
