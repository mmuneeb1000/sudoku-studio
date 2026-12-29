# Sudoku Studio

A browser-based Sudoku game built with React, TypeScript, Vite and Tailwind CSS. It runs entirely in the browser and does not require an account, backend, API key or external puzzle service.

## Requirements

- Node.js 18.18+ (Node 20 LTS recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

The deployable static site is written to `dist/`. It can be hosted on Cloudflare Pages, Netlify, Vercel, GitHub Pages (with base-path configuration if deployed below a subdirectory), or any static web host.

## Features

- Locally generated Sudoku puzzles with a uniqueness check and four clue-count tiers.
- Classic, deterministic daily and 15-minute timed modes.
- Mouse/touch cell selection and keyboard number entry.
- Related-cell, matching-number and conflict highlighting.
- Pencil notes, automatic candidate notes, erase, undo, redo and three hints per game.
- Timer, pause/resume, mistake counter and completion state.
- Local save/resume, basic statistics and personal bests.
- Light/dark appearance, optional sound feedback and installable PWA manifest/service worker.
- Responsive desktop and mobile layouts.

## Keyboard controls

- `1`–`9`: enter a number or note.
- `N`: toggle notes mode.
- `Backspace`, `Delete` or `0`: erase the selected cell.
- Arrow keys: move the selected cell.
- `Ctrl/Cmd + Z`: undo.

## Notes

- Data is stored in localStorage on the current browser and device. Clearing site data removes saved progress and statistics.
- The daily puzzle is deterministic for the local calendar date. Daily streak tracking is stored locally and is not synced between devices.
- Difficulty tiers currently target different clue counts and verify that each generated puzzle has one solution. They are not yet classified by human solving-technique complexity.
- Timed mode is a 15-minute challenge. The game pauses when the limit is reached.
- PWA offline caching is intentionally lightweight. A first successful visit is needed before the app shell is cached.
