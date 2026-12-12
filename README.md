<div align="center">
  <img width="112" height="112" src="public/app-icon-512.png" alt="Chess Analyzer logo">

  <h1>Chess Analyzer</h1>

  <p><b>Analyze your own games with Stockfish 19, find what really costs you points, and train exactly that.</b><br>
  A free app for Windows and Android. Everything runs on your device: no account, no subscription, no server.</p>

  <p>
    <a href="https://github.com/dennisoo/ChessAnalyzer/releases/latest"><b>⬇️ Download for Windows and Android</b></a>
    &nbsp;·&nbsp; <a href="#features">Features</a>
    &nbsp;·&nbsp; <a href="#screenshots">Screenshots</a>
    &nbsp;·&nbsp; <a href="#build-from-source">Build from source</a>
    &nbsp;·&nbsp; <a href="#license-and-attribution">License</a>
  </p>
</div>

<p align="center"><img src="docs/screenshots/game-analysis.png" alt="Game Analysis with move ratings, coach comment and evaluation graph" width="860"></p>

## Download and install

### Windows

1. Download **`Chess-Analyzer-Setup-<version>.exe`** from the [latest release](https://github.com/dennisoo/ChessAnalyzer/releases/latest) and run it (Windows 10/11, 64-bit).
2. **Windows SmartScreen** may say "Windows protected your PC", because the installer is not code-signed. Click **More info → Run anyway**. Only do this for the file from the release page above.
3. A short onboarding helps you pick a theme, a coach, your Chess.com account (optional) and the analysis depth.

**Automatic updates:** the app checks this repository's releases on start, downloads new versions in the background and offers **Restart to update**. You can turn this off in **Settings → Updates and about**. Your games and progress are stored in `%APPDATA%\Chess Analyzer` and survive updates.

### Android

For phones with Android 10 or newer (64-bit ARM), with the same features in a phone layout.

1. On the phone, download **`Chess-Analyzer-<version>.apk`** from the [latest release](https://github.com/dennisoo/ChessAnalyzer/releases/latest) and open it.
2. Android asks whether your browser may install apps: allow it for this file. Google Play Protect may warn about an unknown developer, because the app is not in the Play Store.
3. To bring your games from the PC, use **Settings → Backup → Export backup** there and **Choose backup file** on the phone.

**Updates:** the app tells you when a new version is out and opens the download. Your data stays. **Speed:** a phone is slower than a PC; on a Galaxy S10 Lite a game takes about 40 seconds with *Fast* and 3 minutes with *Balanced*.

**Open a game:** share a PGN or a Lichess game link to Chess Analyzer. Chess.com links work for your own recent games.

## Browser extension

The extension adds an **Open in Chess Analyzer** button to finished games on Chess.com and Lichess and sends the game to the app with one click.

- Chrome: [Chrome Web Store](https://chromewebstore.google.com/detail/chess-analyzer/mdebdadmbhccembfaogocdmldabpbfhn)
- Firefox: [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/chess-analyzer-extension/)

## Features

| | Feature | What you get |
|---|---|---|
| 📥 | **Import** | Link your Chess.com account and new games sync with one click. Lichess games by username, or any PGN. |
| 🔍 | **Game Analysis** | Every move rated from *Brilliant* to *Blunder*, accuracy, an estimated rating for the game, an evaluation graph and a coach who explains the key moments. Native Stockfish 19, fully local. |
| 🎯 | **Weaknesses** | Mines all your analyzed moves for patterns (tactics you miss, positional slips, endgames, time trouble, openings, habits) and ranks them by the points they cost you per game, with examples from your own games. |
| 🛠️ | **Fix your mistakes** | Replay the positions where you missed the winning idea, find the key move, play it out against Stockfish. Missed positions come back after 1, 3 and 7 days. |
| 🎓 | **Courses** | Beginner, Intermediate and Advanced, 16 lessons each: one idea per lesson, guided moves, then scored exercises. The coach recommends a level from your rating and weaknesses. |
| 📖 | **Openings repertoire** | The coach reads your games and suggests *Keep*, *Deepen* or *Switch* for White, vs 1.e4 and vs 1.d4. Learn lines move by move, plus plan drills, model games, traps and Opening Rush. |
| 🧩 | **Puzzles** | Rated puzzles and Puzzle Sprint from the Lichess puzzle database, filterable by theme and opening. Plus checkmate patterns. |
| ♟️ | **Play vs coach** | Levels 1–13 (about Elo 400–2800) or full strength, with clocks. *Training* mode gives hints and move ratings as you play. |
| 🧪 | **Sandbox** | Live multi-line evaluation, arrows and a position editor. |
| 💾 | **Backup** | Export everything to one file and restore or merge it on another PC or phone. [Details](docs/backup.md) |
| 🎨 | **Make it yours** | Six themes, board colors, 14 free piece sets, your own background, several coaches and optional [asset packs](#asset-packs-and-coaches). |

## Screenshots

| Home | Weaknesses |
|---|---|
| ![Home with game history and stats](docs/screenshots/home.png) | ![Weaknesses with weekly focus and mistakes by cause](docs/screenshots/weaknesses.png) |
| **Courses** | **Openings: coach recommends** |
| ![Courses with three levels](docs/screenshots/courses.png) | ![Opening repertoire recommendations](docs/screenshots/openings.png) |
| **Fix your mistakes** | **Training overview** |
| ![Fix your mistakes](docs/screenshots/fix-mistakes.png) | ![Training overview](docs/screenshots/training.png) |
| **Themed puzzles** | **Sandbox** |
| ![Themed puzzles](docs/screenshots/puzzles-focus.png) | ![Sandbox](docs/screenshots/sandbox.png) |

<sub>Forest theme, built-in assets and the built-in "Maid" coach. Player names and avatars are anonymized.</sub>

## Build from source

Requirements: Windows 10/11, [Git](https://git-scm.com) and [Node.js](https://nodejs.org) 22.11 or newer.

```bash
git clone https://github.com/dennisoo/ChessAnalyzer.git chess-analyzer
cd chess-analyzer
npm install
npm run desktop:dev      # dev mode with hot reload
npm run desktop:build    # Windows installer in dist-desktop/
npm run android:build    # Android app, see docs/android.md
```

Stockfish 19 (`engines-native/stockfish.exe`, official `x86-64-bmi2` build, GPLv3) is included. Commands, project structure, troubleshooting and the release process are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Asset packs and coaches

All bundled graphics, sounds and fonts are original work or freely licensed, so the app is complete without add-ons. For a different look or your own coach (private use), drop a folder into place; it is detected on startup:

| What | Folder | Guide |
|---|---|---|
| **Asset pack** (pieces, sounds, icons, background) | `asset-packs/<name>/` with `manifest.json` | [asset-packs/README.md](asset-packs/README.md) |
| **Coach** (one image per mood) | `coaches/<name>/` | [coaches/README.md](coaches/README.md) |

Switch packs in **Settings → Asset pack** (Off, Board only, Full look) and coaches in **Settings → Coach**. On Android, import a ZIP of the folder in the same settings. These folders are git-ignored, so private files never end up in the repository.

## License and attribution

Chess Analyzer is free software under the **GNU Affero General Public License v3** ([LICENCE](LICENCE)). It is a fork of [Chesskit](https://github.com/GuillaumeSD/Chesskit) by GuillaumeSD and contributors, developed independently since 2026.

Additional term under AGPL v3 section 7(b): works that contain or are based on Chess Analyzer must keep a visible attribution such as

> "Based on Chess Analyzer by dennisoo (https://github.com/dennisoo/ChessAnalyzer), itself a fork of Chesskit by GuillaumeSD."

If you distribute modified versions or installers, offer the corresponding source code under the AGPL, for example as a link to your repository.

**Third-party parts:** Stockfish 19 (GPLv3), the Lichess puzzle database (CC0), freely licensed piece sets, Roboto (Apache 2.0) and Iconify icon sets. Authors and licenses for every asset are listed in [COPYING.md](COPYING.md). Our own assets are also available under CC BY 4.0.

**Not affiliated** with Chess.com or Lichess, and not endorsed or supported by them. "Chess.com" and "Lichess" are trademarks of their respective owners and are named here only to describe where games are imported from.
