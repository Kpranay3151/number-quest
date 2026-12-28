# Number Quest

A browser game that teaches number theory for competitive programming. It works on phones and desktops, with no code typing.

## Features

- 11 chapters on a trail, from divisibility to primality and residues
- Visual puzzles, generated practice questions, challenges, chapter tests and mixed exams
- A warm-up each day on earlier topics, then a second try at past mistakes
- Spaced review of missed skills, streaks, XP and coins
- Optional cloud sync of one player's progress, with backup codes as a fallback

## Technology

Angular and TypeScript in the browser, a Node.js server written in TypeScript, and MongoDB for synced progress.

## Run locally

Requires Node.js 22.22.3 or later (see `.node-version`).

```sh
npm ci
npm run build
npm start            # http://localhost:3000
```

While developing, run `npm run dev:server` and `npm run dev:client` in two terminals, then open http://localhost:4200.

```sh
npm test             # client and server tests
npm run format:check
```

## Configuration

Without these settings the app runs and saves progress in the browser only.

| Variable      | Purpose                                                 |
| ------------- | ------------------------------------------------------- |
| `MONGODB_URI` | MongoDB connection string                               |
| `SYNC_KEY`    | Random passcode, 16+ characters, that protects the sync |
| `PORT`        | Port to listen on (default 3000)                        |

Set them in your hosting provider. Never commit them.

## Deploy on Render

Create a web service from this repository, then add the variables above.

| Setting       | Value                                   |
| ------------- | --------------------------------------- |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm start`                             |
| Health check  | `/api/health`                           |

A deployment holds one player's progress. Others can play it, saving in their own browsers, or fork it and connect their own database.

## Project layout

```
client/src/app/content/   lessons, puzzles and question generators
client/src/app/core/      data types, services and shared functions (utils/)
client/src/app/features/  one folder per screen
client/src/app/shared/    components used by several screens
server/                   static files, progress API, storage
shared/                   the progress type used by client and server
test/                     server tests
```

## Licence

Code and course content: [MIT](LICENSE). Fonts Figtree and Baloo 2: SIL Open Font License, see `client/public/fonts/`.
