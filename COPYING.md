# Copying Chess Analyzer

Chess Analyzer is a modified fork of [Chesskit](https://github.com/GuillaumeSD/Chesskit)
(Copyright GuillaumeSD and contributors). Modifications since 2026 by the Chess Analyzer authors.

Any file in this project that does not state otherwise and is not listed as an
exception below is part of Chess Analyzer / Chesskit.

Chess Analyzer is free software; you can redistribute and/or modify it under the terms
of the GNU Affero General Public License as published by the Free Software
Foundation; version 3 of the License.

See the LICENCE file for a copy of the _GNU Affero General Public License_.

In short: you may use, copy, modify and share this code, also commercially, as long as
you keep it under the AGPL v3, publish your source code (also when you run it as a
network service), and keep the attribution below.

### Additional term: attribution (AGPL v3, section 7 b)

For the parts written by the Chess Analyzer authors, the following additional term applies
under section 7 (b) of the GNU AGPL v3:

> Any work that contains or is based on Chess Analyzer must keep a reasonable, visible
> attribution, for example in its README, about dialog or documentation:
> "Based on Chess Analyzer by dennisoo (https://github.com/dennisoo/ChessAnalyzer),
> itself a fork of Chesskit by GuillaumeSD."
> Copyright and license notices in the source files and in this file must be kept.

## Exceptions (free)

Only piece sets under free licenses compatible with redistribution (CC0, MIT, Apache 2.0, CC BY, CC BY-SA, GPL/AGPL) are included. Sets under non-commercial or no-derivatives licenses (CC BY-NC-SA, CC BY-ND) were removed. All sets below come from the Lichess repository, where the same authors and licenses are listed in [lila's COPYING.md](https://github.com/lichess-org/lila/blob/master/COPYING.md).

<!-- prettier-ignore -->
Files | Author(s) | License
--- | --- | ---
public/piece/cburnett | [Colin M.L. Burnett](https://en.wikipedia.org/wiki/User:Cburnett) | [GPLv2+](https://www.gnu.org/licenses/gpl-2.0.txt)
public/piece/chessnut | [Alexis Luengas](https://github.com/LexLuengas) | [Apache 2.0](https://github.com/LexLuengas/chessnut-pieces/blob/master/LICENSE.txt)
public/piece/letter | [usolando](https://lichess.org/@/usolando) | AGPLv3+
public/piece/pirouetti | [pirouetti](https://lichess.org/@/pirouetti) | AGPLv3+
public/piece/merida | Armando Hernandez Marroquin | [GPLv2+](https://www.gnu.org/licenses/gpl-2.0.txt)
public/piece/shapes | [flugsio](https://github.com/flugsio/chess_shapes) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
public/piece/pixel | therealqtpi | AGPLv3+
public/piece/rhosgfx | [RhosGFX](https://rhosgfx.itch.io/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)
public/piece/fantasy | [Maurizio Monge](https://github.com/maurimo/chess-art) | [MIT](https://github.com/maurimo/chess-art/blob/main/LICENSE)
public/piece/spatial | [Maurizio Monge](https://github.com/maurimo/chess-art) | [MIT](https://github.com/maurimo/chess-art/blob/main/LICENSE)
public/piece/celtic | [Maurizio Monge](https://github.com/maurimo/chess-art) | [MIT](https://github.com/maurimo/chess-art/blob/main/LICENSE)
public/piece/kiwen-suwi | [neverRare](https://github.com/neverRare) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
public/piece/mpchess | [Maxime Chupin](https://github.com/chupinmaxime) | [GPL3v3+](https://www.gnu.org/licenses/quick-guide-gplv3.en.html)
public/piece/firi | [James Faure](https://github.com/jfaure/Firi-pieceset) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Assets of Chess Analyzer

Our own assets (icons, logo, sounds, coach, theme background) are dual-licensed: under the
AGPL v3 like the project, **or**, at your option, under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), so you can also use them outside
AGPL projects as long as you credit "Chess Analyzer by dennisoo" with a link to the repository.

<!-- prettier-ignore -->
Files | Author(s) | License
--- | --- | ---
public/icons/classification, public/icons/sidebar, public/icons/game-over, public/logo*.svg, app icons, favicons and build-resources/icon.* | Chess Analyzer authors (own work) | AGPLv3 or CC BY 4.0
public/sounds | Chess Analyzer authors, synthesized by scripts/generate-sounds.cjs | AGPLv3 or CC BY 4.0
public/themes/anime-bg.svg, public/coach/maid | Chess Analyzer authors (own work) | AGPLv3 or CC BY 4.0
public/icons/captured-pieces.svg, public/icons/captured-pieces-dark.svg (built from the cburnett pieces by scripts/generate-captured-sprite.cjs and scripts/generate-captured-dark.cjs) | Colin M.L. Burnett, arranged by the Chess Analyzer authors | [GPLv2+](https://www.gnu.org/licenses/gpl-2.0.txt)
docs/screenshots/*.png (screenshots of the app with demo data only) | Chess Analyzer authors (own work) | AGPLv3 or CC BY 4.0
public/fonts/heading-*.woff2 | Roboto by Google (via @fontsource/roboto) | [Apache 2.0](https://github.com/googlefonts/roboto)
src/components/prettyMoveSan/chess_merida_unicode.ttf | Armando Hernandez Marroquin | [GPLv2+](https://www.gnu.org/licenses/gpl-2.0.txt)
engines-native/stockfish.exe (unmodified official Stockfish 19 Windows build, x86-64-bmi2, from https://stockfishchess.org/download/; corresponding source code: https://github.com/official-stockfish/Stockfish/tree/sf_19; license text in engines-native/Copying.txt; SHA-256 45bc8e4969147db9c2eb533810637994619bff0eacc81ccfd9854394901bcbd0) | [Stockfish developers](https://github.com/official-stockfish/Stockfish) | [GPLv3](https://www.gnu.org/licenses/gpl-3.0.txt)
android/app/src/main/jniLibs/arm64-v8a/libstockfish.so in the Android app (unmodified official Stockfish 19 Android build, arm64-universal, only renamed; downloaded and verified by scripts/android-engine.mjs; corresponding source code: https://github.com/official-stockfish/Stockfish/tree/sf_19; license text in the app package: assets/Stockfish-Copying.txt; SHA-256 ffd8fc2004d3d19f9fdab95d84c92709aea92e8d3af405eda0b281b23cf1daf8) | [Stockfish developers](https://github.com/official-stockfish/Stockfish) | [GPLv3](https://www.gnu.org/licenses/gpl-3.0.txt)
src/data/openings.ts (opening names and positions, taken over from Chesskit; the names follow the [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) list) | Chesskit authors; Lichess contributors | AGPLv3 (as part of Chesskit); upstream list [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)
public/openings/club-stats.json (aggregated win/draw/loss counts per opening line and rating band, built by `scripts/build-club-stats.mjs` from the [Lichess opening explorer](https://lichess.org/api#tag/Opening-Explorer), whose game data is CC0) | Lichess database | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)
public/puzzles/lichess-puzzles.csv | [Lichess puzzle database](https://database.lichess.org/#puzzles) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)
public/puzzles/themes/*.csv, public/puzzles/openings/*.csv, public/puzzles/packs.json (per-theme and per-opening-family subsets of the same database, filtered by rating deviation/popularity/plays, built from https://database.lichess.org/lichess_db_puzzle.csv.zst by `scripts/build-puzzle-packs.mjs`) | [Lichess puzzle database](https://database.lichess.org/#puzzles) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

## Icons and flags (Iconify, bundled offline)

The UI icons and country flags are bundled from [Iconify](https://iconify.design) by
`scripts/build-icons.mjs` into `src/lib/icons/iconBundle.json` and `public/icons/flags.json`.
Each collection keeps its own license. Streamline and Font Awesome icons are CC BY 4.0 and
need the credit listed here.

<!-- prettier-ignore -->
Files | Author(s) | License
--- | --- | ---
src/lib/icons/iconBundle.json: `mdi` (Material Design Icons) | [Pictogrammers](https://pictogrammers.com/) | [Apache 2.0](https://github.com/Templarian/MaterialDesign/blob/master/LICENSE)
src/lib/icons/iconBundle.json: `ri` (Remix Icon) | [Remix Design](https://remixicon.com/) | [Apache 2.0](https://github.com/Remix-Design/RemixIcon/blob/master/License)
src/lib/icons/iconBundle.json: `material-symbols` | [Google](https://github.com/google/material-design-icons) | [Apache 2.0](https://github.com/google/material-design-icons/blob/master/LICENSE)
src/lib/icons/iconBundle.json: `streamline` (Streamline Free) | [Streamline](https://streamlinehq.com/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
src/lib/icons/iconBundle.json: `eva` | [Akveo](https://github.com/akveo/eva-icons) | [MIT](https://github.com/akveo/eva-icons/blob/master/LICENSE.txt)
src/lib/icons/iconBundle.json: `heroicons` (Refactoring UI) | [Tailwind Labs](https://github.com/tailwindlabs/heroicons) | [MIT](https://github.com/tailwindlabs/heroicons/blob/master/LICENSE)
src/lib/icons/iconBundle.json: `fa6-solid` (Font Awesome Free) | [Fonticons, Inc.](https://fontawesome.com/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
public/icons/flags.json (4x3 country flags from the Iconify `flag` collection) | [Panayiotis Lipiridis](https://github.com/lipis/flag-icons) (flag-icons) | [MIT](https://github.com/lipis/flag-icons/blob/main/LICENSE)

Third-party assets without a free license are not part of this repository.
They can be loaded locally as an optional asset pack, see `asset-packs/README.md`.
