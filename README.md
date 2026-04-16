# Ludo (Electron + React)

Desktop Ludo for 2–4 players on one computer. Built with Electron and React (JavaScript), Vite for the renderer, and plain CSS.

## Requirements

- [Node.js](https://nodejs.org/) 18 or newer recommended
- npm 9+

## Install

```bash
npm install
```

## Development

Runs the Vite dev server and opens Electron when `http://localhost:5173` is ready:

```bash
npm run dev
```

## Production build

Builds the React app into `renderer/dist/`:

```bash
npm run build
```

Then start Electron against the built files (no dev server):

```bash
npm start
```

`npm start` sets `NODE_ENV=production` so the main process loads `renderer/dist/index.html`.

## Project layout

- `main/` — Electron main process (`BrowserWindow`, load dev URL or `dist`)
- `renderer/` — Vite + React app (`src/components`, `src/game` for rules and state)

## How to play

1. Choose 2, 3, or 4 players (colors are used in order: Red, Blue, Green, Yellow).
2. Click **Roll** on your turn. You need a **6** to move a token out of the yard.
3. When tokens are highlighted, click one to move by the rolled amount.
4. Landing on an opponent’s token (not on a safe/star cell) sends them back to their yard.
5. Rolling a **6** gives another roll after you move (house rule: three 6s in a row forfeits the turn).
6. Move all four tokens to the center to win.

Web Audio beeps are used for dice, moves, and captures (no sound files required). Interact with the window once if audio is blocked by the browser/Electron policy.

## Scripts

| Script            | Description                                      |
| ----------------- | ------------------------------------------------ |
| `npm run dev`     | Vite + Electron together for development        |
| `npm run build`   | Production build of the renderer to `renderer/dist` |
| `npm start`       | Open Electron with the built renderer           |
