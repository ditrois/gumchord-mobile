# GumChord mobile

React Native + Expo SDK 58 for Android and iOS, backed by the published catalogue on [gumchord.com](https://gumchord.com). The public API lives in `ditrois/gumchord`; this repository contains the mobile client only.

## Run

Use Node 24 (`nvm use`), then:

```sh
npm ci
npm start
```

Scan the QR with the matching SDK 58 version of Expo Go on a phone on the same network. `npm run ios` opens an available iOS simulator; `npm run android` requires an Android device/emulator; `npm run web` opens the web development preview. Phone and computer need network access to `https://gumchord.com`. A development server must remain running for Expo Go. `.env.example` documents the optional public HTTPS API URL; the production URL works without creating an environment file. Never put passwords, admin credentials or secrets in an `EXPO_PUBLIC_` variable.

## Included

- Published song catalogue, debounced title/artist search and stable pagination.
- Public artist profiles with their songs; no admin login required.
- Native chord sheet with section labels, original lyrics and slash chords; shape transpose/reset, text sizing, web-matched autoscroll (0.05–1.0; default label0.2=10px/sec), gesture yielding, background/navigation stop and keep-awake while reading.
- Save up to 100 complete song sheets on this device for offline reading, remove from the reader, and share the canonical website URL.
- Public correction/copyright links open the website form. No report submission endpoint, admin editing, account synchronization, analytics or advertising is added by this app.
- An Info tab explains local storage/network behavior and links to support/privacy without an account.
- Explicit loading, empty, timeout, unavailable-song and retry states. Requests time out after 12 seconds and do not retry in a loop. `Retry-After` metadata is retained for rate-limit errors.

Saved sheets use unencrypted local AsyncStorage, contain public content only, and are not account backups. Offline copies can be older than the website and carry a visible notice. Each online open requests the current sheet; an online 404 removes an unavailable saved copy and does not fall back to it. A failed storage read/write never silently overwrites data or reports success. The web development preview uses its own separate browser storage.

## Checks

```sh
npm run check       # TypeScript, lint and tests
npx expo-doctor    # SDK/peer compatibility
npm run export     # Production JS/Hermes bundles: Android, iOS and web
npm run test:live   # Read-only check using the real mobile API client
npm run release:preflight # Read-only count and project-binding report, NOT upload approval
```

GitHub Actions runs checks and production bundle exports on pushes/PRs. A manual Actions run additionally checks the live API. Tests cover request validation/cancellation/timeouts/errors, stale searches, pagination retry/deduplication, transposition/reader output, persistence/restarts/corruption/write failure, offline fallback versus definitive 404, and autoscroll background pause. Production bundle export is not a signed APK/IPA or proof of Android/iOS device testing.

The live smoke check validates the complete paginated list, up to 20 published song details and three artist profiles/scoped song lists. It checks actual public data and makes no writes. See the [API contract](https://github.com/ditrois/gumchord/blob/main/docs/mobile-api.md).

## Installable releases

`eas.json` includes an Android APK internal-preview profile and an app-store production profile. These are prepared configurations; no Expo project/account, signing credentials, Play Console or App Store submission is created automatically. To produce a signed build, log into the chosen Expo account, run `npx eas-cli@latest init` once, then `npx eas-cli@latest build --platform android --profile preview` (or a production build for the stores). iOS distribution needs the appropriate Apple developer/signing setup. Do not commit keystores, provisioning profiles or credentials.

The app identifiers are `com.gumchord.app`, URL scheme `gumchord`, and display name GumChord. Confirm ownership and store availability before the first public release. Deep links such as `gumchord://song/<slug>` are handled by Expo Router; verified website universal/app links are not configured yet.

See the [production/App Store readiness checklist](docs/APP_STORE_RELEASE.md) and
prepared [Indonesian store text](store/ios/id-ID.json). Preparation is not a signed
release: Expo/Apple ownership, production IPA, physical iPhone/iPad/TestFlight QA,
native screenshots and privacy/rights review remain required. The existing issue
holds public release until 1,000 distinct published songs; drafts do not count.

The lockfile overrides outdated `glob`/`minimatch` tooling dependencies to patched versions; keep the tests, Expo Doctor and platform exports passing when upgrading them. The current package audit is clean.
