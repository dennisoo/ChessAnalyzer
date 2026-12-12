# Contributing

Chess Analyzer is a fork of Chesskit (AGPLv3). Issues and pull requests are welcome.
By contributing you agree that your contribution is licensed under the project's license (AGPL v3, see [COPYING.md](COPYING.md)).

## Setup

**Requirements:** Windows 10/11, [Git](https://git-scm.com) and [Node.js](https://nodejs.org) 22.11 or newer (`node -v`).

```bash
git clone https://github.com/dennisoo/ChessAnalyzer.git chess-analyzer
cd chess-analyzer
npm install
git config core.hooksPath .githooks   # once per clone, see below
npm run desktop:dev                   # Next.js dev server on port 3000 + Electron window, hot reload
```

**Stockfish** is included: `engines-native/stockfish.exe` is the official Stockfish 19 for Windows, `x86-64-bmi2` variant (unmodified, GPLv3, see `engines-native/Copying.txt`). It runs on practically all PCs from about 2013 on (Intel Haswell / AMD Zen). On older CPUs without BMI2, download the `x86-64` variant from https://stockfishchess.org/download/ and replace the file.

## Commands

| Command | Purpose |
|---|---|
| `npm run desktop:dev` | Run the app in dev mode with hot reload |
| `npx tsc --noEmit` | Type-check (must pass without errors) |
| `npm run desktop:build` | Build the Windows installer, its `.blockmap` and `latest.yml` (auto-update), output in `dist-desktop/` |
| `node scripts/generate-icons.cjs` | Re-render app icons and favicons from `public/logo.svg` |
| `node scripts/generate-sounds.cjs` | Regenerate the default sounds (`public/sounds/*.wav`) |
| `node scripts/build-icons.mjs` | Bundle the used Iconify icons and flags for offline use (run after adding an icon) |
| `node scripts/generate-captured-sprite.cjs` | Regenerate the captured-pieces sprite |
| `node scripts/check-*.mjs` | Logic checks (backup merge, PGN import, courses, openings, weaknesses, ...) |

## Common problems

| Problem | Solution |
|---|---|
| "Stockfish 19 is not available" | `engines-native/stockfish.exe` is missing or named differently. |
| Port 3000 in use | Stop the other dev server, then run `npm run desktop:dev` again. |
| Pack or coach does not appear | Check the folder name and `manifest.json` or image names, then restart the app. |

## Project structure

| Path | Contents |
|---|---|
| `electron/` | Desktop shell: window, native engine, auto-update, asset packs and coaches (`main.cjs`), bridge to the page (`preload.cjs`) |
| `src/pages/` | Pages: Home, Game Analysis (`index.tsx`), Sandbox (`analysis.tsx`), Training, Database, Play |
| `src/sections/` | UI sections of the pages |
| `src/lib/` | Logic: engine integration, move rating, accuracy, import, backup |
| `public/` | Default assets (icons, pieces, sounds, coach "Maid", puzzles) |
| `asset-packs/`, `coaches/` | Optional private add-ons (only the README is committed) |
| `.githooks/` | Pre-commit guard against committing private assets |
| `engines-native/` | Native Stockfish 19 binary and its GPLv3 license |

## Private assets guard

`asset-packs/` and `coaches/` are git-ignored. The pre-commit hook (`git config core.hooksPath .githooks`) also blocks staged files inside those folders and images or sounds that are byte copies of files in them. Self-test: `node .githooks/check-private.cjs --self-test`.

Screenshots for the README: Forest theme, **Settings → Asset pack: Off**, the built-in Maid coach, anonymized player names and avatars.

## Releasing

Development happens in a private repository; the public repository only receives one squashed commit per release, never the development history.

1. Bump `version` in `package.json`, commit, then `npm run desktop:build` and `npm run android:build` ([signing key needed](docs/android.md#signing-key)).
2. `node scripts/publish-public.mjs <version>` (dry run) writes every file of the release tree with its size to `dist-desktop/public-tree-v<version>.txt`. Check it.
3. `node scripts/publish-public.mjs <version> --push` creates the release commit `v<version>` on top of the public `main` and pushes it with the tag (remote `public`).
4. Create a GitHub release for the tag and upload the `.exe`, `.blockmap`, `latest.yml` and `.apk`. Installed apps pick it up on their next start.
