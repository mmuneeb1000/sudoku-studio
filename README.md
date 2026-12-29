# Sudoku Studio

A browser-based Sudoku game built with React, TypeScript, Vite and Tailwind CSS. Sudoku Studio runs entirely in the browser. It does not require an account, backend, database, API key or external puzzle service.

## Contents

- [Requirements](#requirements)
- [Getting started](#getting-started)
- [Available commands](#available-commands)
- [Game modes](#game-modes)
- [Difficulty levels](#difficulty-levels)
- [Playing the game](#playing-the-game)
- [Game rules and end conditions](#game-rules-and-end-conditions)
- [Themes and appearance](#themes-and-appearance)
- [Statistics and saved progress](#statistics-and-saved-progress)
- [Keyboard controls](#keyboard-controls)
- [Project structure](#project-structure)
- [Puzzle engine](#puzzle-engine)
- [Build and deployment](#build-and-deployment)
- [Progressive Web App](#progressive-web-app)
- [Troubleshooting](#troubleshooting)
- [Known limitations](#known-limitations)

## Requirements

- Node.js 18.18 or newer. Node.js 20 LTS is recommended.
- npm, installed with Node.js.
- A modern browser with JavaScript enabled.

## Getting started

1. Extract the project archive.
2. Open a terminal in the project directory.
3. Install the project dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL shown in the terminal. Vite usually uses:

   ```text
   http://localhost:5173
   ```

The development server supports hot module replacement. Changes to React components and styles should appear in the browser as files are saved.

## Available commands

| Command           | Purpose                                                                       |
| ----------------- | ----------------------------------------------------------------------------- |
| `npm install`     | Installs project dependencies.                                                |
| `npm run dev`     | Starts the local development server.                                          |
| `npm run build`   | Runs the TypeScript project build and creates an optimised production bundle. |
| `npm run preview` | Serves the production build locally for verification.                         |

To create and preview a production build:

```bash
npm run build
npm run preview
```

The generated static website is placed in the `dist/` directory.

## Game modes

### Classic

Play a standard Sudoku puzzle without a time limit. The game timer records how long the current session takes, but it does not end the game.

### Daily

Play the daily puzzle. The puzzle is generated deterministically from the current local calendar date, so the same date produces the same daily puzzle for the same difficulty and generator implementation.

Daily streak information is stored locally in the browser. It is not synchronised between browsers or devices.

### Timed

Complete a puzzle within the 15-minute time limit.

- The timer starts with a new timed game.
- At 15 minutes, the game ends automatically.
- The board is locked after the time limit.
- The game-over overlay offers an option to start another puzzle.
- The timed session and its end state are saved locally.

## Difficulty levels

Four difficulty settings are available:

- **Easy**
- **Medium**
- **Hard**
- **Expert**

The generator uses different target clue counts for the difficulty settings and checks that a generated puzzle has one solution. The number of clues is a useful generation control, but it does not guarantee that every puzzle in a level requires the same solving techniques.

## Playing the game

1. Choose a game mode.
2. Choose a difficulty.
3. Select an empty cell in the 9×9 grid.
4. Enter a number using the number pad or keyboard.
5. Continue until every cell is correctly filled.

The board provides visual feedback for:

- The selected cell.
- Cells in the selected row, column and 3×3 box.
- Other cells containing the selected number.
- Fixed clues and player-entered values.
- Conflicting or incorrect entries.

### Notes

Enable **Notes** to enter pencil marks in a selected cell instead of placing a final answer. Use the same number controls to add or remove candidate notes.

### Automatic candidate notes

Use **Auto notes** to populate empty cells with the numbers that are currently valid candidates for those cells. Candidate notes are based on the current board state. They are not a substitute for solving the puzzle.

### Undo and redo

Undo and redo let the player move backwards and forwards through recent board edits. The history is held in the current application session.

### Erase

Select a player-editable cell and use Erase, Backspace, Delete or `0` to clear its value.

### Hints

The game provides up to three hints per new puzzle. Select an editable empty cell and choose Hint. The game reveals the correct value for that cell and uses one hint.

### Pause and resume

Use Pause to stop the timer and lock the board temporarily. Resume returns to the current puzzle. A game that has already been won or ended cannot be resumed.

## Game rules and end conditions

### Sudoku completion

A puzzle is completed when all 81 cells match the generated solution. A completion overlay displays the result and elapsed time.

### Mistake limit

A player may make two incorrect entries. The **third incorrect entry ends the game**.

- The mistake counter displays the current number of mistakes out of three.
- The game-over state locks the board and game controls.
- The game-over overlay offers a new puzzle.
- The ended state is saved so a page refresh does not restore play to an ended game.

### Timed mode expiry

A timed game ends when its elapsed time reaches 15 minutes. The board is locked and the game-over overlay explains that time expired. The player must start another puzzle to play again.

## Themes and appearance

The Settings panel contains appearance preferences.

### Light and dark modes

Switch between light and dark appearance. The selected appearance is applied to the game interface and puzzle board.

### Colour palettes

Four colour palettes are available:

- **Sage**: muted green accents and a calm neutral board.
- **Ocean**: blue accents and cool blue-tinted cell states.
- **Lavender**: purple accents and soft violet cell states.
- **Terracotta**: warm clay accents and muted earthy cell states.

The selected palette changes the puzzle board as well as the surrounding interface. This includes cell backgrounds, selected-cell highlighting, related-cell highlighting, matching-number highlighting, number colours, grid borders, pencil marks and number-pad styling.

The theme choice is saved with the local game state. If you replace the stylesheet manually, make sure the updated theme stylesheet is installed as `src/style.css`.

### Motion and accessibility

The interface uses restrained transitions for page elements, cell selection, buttons and dialogs. The stylesheet includes a `prefers-reduced-motion` rule to reduce animation for users whose operating-system accessibility settings request reduced motion.

### Sound effects

Sound feedback can be enabled or disabled in Settings. Audio is generated in the browser using the Web Audio API; no audio files or external services are required.

## Statistics and saved progress

Sudoku Studio uses browser `localStorage` to save game state and statistics.

Saved game information includes:

- Current puzzle and solution.
- Current board values and pencil notes.
- Difficulty and game mode.
- Elapsed time.
- Mistake and hint counts.
- Pause, win and game-over state.
- Selected colour palette.
- Statistics and personal bests.

Statistics include games played, games completed, completion rate, daily streak and recorded best times by mode and difficulty.

### Storage behaviour

- Data is stored on the current browser and device.
- Data is not uploaded to a server.
- Data is not synchronised between devices or browsers.
- Clearing browser site data can remove saved progress and statistics.
- Private/incognito browsing may clear stored data when the private session ends.

To reset the local game data, clear the site's local storage through the browser's developer tools. This also removes locally stored statistics.

## Keyboard controls

| Key         | Action                                             |
| ----------- | -------------------------------------------------- |
| `1`–`9`     | Enter a number or add/remove a note in Notes mode. |
| `N`         | Toggle Notes mode.                                 |
| `Backspace` | Erase the selected editable cell.                  |
| `Delete`    | Erase the selected editable cell.                  |
| `0`         | Erase the selected editable cell.                  |
| Arrow keys  | Move the selected cell within the grid.            |
| `Ctrl + Z`  | Undo the last board edit.                          |
| `Cmd + Z`   | Undo the last board edit on macOS.                 |

Keyboard input applies to the currently selected cell. Fixed puzzle clues cannot be edited.

## Project structure

The main project files are organised as follows:

```text
sudoku-studio/
├── public/
│   ├── manifest.webmanifest
│   └── sw.js
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   └── style.css
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md
```

### Main files

- `src/App.tsx`: React application, game state, controls, settings, persistence and game interface.
- `src/style.css`: layout, responsive styling, board appearance, colour themes, transitions and reduced-motion rules.
- `src/main.tsx`: React application entry point.
- `public/manifest.webmanifest`: Progressive Web App metadata.
- `public/sw.js`: lightweight service worker used for application-shell caching.
- `index.html`: HTML document entry point and page metadata.
- `vite.config.ts`: Vite and React build configuration.
- `package.json`: scripts and project dependencies.

The Sudoku generation and solving helpers are currently maintained in the application source rather than in separate engine modules.

## Puzzle engine

Puzzles are generated locally in the browser. The application does not call a third-party Sudoku API.

The generation process creates a completed valid Sudoku solution, removes values to create a puzzle, and checks that the resulting puzzle has a unique solution. The generated puzzle and solution are kept in the current game state so the application can validate entries and provide hints.

The daily mode uses a date-derived seed to make its puzzle deterministic for the local calendar date.

## Build and deployment

The application is a static Vite site. No server-side runtime is required after the production build has been generated.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Build the application:

   ```bash
   npm run build
   ```

3. Deploy the contents of `dist/` to a static hosting provider.

Compatible hosting options include:

- Cloudflare Pages
- Netlify
- Vercel
- GitHub Pages
- Any web server that can serve static files

For GitHub Pages or another subdirectory deployment, configure the Vite `base` option in `vite.config.ts` to match the deployment path before building.

For single-page static hosting, configure the host to serve `index.html` for application routes if routes are added in the future. The current game is a single-page application and does not require a backend route.

## Progressive Web App

The project includes a web app manifest and a lightweight service worker.

When served over HTTPS, or from localhost during development, a compatible browser may offer an install option. The service worker provides basic application-shell caching after the app has been visited successfully.

PWA installation and offline behaviour can vary by browser. The service worker is intentionally minimal and should be tested on the target browsers before relying on offline availability.

## Troubleshooting

### `npm` is not recognised

Install Node.js from the official Node.js website, then close and reopen the terminal. Confirm that Node.js and npm are available:

```bash
node --version
npm --version
```

### Dependencies fail to install

Check the Node.js version and network connection, then retry:

```bash
npm install
```

If the dependency tree is in an inconsistent state, remove `node_modules` and the lockfile only if you intend to regenerate dependency resolution, then install again. Normally, keep the existing lockfile to preserve the project's dependency versions.

### The page does not reflect updated styles

1. Confirm that the file is saved as `src/style.css`.
2. Confirm that `src/main.tsx` imports the stylesheet.
3. Restart the Vite development server if hot reload has stalled.
4. Hard-refresh the browser to bypass cached assets.

### The selected theme does not recolour the puzzle board

Make sure the full theme stylesheet is installed as `src/style.css`, not just the earlier accent-only stylesheet. The complete theme rules target the board cells, selected and related cells, number pad, pencil marks and other puzzle elements.

### Saved progress appears unchanged

The application restores the last saved game from local storage. Starting a new game replaces the active saved game. To test a completely fresh state, clear the site's local storage and reload the page. This also clears the locally stored statistics.

### The PWA does not update after deployment

A previously installed service worker may serve cached application files. Close existing tabs, reload the site, and check the browser's Application/Service Worker tools. During development, unregister the old service worker if it is serving stale assets.

## Known limitations

- There is no account system, cloud save, multiplayer mode or cross-device synchronisation.
- Statistics and daily streaks are local to the browser.
- Difficulty is currently based primarily on clue-count targets and uniqueness verification, not a complete human-technique difficulty rating system.
- Daily puzzles are deterministic for the local date and current generator implementation. Changing the generator in a future release may change puzzles for the same date.
- The application should be tested in current Chrome, Firefox, Safari and Edge releases, as well as on real mobile devices, before a public release.
- The PWA service worker is lightweight and does not guarantee that every resource or feature will be available offline.
