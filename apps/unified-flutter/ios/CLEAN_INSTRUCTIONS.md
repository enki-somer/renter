# How to Clean Build Folder

## Problem
Xcode shows "Cannot clean Build Folder without an active scheme" error.

## Solution: Use Flutter Clean (Recommended)

Instead of cleaning in Xcode, use Flutter's clean command:

```bash
cd /Users/enki/tenant-ios/tenant-app/apps/flutter
flutter clean
flutter pub get
```

This will:
- Clean all Flutter build artifacts
- Remove generated files
- Prepare for a fresh build

## Then Build in Xcode

After running `flutter clean`:

1. **Open Xcode**:
   ```bash
   open Runner.xcworkspace
   ```

2. **Select Runner scheme**:
   - Click the scheme dropdown at the top (next to device selector)
   - Select **"Runner"**
   - If not visible, go to Product > Scheme > Manage Schemes and ensure "Runner" is checked and "Shared"

3. **Build**:
   - Product > Build (Cmd+B)

## Alternative: Clean via Command Line

If Xcode still has issues:

```bash
cd /Users/enki/tenant-ios/tenant-app/apps/flutter/ios
rm -rf ~/Library/Developer/Xcode/DerivedData/Runner-*
flutter clean
flutter pub get
```

Then reopen Xcode and build.
