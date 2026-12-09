# Public source and security

The application reads the published GumChord catalogue; it has no admin login.
Only the public HTTPS API base URL belongs in `EXPO_PUBLIC_` configuration.
Never commit credentials, signing keys, personal device backups, or third-party
song transcriptions. Tests use original practice content. The source-code
license does not grant rights to songs, external APIs, recordings, or branding.

Saved song sheets are unencrypted local AsyncStorage, not a secure vault or a
cross-device backup. Publishing the source is not an app-store release, signed
build, or native-device validation.

CI runs on standard GitHub-hosted Ubuntu with pinned actions, read-only tokens
and no persistent checkout credentials. Public PRs must never run on private
self-hosted runners. Do not remove checks or suppress advisories to pass CI.

Report credential leaks privately to the repository owner; do not include secret
values or private recordings in public issues or PR attachments.
