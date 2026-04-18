# App versioning (Flutter / Google Play)

The release version is defined in `pubspec.yaml`:

```yaml
version: 1.0.0+1
```

## Two parts

| Part | Name (Android) | Role |
|------|------------------|------|
| `1.0.0` | **versionName** | User-visible label in the Play Store (e.g. “Version 1.0.0”). |
| `+1` | **versionCode** | Integer Google Play uses internally. Must **increase on every upload**. |

Format: `versionName+versionCode` (no spaces).

## versionName (semantic style)

Use `major.minor.patch`:

- **Patch** — bug fixes only → e.g. `1.0.0` → `1.0.1`
- **Minor** — new features, backward compatible → e.g. `1.0.x` → `1.1.0`
- **Major** — large or breaking changes → e.g. `1.x.x` → `2.0.0`

Exact rules are up to your team; keep them consistent.

## versionCode (Play Store rule)

- Must be a **positive integer**.
- Each new `.aab` / `.apk` you upload must have a **strictly higher** `versionCode` than any previous release on that app listing.
- If you reuse or lower it, Play Console will reject the upload.

## What to do before each store release

1. Open `pubspec.yaml`.
2. Set `version:` to a new line, for example:
   - Bugfix: `1.0.1+2` (bump patch and increment `+` number).
   - Features: `1.1.0+3` (bump minor/patch as you prefer, and increment `+`).
3. Build the release bundle as usual.

There is no automatic bump in this repo unless you add tooling; **manual edits are the default workflow**.

## Related files

- Flutter reads `version` from `pubspec.yaml` and passes it into the Android build (see `android/app/build.gradle.kts` using `flutter.versionCode` / `flutter.versionName`).
