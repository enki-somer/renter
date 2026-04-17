# almalakya_mobile

Unified Flutter app: **owner**, **tenant**, and **collector** in one codebase (`package:almalakya_mobile`).

- **Entry:** `lib/main.dart` — onboarding → shared login (tenant UI) → role-based shells.
- **Onboarding:** `lib/features/onboarding/` — owner Lottie assets, copy in `onboarding_content.dart`.
- **Auth:** `lib/features/auth/` — shared login; `lib/core/auth/` — Riverpod + API.
- **Features:** `lib/features/owner|tenant|collector/`.
- **Router:** `lib/router_holder.dart` — `getRouter()` for notifications.

```bash
cd apps/unified-flutter
flutter pub get
flutter run
```

Configure API base URL in `lib/core/config/api_config.dart`. Firebase/Android/iOS projects copied from `tenant-flutter`; update bundle IDs and `google-services` / `GoogleService-Info.plist` for production.
