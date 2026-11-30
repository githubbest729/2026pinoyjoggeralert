# Optional native build (no Mac needed)

The public app stays a zero-install PWA on GitHub Pages. This folder is optional and is never cached by `sw.js`. It only matters if you want a native `.ipa`.

## Build an unsigned .ipa in the cloud
1. Copy `build-ios-unsigned.yml` to `.github/workflows/build-ios-unsigned.yml` in your repo.
2. Open the repo's **Actions** tab, choose **Build unsigned iOS IPA**, then **Run workflow**.
3. When it finishes, download the `PinoyJogger-unsigned-ipa` artifact.
4. Sideload `PinoyJogger-unsigned.ipa` with a tool such as SideStore, which signs it with your own Apple ID. Or sign it later for the App Store.

## Local files
- `capacitor.config.json`: app id `com.pinoyjogger.pasig2026`, wraps the web app copied into `www/`.
- `prepare-www.js`: copies the PWA files from the parent folder into `www/`.
- `package.json`: Capacitor 6 with Haptics, Bluetooth LE, HealthKit and Background Geolocation plugins.

## Limits to know
- This workflow was written but not run here (no macOS runner). Expect to fix small issues on first run.
- Unsigned builds cannot use the HealthKit entitlement. HealthKit writes need a signed build with the HealthKit capability from an Apple Developer account.
- The HealthKit plugin declares an older Capacitor peer version, so the workflow installs with `--legacy-peer-deps`.
- The web code does not call these plugins yet. This is a starter that wraps the existing app.
- GitHub Pages will publish this folder's files as plain static files. That is harmless, but you can delete the folder from the Pages repo if you prefer.
