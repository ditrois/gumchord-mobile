# GumChord production / App Store readiness

Status: **preparation in progress, not upload-ready**. Tracking:
[mobile #1](https://github.com/ditrois/gumchord-mobile/issues/1).
No store upload, submission, payment, new account, key or release has been performed.

## Verified 19 December 2026

- Published catalogue: **325 distinct songs**, confirmed through every page of the
  real mobile API. Twenty song details, three artist profiles/scoped catalogues,
  empty search and title search passed the read-only smoke script.
- Existing public-store publication gate is **1,000 published songs**, not drafts.
  Remaining: 675 at this observation. Build preparation/testing may proceed below
  that threshold; do not silently waive the publication gate or publish songs to
  satisfy it. This document is not permission to upload or release a binary.
- Node24.24.0/npm11.17.0; Expo58.1.4, Router58.1.1, RN0.88.2 and jest-expo58.0.17.
  Compatible patch versions were installed with `expo install --fix --npm`, not
  arbitrary major-version upgrades. Expo Doctor: **20/20 pass**. npm audit: **0**.
- TypeScript/lint and **28 app unit/integration tests** pass; production Hermes bundles
  exported for Android/iOS and web. These are **not** signed APK/AAB/IPA artifacts.
- Web preview at400px: live325 results, missing-search empty state and recovery,
  reader A→A#→reset, default speed0.2, save, saved-list readback after reload, and
  Info/privacy/support screen verified. This is browser QA, **not iOS device QA**.
- A320px reader smoke check found no document horizontal overflow; speed/play
  controls remained visible. No physical-device, native release or VoiceOver
  pass is inferred from this browser check.
- Support `/kontak`, privacy `/privasi`, and about `/tentang` returned HTTP200.
- A historical local parity patch is preserved outside this repo. Its verified
  source/test fixes were reconciled; its stale dependency patch was not applied.
- Expo CLI says **Not logged in**. No verified Expo owner/project ID in app.json;
  `security find-identity -v -p codesigning` found zero local valid identities.
  Xcode26.6 is installed; no simulator was booted. Roughly11GiB free storage after
  dependency installation: do not start a large native archive without headroom.

## Changes prepared

- Fixed returning to an earlier search incorrectly resuming its old page cursor.
- Removed unsupported preset genre choices; the live catalogue does not provide
  populated genre data for those hardcoded choices. Empty-search reset is visible.
- Chart-key and transpose labels describe **chord shapes**, not an asserted
  recording key. Capo and source playing notes remain separate.
- Matched current web autoscroll scale: label0.2 defaults to10px/sec, range0.05–1.0,
  step0.05. Fractional progress survives rounded native scroll positions. Manual
  drag/momentum temporarily yields; background/navigation stops playback.
- Added Info with public support/privacy links and truthful local-storage/network
  disclosures; no analytics, advertising, login, tracking or new permission SDK.
- Explicit EAS store-distribution production profile, npm package-manager alignment,
  read-only release preflight and tests. Never auto-submit on push.
- Draft Indonesian listing in `store/ios/id-ID.json`. Its strings/limits are tested;
  it is **not** uploaded to App Store Connect and ownership/rights are not asserted.

## Owner decisions and account setup still required

1. Identify the intended **Expo account/organization and Apple Developer team**.
   Confirm who owns `com.gumchord.app`; identifier text alone does not prove ownership
   or availability. Sign in locally; never paste passwords, tokens, p8/p12 files or
   recovery codes into GitHub/chat. Do not create duplicate Expo/store projects.
2. After actual account/team verification, link the existing EAS project (or create
   only the intended one), persist verified owner/project ID, and use the matching
   Apple distribution certificate/provisioning profile through the documented EAS
   credential flow. A missing local certificate does not prove the cloud team lacks
   one. No paid upgrade, subscription or legally binding agreement is pre-approved.
3. Confirm the app record, developer legal identity, copyright owner, distribution
   rights for the actual music/lyrics catalogue, storefronts and pricing. Do not
   invent an App Store app ID, review contact, copyright year/holder or rights claim.

## Native build and QA (not completed)

Once ownership is verified and build resources are approved/available:

```sh
npm ci
npm run check
npx expo-doctor
npm audit
npm run export
npm run test:live
npm run release:preflight
npx eas-cli@latest build --platform ios --profile production
```

Keep the normal EAS route. Do not add native projects by hand, weaken signing or
run auto-submit. Inspect the finished archive, identifiers/version/build number,
minimum OS, embedded privacy manifests/required-reason declarations, permissions,
entitlements and icon assets. AsyncStorage ships a FileTimestamp privacy manifest;
its presence in node_modules is **not** proof of correct final archive aggregation.
Expo58's iOS icon pipeline flattens the default/light PNG; the source icon has alpha,
so confirm the actual archive icon is1024px/opaque with no unintended matte. Do not
substitute a web screenshot or export bundle for these checks.

Run the exact release build on iPhone and iPad (tablet support is enabled), covering:

- Cold launch, search/clear, paging, return to prior query, artist list/profile and
  deep links (valid and invalid). Scheme links exist; verified web universal links
  are not configured and must not be advertised as supported.
- Chord/lyric alignment, section labels, slash chords, text sizes/Dynamic Type,
  VoiceOver, contrast, small phone and tablet layouts, portrait constraints.
- Transpose/reset without altering lyrics, capo/recording context and long charts.
- Every autoscroll speed, manual drag/inertia, background/resume, leaving reader,
  reader end and keep-awake lifecycle. Confirm no battery/CPU runaway.
- Save/relaunch/offline read,100-item cap, unsave, failed writes/corrupt storage,
  network error/retry, definitive online404 (never a valid saved-sheet fallback),
  rate limiting, share cancellation and external support/privacy/source links.
- Actual crash/device logs, TestFlight installation, slow network and clean install.

Android also needs its actual signed release/device testing before #1 can close;
the immediate focus on App Store preparation does not waive Android's checklist.

## Store listing / privacy / review (owner review still pending)

- Use the prepared Indonesian listing only after owner review. Capture screenshots
  of the **actual native release** on supported iPhone and iPad sizes. Browser400px
  images and Expo Go frames are development evidence, not store screenshots.
- Provide real review-contact name/email/international phone. No app login is
  required, so do not fabricate reviewer credentials.
- Complete the current age-rating questionnaire, content-rights declaration,
  encryption/export-compliance answers and regional/legal/trader disclosures from
  actual facts. Existing config says no non-exempt encryption; verify final binary.
- Review privacy against actual API logging/retention. Search requests and server
  IP logs mean **do not blindly select “Data Not Collected.”** In-app saved public
  content is local-only/un-encrypted; external browser forms may collect contact
  information. Confirm a durable public policy covers mobile behavior, not just
  website cookies/Google login. No tracking/analytics SDK was added to the client.
- Upload only the verified signed IPA with the authorized team when explicitly
  instructed, wait for processing, inspect TestFlight/validation results and finish
  any Apple warnings. Upload is not App Review approval or public availability.
- Retain the1000-song public-release hold, then obtain the actual release decision.
  Never close #1 before both its specified store listings are genuinely live.

## Reproducible read-only readiness check

`npm run release:preflight` reports fresh catalogue count and missing project config.
`npm run release:preflight -- --strict-publication` exits nonzero below the gate or
with missing project binding. Even a zero exit **does not prove** signing, account
ownership, rights, physical QA or store approval. It never creates projects/keys,
starts paid builds, edits App Store Connect or publishes anything.

Official references checked19Dec2026:
[Expo SDK58](https://docs.expo.dev/versions/v58.0.0/),
[Expo iOS submission](https://docs.expo.dev/submit/ios/),
[Apple upload SDK requirements](https://developer.apple.com/support/upcoming-requirements/requirement-20260428a/),
[Apple privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/),
[Apple screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/).
