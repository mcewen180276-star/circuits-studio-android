# Circuits Studio Android 1.1

## Update (GitHub Actions)
1. Export a backup of all classes from the currently installed app before updating.
2. Extract this ZIP and upload the contents to the same Android repository, including the hidden `.github` directory. Retain your existing signing configuration if you added one.
3. Open Actions → Build Android APK → Run workflow. Download and unzip the APK artifact and install it.

The app retains package ID `com.circuits.studio`, increments versionCode to 2, and keeps the original WebView storage keys. Android only allows an in-place update if both APKs use the same signing certificate. The included workflow builds a debug APK; if the previous build used a different debug key, Android will refuse to update it. In that case back up first; only uninstall after confirming your backup. Configure persistent signing for subsequent builds. The Kotlin standard library conflict workaround is included.

## Teaching display
- Use **Teach**, then **Display → Single exercise** for the current station, with the interval/class countdown and station list on the left. On portrait phones the station list moves below the main display. Multi-exercise stations show all exercises at that station, with participant assignments for swap classes.
- Choose **All stations** for the compact timer and an adaptive whole-class grid, without the large featured exercise. The setting is remembered on the device.
- The display supports warm-up, preparation/rest, round recovery, cooldown, station swaps, participant rotations and manual starts. Exit pauses the class. Reset starts the class from the beginning.

## Timed mini app
In Saved Classes & Sharing, select **Create timed mini app (HTML)**. The HTML is standalone and includes the class settings, timers, two layouts, play/pause/previous/next/reset, test sound, full-screen and manual start. Participant names are omitted by default; select the checkbox if you explicitly want to share them.

Open the HTML in a JavaScript-enabled browser. For the simplest TV use, enable your device's screen mirroring/Smart View before opening the exported HTML. Keep the browser visible and screen awake. Direct Cast is also supported for HTTPS-hosted companion pages in Cast-compatible browsers: use the Cast button, enter your registered receiver ID and then choose Cast again to select a receiver. A local saved HTML file cannot use the direct Web Sender path.

## Chromecast
Replace the hosted `receiver/index.html` with the version from this ZIP (same HTTPS address), keeping your registered Custom Receiver ID. If needed, use the existing Android Cast setup to enter the ID, then fully restart the app. Unpublished receivers require registered test devices. Receiver displays the selected layout and both clocks; current exercise illustrations are sent in Focus mode. Use the Mirror button for system casting settings. Only cast participant names to the intended screen.

## ChatGPT
AI planner → ChatGPT copy & import. Copy the class prompt, paste in ChatGPT, then paste its JSON response into the app and review before loading. Uses the existing equipment and exercise ID validation; no API key needed.

## Checks
JavaScript syntax, exported HTML script syntax, the mini-app timeline (including warm-up preparation, pair swaps and round recovery), participant name rotation, manual-start and layout switching were checked with Node. The execution environment does not have an Android SDK or functioning Chromium executable, so the APK build, real-device screen fit, audio and actual TV connection still need verification. The included receiver uses the Google Cast Web Receiver SDK, and HTTPS mini app direct cast uses the Web Sender SDK.
