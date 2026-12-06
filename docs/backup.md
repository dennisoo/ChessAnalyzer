# Backup and restore

**Settings → Backup** moves all your data to another PC or profile, or back, in one file.

- **Export backup** saves `chess-analyzer-backup-YYYY-MM-DD.json` (`.json.gz` when it is larger than 1 MB). It contains a format version, the app version, the date and counts.
- **Restore from backup** opens a file, checks it (format, version, size, every entry) and shows what it contains next to what is on this PC. Nothing is written before you choose:
  - **Merge** keeps everything here and adds what is new. For the same game the newer or deeper analysis wins; for progress values the higher one wins; your settings stay.
  - **Replace** deletes the data here and uses the backup instead.
- Before every import the app saves a safety copy of the current data to `%APPDATA%/Chess Analyzer/backups/` (the five newest are kept). The app reloads afterwards.

| Included | Left out (the app rebuilds it) |
|---|---|
| All games with their analyses (evals, move classifications, depth) | Game list summaries (built from the games) |
| Training: puzzles and rating, Puzzle Sprint, Fix your mistakes results and queue, courses and lessons, openings and repertoire, checkmates, weekly plan, streaks, coach progress | Mistake and weakness caches (`training-cache`, `weakness-cache`) |
| Weakness focus and window | Online history cache, opponent profiles, home stats cache, icon cache |
| Settings: theme, background and coach images, accounts, board and pieces, coach, engine, asset-pack mode | |

Every localStorage key goes in except the caches listed in `src/lib/backupMerge.ts`, so new progress stores are included automatically.
`node scripts/check-backup.mjs` tests the merge rules.
