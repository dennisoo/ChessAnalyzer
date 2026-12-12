# Coaches

Chess Analyzer ships with its own coaches (**Maid**, **Expressive**, **Mira** and **Custom** with image upload).
Every folder here is **automatically detected as an additional coach** on startup. There is nothing to configure.

The contents of this folder are excluded via `.gitignore`; only this guide is committed. Your own or third-party images (e.g. fan art) therefore never end up in the repo.

## Quick start: add a coach

1. **Create a folder.** The folder name becomes the name in the picker, with a capital first letter: `coaches/kira/` → "Kira".
   Letters, digits, `-` and `_` are allowed.
2. **Put images in it**, one per mood. File name = mood from the [table](#moods), e.g. `happy.png`. A single image is enough.
3. **Restart the app** → **Settings → Coach** → choose the new coach. It appears there next to the built-in coaches.

To remove: delete or move the folder and restart the app. If that coach was selected, the app falls back to the cartoon coach.

**Android:** pack the folder as a ZIP, copy it to the phone and pick it under **Settings → Coach → Import coach**.

Check that none of it gets committed (prints the path if it is ignored):

```bash
git check-ignore coaches/kira/happy.png
```

## Layout

```
coaches/
  README.md        (this guide, committed)
  kira/            folder name = coach name
    hello.png
    happy.png
    amazed.png
    neutral.png
    skeptical.png
    worried.png
    shocked.png
```

- **Format:** The extension does not matter (`.png`, `.webp`, `.jpg`, `.gif`, `.svg`). Ideally square, e.g. 512×512, with a transparent background. The coach is shown as an avatar at 40 to 96 px, so the face should be large and centered.
- **Missing moods:** The app then uses `neutral`, otherwise `happy`, otherwise the first image in the folder.

<a id="moods"></a>

| Mood (file name) | When |
|---|---|
| `hello` | greeting, overview |
| `happy` | good moves |
| `amazed` | Brilliant / Great |
| `neutral` | normal moves |
| `skeptical` | inaccuracies |
| `worried` | mistakes |
| `shocked` | blunders |

## Optional: change the display name

The folder name is normally enough. A `coach.json` in the coach folder changes the name and subtitle, e.g. for spaces or special characters:

```json
{ "name": "Kira Chan", "sub": "anime coach" }
```

## Where the app looks

The first match per folder name wins:

1. `coaches/` in the repo folder (development, `npm run desktop:dev`)
2. `coaches\` next to the installed `Chess Analyzer.exe`
3. `%APPDATA%\Chess Analyzer\coaches\` (installed app; **Settings → Coach → Open coaches folder** opens exactly this folder)
