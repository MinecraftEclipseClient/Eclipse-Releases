# Eclipse-Releases

Official stable launcher downloads and automatic update distribution. The launcher source and signing workflow remain private in Eclipse-Launcher.

Stable launcher releases use `launcher-vMAJOR.MINOR.PATCH`. The assets contain the Windows x64 NSIS installer from the Tauri bundler, its version-bound updater signature, `latest.json`, `SHA256SUMS.txt`, and `release-notes.md`. The Windows installer is also the updater package for the configured NSIS target. [Browse official releases](https://github.com/MinecraftEclipseClient/Eclipse-Releases/releases)

Stable updater manifest:

`https://github.com/MinecraftEclipseClient/Eclipse-Releases/releases/latest/download/latest.json`

Verify files against a downloaded release with `node scripts/verify.mjs <directory> launcher-v0.1.3` on Node 24. This checks completeness, consistency and hashes. The launcher additionally verifies the Tauri signature with its embedded trusted public key and verifies the version bound by that signature. Tauri signatures do not indicate Windows Authenticode signing. See [release operations](RELEASING.md).
