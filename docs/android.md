# Android app

The phone app is a [Capacitor](https://capacitorjs.com/) shell in `android/` around the same web app as the Windows version.
It has its own app id (`io.github.dennisoo.chessanalyzer.android`), its own scripts and no influence on `npm run desktop:build`.

- **Engine:** the official Stockfish 19 build for Android (ARM64), packaged as a native library and started as a separate process by `EngineProcess.java`. `scripts/android-engine.mjs` downloads it once and checks its SHA-256.
- **Bridge:** `assets/bridge.js` offers the page the same `window.chessAnalyzerDesktop` object as `electron/preload.cjs`, backed by `ChessNativePlugin.java`. Asset packs and coaches are imported as ZIP files and unpacked by `UserFolders.java` into private app storage; they are never part of the APK.
- **Phone layout:** only where `isPhone()` in `src/lib/phone.ts` is true: in the Android app, or in a browser narrower than 600 px. Never in the Windows app. Every page with a board is one full screen that does not scroll (`PhoneScreen` in `src/components/phone/`), opened from a scrolling overview page. `PhoneSlot` moves panel parts onto that screen and changes nothing on desktop.
- **Requirements:** Android 10 or newer, 64-bit ARM.

## Build

Needs Node.js, JDK 21 and the Android SDK (Android Studio installs both at the default location; otherwise set `ANDROID_HOME` and `JAVA_HOME`).

```
npm ci
npm run android:build
```

The APK is written to `dist-desktop/Chess-Analyzer-<version>.apk`.
Install it with `adb install -r <apk>`, or copy it to the phone and open it there.

## Signing key

Android only installs an update that is signed with the same key as the installed app.
The build reads the key from `~/.chess-analyzer-android/keystore.properties` (other path: `CHESS_ANALYZER_KEYSTORE_PROPERTIES`):

```
storeFile=release.keystore
storePassword=...
keyAlias=chess-analyzer
keyPassword=...
```

`storeFile` is relative to that folder. Create a key with
`keytool -genkeypair -keystore release.keystore -alias chess-analyzer -keyalg RSA -keysize 4096 -validity 10000`.
Without the file the build uses the debug key of this PC.

**Back up the whole folder and never commit it.** If the key is lost, updates are impossible: the app has to be uninstalled first, which deletes its data unless a backup was exported (Settings → Backup).

## Updates

On start the app looks for the newest GitHub release that has an `.apk` file and a higher version, and offers it as a download. Installing it keeps all data, because the signing key is the same.
Upload the APK to the normal release of that version, next to the Windows files. A release without Windows files must never be marked "Latest": the Windows updater reads `latest.yml` from there.

## Emulator

The emulator on an x86 PC cannot run the ARM64 engine (its translator crashes on this statically linked program).
For tests of everything else, put an x86-64 Android build of Stockfish into `android/app/src/main/jniLibs/x86_64/libstockfish.so` and build with
`node scripts/android-gradle.mjs assembleDebug -Pabi=x86_64`. Engine speed can only be measured on a real phone.

Measured on a Galaxy S10 Lite (Snapdragon 855, Android 13) with 4 engines: Fast (depth 14) 35 s for 41 moves, Balanced (depth 18) 182 s for 44 moves. The time estimates in the app use this (`src/lib/analysisModes.ts`).

## Open a game from another app

- Share a PGN, a `.pgn` file or a game link to "Chess Analyzer".
- Links of the form `chesskit://analyze?pgn=<PGN>&orientation=white`.
