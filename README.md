# Circuits Studio Android 1.1.1

## First-time permanent signing and automatic updates
This build keeps the app ID `com.circuits.studio`, existing saved-class storage, and increments the Android versionCode to 3.

**First, export a backup of the saved classes in your currently installed app.**

1. In your existing **public** Android GitHub repository go to **Settings → Secrets and variables → Actions → New repository secret**.
2. Name it exactly `CIRCUITS_SIGNING_BUNDLE`. Paste the entire contents of the separate PRIVATE Circuits Studio Signing Bundle text file into the secret value. Do not upload that text file or any keystore into the repository. If you already have the actual signing key used for the installed APK, use a JSON bundle for that key instead (format below).
3. Extract this ZIP and upload its contents to the same repository, including the hidden `.github` directory. Open **Actions → Build Android APK → Run workflow** on the default branch.
4. The workflow signs the APK, provides an Actions artifact, and publishes the APK plus version/checksum metadata in GitHub Releases. Install version 1.1.1 from the release or artifact.
5. If Android refuses the first installation because your previous APK had an unrelated debug certificate, verify your backup, then uninstall the old app once, install the permanently signed APK, and restore the backup. There is no way to replace the signing key of an already installed APK without a compatible signing history. Subsequent releases must use the exact same repository secret.
6. In the new app, **Updates** checks for the latest release. It also checks automatically on launch once per day. When an update is found, accept the download and Android's installer prompt. The app verifies the checksum, package, version, and signing certificate before handing it to Android. On Android 8+ you may need to enable “Allow from this source” for Circuits Studio once.

The GitHub repository is automatically captured at build time; no repository URL or access token is hard-coded. The release must be downloadable without GitHub login. If the repository is private, the automatic download will not work until a public release source is configured. Never include a personal access token or signing secret in the APK.

For future source upgrades, keep the same key and increase both `versionCode` and `versionName` in app/build.gradle; the workflow publishes only a new version tag. If a release already exists, it is not overwritten. Keep a private backup of the signing bundle. A pre-existing signing key bundle uses this structure: {"keystore":"base64 encoded key store","storePassword":"...","keyPassword":"...","alias":"...","storeType":"PKCS12 or JKS"}. If you do not have an existing key for Circuits Studio, use the separately supplied bundle.

## Mini app fix
- In Saved Classes & Sharing, **Preview mini app** opens a dedicated built-in timed display. **Create timed mini app (HTML)** exports a standalone file. The optional participant names checkbox defaults to off.
- To run an exported class on the tablet without the Android HTML preview viewer, tap **Open mini** in the native app toolbar and choose the saved HTML. The built-in player accepts both V1.1 and V1.1.1 exports. It loads the class data, not arbitrary scripts embedded in imported files.
- Fresh exports include initial styles, exercise list, class total, first interval, and both layouts as literal HTML. Even when a file viewer blocks scripts, the class is readable; the notice and grey controls explain that interactive playback needs a JavaScript-enabled browser or the native player. Re-export to benefit from this standalone preview improvement.
- On a compatible browser, the standalone HTML timer works fully with start, pause, next, previous, reset, manual start, full-screen, sound, and both layouts. For local files use screen mirroring. For direct Web Cast, host the HTML on HTTPS and configure the registered receiver ID. On Android use the native player's Cast or Mirror controls. The existing V1.1 custom receiver remains compatible with the unchanged Cast protocol.

## Teaching display and AI planner
The two display layouts, warm-up/cool-down/preparation, roster rotations, pairs swap, manual starts, existing saved-class editing, themes, and ChatGPT copy/import workflow remain from V1.1.

## Validation
Node checks verify the mini export's pre-rendered styles/content, countdowns, escaped JSON, interactive player, station swap/name rotation, layout switching, and the local HTML casting notice. The release workflow YAML and shell syntax, private signing bundle restoration, and release manifest generation are checked. No Android SDK or functioning browser executable is available in the build environment, so install, real-device view, and live Chromecast connection are still to be confirmed on a device.
