# Draw Organiser

![CI](https://github.com/rdychng-ship-it/sports-draw/actions/workflows/ci.yml/badge.svg)

A drag-and-drop tournament scheduler for local organisers. It generates round-robin
games for each group and lets you place them onto a court and time-slot grid —
without double-booking a team.

> 🚧 Work in progress

## Features

- **Round-robin generation:** every game in each group is created automatically
- **Drag and drop:** place, move and swap games between courts and time slots
- **Clash prevention:** a team can't be scheduled twice in the same time slot
- **Autofill:** fills the grid with a greedy algorithm, keeping games you placed by hand
- **Undo and redo** for schedule changes
- **Configurable** number of courts and slot length
- **Group views:** filter by group and switch between its games and its teams
- Games colour-coded by group


## Tech

React · JavaScript · Vite · Vitest · GitHub Actions

## Getting started

```bash
cd my-react-app
npm install
npm run dev        # start the app
npm test           # run tests in watch mode
```

## Project structure

```
my-react-app/src/
  App.jsx          # main component; owns schedule state
  components/      # Group (game lists), Table (schedule grid), inputs
  utils/           # pure, tested logic: game generation, clash rules,
                   # autofill, grid resizing, time labels, reducer
```

## Roadmap

- Add and edit teams and groups in the app
- Save schedules (localStorage, then a database) and share links
- Export to Excel / PDF
- Per-team schedule view